import test from 'node:test';
import assert from 'node:assert/strict';
import '../exercise-catalog.js';
import '../core.js';
const {STORAGE_KEY,loadData,saveData,createInitialData,defaultExercises,validateExerciseCatalog,finalizeSessionDraft,saveFinishedSessionToProfileDatabase,editSavedWorkoutSet,nextWorkoutExerciseTransition,startTransitionRestTimer,isPendingWorkoutExercise,prioritizePendingWorkoutExercise,swapActiveWorkoutExercise,isValidWorkoutSet,editCompletedWorkoutSet,undoCompletedWorkoutSet,carryForwardSetResults,workoutLoadConvention,weightToKilograms,convertWeightUnit,compatibleExerciseReplacements,trainingVolumeForSession,muscleVolumeForSession,compareExercisePerformance,elapsedSecondsBetween,sessionDurationSeconds,formatElapsedDuration,validateProfileDatabase,validateWorkoutPrograms,applyWorkoutProgram,migrateToProfileDatabase,validateWorkoutTemplateDatabase,migrateProfileDatabaseV2ToV3,workoutAssignmentsForWeek,moveOrSwapWorkoutAssignment,moveWorkoutExerciseEntry,saveWorkoutWeek,resetWorkoutWeek,moveWorkoutToWeekday,createProfile,withoutWorkoutPlan,syncBuiltInExerciseCatalog,loadProfileDatabaseState,loadProfileDatabase,saveProfileDatabase,findPreviousSession,workoutExerciseDefaults,updateWorkoutExerciseDefaults}=globalThis.MMPCore;

class MemoryStorage { constructor(){this.data=new Map()} getItem(k){return this.data.has(k)?this.data.get(k):null} setItem(k,v){this.data.set(k,String(v))} }

test('duplicate entry notes and personal discovery/settings survive backup without crossing profiles',()=>{
  const db=migrateToProfileDatabase(createInitialData()),p=db.profiles[0],exercise=p.exercises[0],defaults=workoutExerciseDefaults('strength',exercise);
  p.plans[0].exerciseIds=[exercise.id,exercise.id];p.plans[0].exerciseEntries=[{...defaults,entryId:'one',exerciseId:exercise.id,notes:'Seat 4'},{...defaults,entryId:'two',exerciseId:exercise.id,notes:'Seat 7'}];
  p.sessions.push(finalizeSessionDraft({id:'lb-session',name:'Logged in pounds',date:'2026-12-10',startedAt:'2026-12-10T10:00:00.000Z',exercises:[{exerciseId:exercise.id,weightUnit:'lb',sets:[{weight:45,reps:8,completed:true}]}]},'2026-12-10T10:40:00.000Z'));
  p.favoriteExerciseIds=[exercise.id];p.favoriteWorkoutIds=[p.plans[0].id];p.uiPreferences={rir:false,increment:1.25,keepAwake:true};db.profiles.push(createProfile('second','Second'));
  const storage=new MemoryStorage();saveProfileDatabase(db,storage);const restored=migrateToProfileDatabase(JSON.parse(storage.getItem(STORAGE_KEY)));
  assert.equal(restored.profiles[0].sessions[0].exercises[0].weightUnit,'lb','per-exercise units survive a backup round-trip');
  assert.deepEqual(restored.profiles[0].plans[0].exerciseEntries.map(e=>e.notes),['Seat 4','Seat 7']);assert.equal(restored.profiles[0].uiPreferences.increment,1.25);assert.deepEqual(restored.profiles[0].favoriteExerciseIds,[exercise.id]);assert.equal(restored.profiles[1].favoriteExerciseIds,undefined);
  const moved=moveWorkoutExerciseEntry(restored.profiles[0].plans[0].exerciseEntries,0,1);assert.equal(moved[0].notes,'Seat 7');assert.equal(moved[1].notes,'Seat 4');
  const migrated=migrateProfileDatabaseV2ToV3(restored);assert.deepEqual(migrated.profiles[0].workoutTemplates[0].exercises.map(e=>e.notes),['Seat 4','Seat 7']);
});

test('startup classifies missing, valid, legacy, unreadable, unsupported and inaccessible storage without unsafe writes',()=>{
  const empty=new MemoryStorage(),missing=loadProfileDatabaseState(empty);assert.equal(missing.state,'empty');assert.equal(missing.canPersist,true);assert.equal(empty.getItem(STORAGE_KEY),null);
  const legacy=createInitialData();legacy.sessions.push({id:'old-session',date:'2026-12-01',exercises:[]});const legacyStorage=new MemoryStorage();legacyStorage.setItem(STORAGE_KEY,JSON.stringify(legacy));const loadedLegacy=loadProfileDatabaseState(legacyStorage);assert.equal(loadedLegacy.state,'legacy');assert.equal(loadedLegacy.needsSave,true);assert.equal(loadedLegacy.database.profiles[0].sessions[0].id,'old-session');assert.equal(legacyStorage.getItem(STORAGE_KEY),JSON.stringify(legacy),'inspection does not migrate-write before startup guards run');
  const validStorage=new MemoryStorage();saveProfileDatabase(migrateToProfileDatabase(createInitialData()),validStorage);assert.equal(loadProfileDatabaseState(validStorage).state,'valid');
  for(const [raw,state] of [['{broken','unreadable'],[JSON.stringify({version:99,history:['keep']}),'unsupported']]){const storage=new MemoryStorage();storage.setItem(STORAGE_KEY,raw);const result=loadProfileDatabaseState(storage);assert.equal(result.state,state);assert.equal(result.canPersist,false);assert.equal(storage.getItem(STORAGE_KEY),raw);assert.throws(()=>loadProfileDatabase(storage),/left unchanged/)}
  const inaccessible={getItem(){throw new Error('blocked')},setItem(){throw new Error('must not write')}};assert.equal(loadProfileDatabaseState(inaccessible).state,'unavailable');assert.equal(loadProfileDatabaseState(inaccessible).canPersist,false);
});

test('creates the sample three-day plans without inventing workout history',()=>{
  const data=loadData(new MemoryStorage());
  assert.deepEqual(data.plans.map(p=>p.day),['Monday','Wednesday','Friday']);
  assert.equal(data.sessions.length,0);
});
test('workout type defaults provide editable set, rep, and rest starting points',()=>{
  const exercise=defaultExercises.find(item=>item.id==='base-0');
  assert.deepEqual(workoutExerciseDefaults('strength',exercise),{sets:3,repsMin:5,repsMax:5,restSeconds:180});
  assert.deepEqual(workoutExerciseDefaults('hypertrophy',exercise),{sets:3,repsMin:8,repsMax:12,restSeconds:90});
  assert.deepEqual(workoutExerciseDefaults('endurance',exercise),{sets:3,repsMin:15,repsMax:15,restSeconds:60});
  assert.deepEqual(workoutExerciseDefaults('',exercise),{sets:3,repsMin:exercise.minReps,repsMax:exercise.maxReps,restSeconds:90});
});
test('set validation accepts zero load and decimal weights but rejects missing, negative, fractional or out-of-range reps',()=>{
  assert.equal(isValidWorkoutSet({weight:'0',reps:'1'}),true);assert.equal(isValidWorkoutSet({weight:'52.75',reps:'8'}),true);
  for(const set of [{weight:'',reps:'8'},{weight:'-0.5',reps:'8'},{weight:'Infinity',reps:'8'},{weight:'20',reps:'0'},{weight:'20',reps:'8.5'},{weight:'20',reps:'201'}])assert.equal(isValidWorkoutSet(set),false,JSON.stringify(set));
});
test('completed-set corrections target a duplicate entry, preserve prescriptions and do not double count',()=>{
  const draft={id:'edit-draft',exercises:[{exerciseId:'base-0',targetRestSeconds:120,sets:[{weight:'20',reps:'8',rir:2,completed:true}]},{exerciseId:'base-0',targetRestSeconds:60,sets:[{weight:'30',reps:'6',rir:2,completed:true}]}],restTimer:{durationSeconds:60,startedAt:'2026-12-14T10:00:00.000Z',pausedRemainingSeconds:null,nextLabel:'Set 2',completedSet:{exerciseIndex:1,setIndex:0}}},before=structuredClone(draft);
  const corrected=editCompletedWorkoutSet(draft,0,0,{weight:'22.5',reps:'9',rir:''});assert.equal(corrected.exercises[0].sets[0].weight,'22.5');assert.equal(corrected.exercises[0].sets[0].completed,true);assert.equal('rir' in corrected.exercises[0].sets[0],false);assert.equal(corrected.exercises[1].sets[0].weight,'30');assert.equal(corrected.exercises[0].targetRestSeconds,120);assert.deepEqual(corrected.restTimer,before.restTimer);assert.deepEqual(draft,before,'editing does not mutate the live source until the app swaps to the corrected draft');
  assert.throws(()=>editCompletedWorkoutSet(draft,0,0,{weight:'-1',reps:'9',rir:''}),/weight of 0 or more/);
  const reopened=undoCompletedWorkoutSet(draft,1,0);assert.equal(reopened.exercises[1].sets[0].completed,false);assert.equal(reopened.focusExerciseIndex,1);assert.equal(reopened.restTimer,null,'undoing the set that started this rest clears only its timer');assert.equal(draft.exercises[1].sets[0].completed,true);
});
test('actual set results replace untouched suggestions and preserve deliberate future-set overrides',()=>{
  const completed={weight:'22',reps:'11',completed:true},suggested={weight:'24',reps:8,weightUserEdited:false,repsUserEdited:false,completed:false},custom={weight:'20',reps:6,weightUserEdited:true,repsUserEdited:true,completed:false};
  assert.deepEqual(carryForwardSetResults(completed,suggested),{weight:'22',reps:'11',weightUserEdited:false,repsUserEdited:false,completed:false});assert.deepEqual(carryForwardSetResults(completed,custom),custom);
  const legacyEdited={weight:'30',reps:7,completed:false};assert.deepEqual(carryForwardSetResults(completed,legacyEdited),legacyEdited,'old drafts without edit markers conservatively keep their values');
});
test('deferred and skipped exercises do not become the next automatic transition',()=>{
  const entries=[{sets:[{completed:true}]},{deferred:true,sets:[{completed:false}]},{skipped:true,sets:[{completed:false}]},{sets:[{completed:false}]}];
  assert.equal(isPendingWorkoutExercise(entries[1]),false);assert.deepEqual(nextWorkoutExerciseTransition(entries,0),{fromIndex:0,toIndex:3});
});

test('choosing a later pending exercise moves it to the front of the session queue without losing prior work',()=>{
  const draft={focusExerciseIndex:0,exercises:[{exerciseId:'a',sets:[{weight:20,reps:8,completed:false}]},{exerciseId:'b',sets:[{weight:30,reps:8,completed:false}]},{exerciseId:'done',sets:[{weight:10,reps:8,completed:true}]},{exerciseId:'c',sets:[{weight:40,reps:8,completed:false}]}]};
  const reordered=prioritizePendingWorkoutExercise(draft,3);
  assert.deepEqual(reordered.exercises.map(entry=>entry.exerciseId),['c','a','done','b']);
  assert.equal(reordered.focusExerciseIndex,0);assert.equal(reordered.exercises[1].sets[0].completed,false);assert.equal(draft.exercises[0].exerciseId,'a','the source draft is unchanged');
  assert.throws(()=>prioritizePendingWorkoutExercise(draft,2),/unfinished exercise/);
});

test('changing the next exercise during a transition preserves completed work and timer ownership',()=>{
  const draft={exerciseTransition:{fromIndex:0,toIndex:1},focusExerciseIndex:null,restTimer:{startedAt:'2026-12-14T10:00:00.000Z',durationSeconds:90,completedSet:{exerciseIndex:0,setIndex:2}},exercises:[{exerciseId:'completed',sets:[{completed:true},{completed:true},{weight:50,reps:5,completed:true}]},{exerciseId:'first-pending',sets:[{completed:false}]},{exerciseId:'chosen',sets:[{completed:false}]}]};
  const reordered=prioritizePendingWorkoutExercise(draft,2);
  assert.deepEqual(reordered.exercises.map(entry=>entry.exerciseId),['completed','chosen','first-pending']);
  assert.deepEqual(reordered.exerciseTransition,{fromIndex:0,toIndex:1});
  assert.deepEqual(reordered.restTimer.completedSet,{exerciseIndex:0,setIndex:2});
  assert.equal(reordered.focusExerciseIndex,null);assert.equal(draft.exerciseTransition.toIndex,1,'the persisted source draft remains unchanged');
});
test('swapping an active exercise with a later planned exercise preserves both entries and transition references',()=>{
  const draft={focusExerciseIndex:0,exercises:[{exerciseId:'current',sets:[{weight:20,reps:8,completed:true}]},{exerciseId:'middle',sets:[{completed:false}]},{exerciseId:'selected',sets:[{weight:35,reps:8,completed:false}]}]};
  const swapped=swapActiveWorkoutExercise(draft,0,2);assert.deepEqual(swapped.exercises.map(entry=>entry.exerciseId),['selected','middle','current']);assert.equal(swapped.focusExerciseIndex,0);assert.deepEqual(swapped.exercises[2].sets,draft.exercises[0].sets);assert.equal(draft.exercises[0].exerciseId,'current');
  const transitionDraft={exerciseTransition:{fromIndex:0,toIndex:1},restTimer:{completedSet:{exerciseIndex:0,setIndex:0}},exercises:[{exerciseId:'done',sets:[{completed:true}]},{exerciseId:'up-next',sets:[{completed:false}]},{exerciseId:'picked',sets:[{completed:false}]}]};
  const transitionSwap=swapActiveWorkoutExercise(transitionDraft,1,2);assert.deepEqual(transitionSwap.exercises.map(entry=>entry.exerciseId),['done','picked','up-next']);assert.deepEqual(transitionSwap.exerciseTransition,{fromIndex:0,toIndex:1});assert.deepEqual(transitionSwap.restTimer.completedSet,{exerciseIndex:0,setIndex:0});assert.equal(transitionSwap.focusExerciseIndex,null);
  assert.throws(()=>swapActiveWorkoutExercise(draft,0,0),/different unfinished exercise/);
});
test('replacement options match the same target muscle or the workout push-pull-legs split',()=>{
  const ids=compatibleExerciseReplacements(defaultExercises,'base-18',['base-18','base-22']).map(exercise=>exercise.id);
  assert.ok(ids.includes('base-19'),'incline press shares the chest target');
  assert.ok(ids.includes('base-23'),'triceps work matches the push split');
  assert.ok(!ids.includes('base-0'),'lat pulldown is outside the push split');
  assert.ok(!ids.includes('base-18'),'the selected movement is not offered as its own replacement');
});

test('weight units convert for display while volume and strength comparisons normalize to kilograms',()=>{
  assert.equal(convertWeightUnit(100,'kg','lb'),220.46);assert.equal(convertWeightUnit(220.46,'lb','kg'),100);
  assert.equal(weightToKilograms(100),100);assert.ok(Math.abs(weightToKilograms(220.46,'lb')-100)<0.01);
  const exercise=defaultExercises.find(item=>item.id==='base-18'),sessions=[
    {id:'kg-session',date:'2026-12-01',exercises:[{exerciseId:exercise.id,weightUnit:'kg',sets:[{weight:100,reps:5}]}]},
    {id:'lb-session',date:'2026-12-08',exercises:[{exerciseId:exercise.id,weightUnit:'lb',sets:[{weight:220.46,reps:5}]}]}
  ];
  assert.equal(trainingVolumeForSession(sessions[0]),500);assert.ok(Math.abs(trainingVolumeForSession(sessions[1])-500)<0.1);
  assert.ok(Math.abs(muscleVolumeForSession(sessions[1],[exercise]).Chest-500)<0.1);
  const comparison=compareExercisePerformance(sessions,exercise.id);assert.ok(Math.abs(comparison.latest.estimatedOneRepMax-comparison.previous.estimatedOneRepMax)<0.01);
});
test('between-exercise rest starts on explicit entry and belongs to the completed transition',()=>{
  const entries=[{targetRestSeconds:60,sets:[{weight:20,reps:8,completed:true}]},{exerciseId:'next',targetRestSeconds:90,sets:[{completed:false}]}],transition={fromIndex:0,toIndex:1};
  assert.equal(startTransitionRestTimer(entries,transition,{startedAt:'2026-12-14T10:00:00.000Z',nextLabel:'Lat pulldown, Set 1'}).durationSeconds,90);assert.deepEqual(startTransitionRestTimer(entries,transition,{startedAt:'2026-12-14T10:00:00.000Z',nextLabel:'Lat pulldown, Set 1'}).completedSet,{exerciseIndex:0,setIndex:0});assert.equal(startTransitionRestTimer(entries,{fromIndex:0,toIndex:1},{startedAt:'2026-12-14T10:00:00.000Z'}).nextLabel,'Next exercise, Set 1');
});
test('saved history set correction is atomic, profile-scoped, and recomputes from the changed record',()=>{
  const storage=new MemoryStorage(),database=migrateToProfileDatabase(createInitialData()),profile=database.profiles[0],other=createProfile('another','Another');database.profiles.push(other);profile.sessions.push({id:'history-edit',date:'2026-12-01',name:'Chest',exercises:[{exerciseId:'base-0',sets:[{weight:20,reps:8},{weight:30,reps:6}]}]});saveProfileDatabase(database,storage);const before=storage.getItem(STORAGE_KEY),broken={getItem:key=>storage.getItem(key),setItem:()=>{throw new Error('disk full')}};
  assert.throws(()=>editSavedWorkoutSet(database,profile.id,'history-edit',0,1,{weight:'32.5',reps:'7',rir:''},broken),/disk full/);assert.equal(storage.getItem(STORAGE_KEY),before);
  const corrected=editSavedWorkoutSet(database,profile.id,'history-edit',0,1,{weight:'32.5',reps:'7',rir:''},storage),reloaded=loadProfileDatabase(storage),saved=reloaded.profiles.find(item=>item.id===profile.id).sessions[0];assert.equal(saved.exercises[0].sets[0].weight,20);assert.equal(saved.exercises[0].sets[1].weight,32.5);assert.equal(saved.exercises[0].sets[1].reps,7);assert.equal(corrected.profiles.find(item=>item.id===other.id).sessions.length,0);
});
test('exercise load conventions are explicit and comparisons never mix modes or invent assistance strength',()=>{
  const dumbbell=defaultExercises.find(item=>item.equipment.includes('dumbbell')),barbell=defaultExercises.find(item=>item.equipment.includes('barbell'));assert.equal(workoutLoadConvention(dumbbell).id,'per-hand-load');assert.match(workoutLoadConvention(dumbbell).help,/one hand/);assert.equal(workoutLoadConvention(barbell).id,'total-free-weight');
  const sessions=[{id:'legacy',date:'2026-10-01',exercises:[{exerciseId:'x',sets:[{weight:20,reps:8}]}]},{id:'per-hand',date:'2026-10-10',exercises:[{exerciseId:'x',loadConvention:'per-hand-load',sets:[{weight:22,reps:8}]}]},{id:'assistance',date:'2026-10-20',exercises:[{exerciseId:'x',loadConvention:'assistance-load',sets:[{weight:30,reps:8}]}]}];
  const comparison=compareExercisePerformance(sessions,'x');assert.equal(comparison.latest.id,'assistance');assert.equal(comparison.latest.estimatedOneRepMax,null);assert.equal(comparison.previous,null);const previousMode=compareExercisePerformance(sessions,'x','per-hand-load');assert.equal(previousMode.latest.id,'per-hand');assert.equal(previousMode.previous,null,'new explicit conventions do not silently compare with legacy unspecified load');
});
test('assistance amounts are excluded from logged training volume',()=>{
  const exercise=defaultExercises[0],session={exercises:[{exerciseId:exercise.id,loadConvention:'assistance-load',sets:[{weight:30,reps:10}]},{exerciseId:exercise.id,loadConvention:'per-hand-load',sets:[{weight:12.5,reps:8}]}]};
  assert.equal(trainingVolumeForSession(session),100);assert.equal(muscleVolumeForSession(session,defaultExercises)[exercise.primaryMuscles[0]],100);
});
test('failed finished-session write preserves the reviewed draft and stored profiles, then retries exactly once',()=>{
  const storage=new MemoryStorage(),database=migrateToProfileDatabase(createInitialData()),profile=database.profiles[0];
  profile.sessions.push({id:'existing-session',date:'2026-12-01',name:'Earlier workout',exercises:[{exerciseId:'base-0',sets:[{weight:40,reps:8,rir:2}]}]});
  const second=createProfile('profile-second','Second');database.profiles.push(second);profile.activeDraft={id:'draft-current',name:'Chest day',date:'2026-12-14',startedAt:'2026-12-14T10:00:00.000Z',finishReview:true,finishReviewAt:'2026-12-14T11:00:00.000Z',exercises:[{exerciseId:'base-0',sets:[{weight:50,reps:8,rir:2,completed:true}]}]};
  saveProfileDatabase(database,storage);const before=structuredClone(database),storedBefore=storage.getItem(STORAGE_KEY),draft=structuredClone(profile.activeDraft),failingStorage={getItem:key=>storage.getItem(key),setItem:()=>{throw new Error('Storage quota exceeded')}};
  assert.throws(()=>saveFinishedSessionToProfileDatabase(database,profile.id,draft,draft.finishReviewAt,failingStorage),/Storage quota exceeded/);
  assert.deepEqual(database,before,'the in-memory profile database is unchanged after failure');assert.equal(storage.getItem(STORAGE_KEY),storedBefore,'the persisted database is unchanged after failure');assert.equal(profile.sessions.length,1);assert.equal(profile.activeDraft.exercises[0].sets[0].weight,50);
  const saved=saveFinishedSessionToProfileDatabase(database,profile.id,draft,draft.finishReviewAt,storage),restored=loadProfileDatabase(storage),savedProfile=restored.profiles.find(item=>item.id===profile.id);
  assert.equal(savedProfile.sessions.length,2);assert.equal(savedProfile.sessions.at(-1).exercises[0].sets[0].weight,50);assert.equal(savedProfile.activeDraft,null);assert.deepEqual(restored.profiles.find(item=>item.id==='profile-second'),second);assert.equal(saved.profiles.find(item=>item.id===profile.id).sessions.length,2);
});
test('a failed active-draft autosave leaves stored bytes intact and a retry restores the latest edit',()=>{
  const storage=new MemoryStorage(),database=migrateToProfileDatabase(createInitialData()),profile=database.profiles[0];profile.activeDraft={id:'draft-autosave',date:'2026-12-14',name:'Logging',exercises:[{exerciseId:'base-0',sets:[{weight:'20',reps:'8',completed:false}]}]};saveProfileDatabase(database,storage);const before=storage.getItem(STORAGE_KEY),failingStorage={getItem:key=>storage.getItem(key),setItem:()=>{throw new Error('temporary storage failure')}};
  profile.activeDraft.exercises[0].sets[0].weight='22.5';assert.throws(()=>saveProfileDatabase(database,failingStorage),/temporary storage failure/);assert.equal(storage.getItem(STORAGE_KEY),before);
  saveProfileDatabase(database,storage);const restored=loadProfileDatabase(storage);assert.equal(restored.profiles[0].activeDraft.exercises[0].sets[0].weight,'22.5');
});
test('changing workout type updates inherited targets and can preserve customized exercise settings',()=>{
  const source=[{entryId:'default',exerciseId:'base-0',...workoutExerciseDefaults('hypertrophy',defaultExercises[0]),inheritsDefaults:true},{entryId:'custom',exerciseId:'base-0',sets:4,repsMin:6,repsMax:8,restSeconds:150,inheritsDefaults:false}],snapshot=structuredClone(source);
  const inheritedOnly=updateWorkoutExerciseDefaults(source,'strength',defaultExercises);
  assert.deepEqual(inheritedOnly[0],{entryId:'default',exerciseId:'base-0',...workoutExerciseDefaults('strength',defaultExercises[0]),inheritsDefaults:true});
  assert.deepEqual(inheritedOnly[1],source[1]);assert.deepEqual(source,snapshot,'changing defaults must not mutate the editor source');
  const all=updateWorkoutExerciseDefaults(source,'endurance',defaultExercises,{updateAll:true});
  assert.deepEqual(all.map(({sets,repsMin,repsMax,restSeconds})=>({sets,repsMin,repsMax,restSeconds})),[workoutExerciseDefaults('endurance',defaultExercises[0]),workoutExerciseDefaults('endurance',defaultExercises[0])]);
});
test('persists user workout data so a fresh load restores it',()=>{
  const storage=new MemoryStorage(),data=createInitialData();
  data.sessions.push({id:'s1',date:'2026-10-21',exercises:[{exerciseId:'base-0',sets:[{weight:55,reps:10,rir:2}]}]});
  saveData(data,storage);
  const restored=loadData(storage);
  assert.equal(restored.sessions[0].exercises[0].sets[0].weight,55);
  assert.ok(storage.getItem(STORAGE_KEY));
});
test('preserves saved sessions when routine and exercise details are edited',()=>{
  const storage=new MemoryStorage(),data=createInitialData();
  data.sessions.push({id:'s2',date:'2026-10-21',exercises:[{exerciseId:'base-0',sets:[{weight:55,reps:10,rir:2}]}]});
  data.plans[0].name='Updated routine';
  data.exercises[0].name='Updated exercise';
  saveData(data,storage);
  const restored=loadData(storage);
  assert.equal(restored.plans[0].name,'Updated routine');
  assert.equal(restored.exercises[0].name,'Updated exercise');
  assert.deepEqual(restored.sessions,data.sessions);
});
test('restores an active workout draft with its original start time and edited sets',()=>{
  const storage=new MemoryStorage(),data=createInitialData();
  data.activeDraft={id:'draft-1',date:'2026-10-21',name:'Back & legs',notes:'Steady session',startedAt:'2026-10-21T17:00:00.000Z',exercises:[{exerciseId:'base-0',sets:[{weight:'50',reps:10,rir:2},{weight:'55',reps:8,rir:2}]}]};
  saveData(data,storage);
  const resumed=loadData(storage);
  assert.equal(resumed.activeDraft.id,'draft-1');
  assert.equal(resumed.activeDraft.startedAt,'2026-10-21T17:00:00.000Z');
  assert.equal(resumed.activeDraft.exercises[0].sets[1].weight,'55');
  resumed.activeDraft.exercises[0].sets[0].weight='52.5';
  resumed.activeDraft.exercises[0].sets.push({weight:'',reps:8,rir:2});
  resumed.activeDraft.exercises[0].sets.splice(1,1);
  saveData(resumed,storage);
  const restoredAgain=loadData(storage);
  assert.equal(restoredAgain.activeDraft.notes,'Steady session');
  assert.deepEqual(restoredAgain.activeDraft.exercises[0].sets,[{weight:'52.5',reps:10,rir:2},{weight:'',reps:8,rir:2}]);
});
test('finalizes a workout with elapsed duration and only complete, valid sets',()=>{
  const draft={id:'draft-2',date:'2026-10-21',name:'Test session',notes:'Felt good',startedAt:'2026-10-21T17:30:00.000Z',exercises:[
    {exerciseId:'base-0',sets:[{weight:'40',reps:'10',rir:'2'},{weight:'99',reps:'9',rir:'2',completed:false},{weight:'',reps:'8',rir:'2'},{weight:'bad',reps:'8',rir:'2'},{weight:'40',reps:'0',rir:'2'},{weight:'40',reps:'8.5',rir:'2'},{weight:'-1',reps:'8',rir:'2'}]},
    {exerciseId:'base-1',sets:[{weight:'0',reps:'12',rir:''},{weight:'10',reps:'8',rir:'99'},{weight:'52.75',reps:'8',rir:'',completed:true}]}
  ]};
  const completed=finalizeSessionDraft(draft,'2026-10-21T18:00:00.000Z');
  assert.equal(completed.finishedAt,'2026-10-21T18:00:00.000Z');
  assert.equal(completed.durationSeconds,1800);
  assert.equal(completed.notes,'Felt good');
  assert.deepEqual(completed.exercises,[
    {exerciseId:'base-0',sets:[{weight:40,reps:10,rir:2}]},
    {exerciseId:'base-1',sets:[{weight:0,reps:12},{weight:10,reps:8},{weight:52.75,reps:8}]}
  ]);
  const storage=new MemoryStorage(),database=migrateToProfileDatabase(createInitialData());database.profiles[0].sessions.push(completed);saveProfileDatabase(database,storage);
  assert.equal(loadProfileDatabase(storage).profiles[0].sessions[0].durationSeconds,1800,'completed elapsed time remains saved with profile workout history');
  assert.equal(typeof draft.exercises[0].sets[0].weight,'string','finalizing should not mutate the active draft');
});
test('explicit completion keeps untouched and partial sets out while preserving the prescribed rest and one finished set',()=>{
  const draft={id:'draft-flags',date:'2026-12-14',name:'Prescription test',startedAt:'2026-12-14T10:00:00.000Z',exercises:[{exerciseId:'base-0',targetRepsMin:6,targetRepsMax:8,targetRestSeconds:135,sets:[{weight:'',reps:'6',completed:false},{weight:'20',reps:'',completed:false},{weight:'0',reps:'8',completed:true}]}]};
  const saved=finalizeSessionDraft(draft,'2026-12-14T10:10:00.000Z');assert.equal(saved.exercises.length,1);assert.deepEqual(saved.exercises[0].sets,[{weight:0,reps:8}]);assert.equal(saved.exercises[0].targetRestSeconds,135);
});
test('does not finalize a session without exercises or a valid logged set',()=>{
  assert.throws(()=>finalizeSessionDraft({exercises:[]}),/Add at least one exercise/);
  assert.throws(()=>finalizeSessionDraft({exercises:[{exerciseId:'base-0',sets:[{weight:'',reps:8,rir:2},{weight:'bad',reps:8,rir:2}]}]}),/Log at least one set/);
});
test('exercise completion hands off to the next unfinished entry and has no transition after the final entry',()=>{
  const entries=[{sets:[{completed:true}]},{sets:[{completed:true}]},{sets:[{completed:false}]},{sets:[{completed:false}]}];
  assert.deepEqual(nextWorkoutExerciseTransition(entries,1),{fromIndex:1,toIndex:2});
  assert.deepEqual(nextWorkoutExerciseTransition(entries,2),{fromIndex:2,toIndex:3});
  assert.equal(nextWorkoutExerciseTransition(entries,3),null);
  assert.equal(nextWorkoutExerciseTransition(entries,-1),null);
});
test('elapsed duration handles valid, malformed, reversed, and legacy timestamps',()=>{
  assert.equal(elapsedSecondsBetween('2026-10-21T17:00:00.000Z','2026-10-21T18:01:05.900Z'),3665);
  assert.equal(elapsedSecondsBetween('invalid','2026-10-21T18:00:00.000Z'),null);
  assert.equal(elapsedSecondsBetween('2026-10-21T18:00:00.000Z','2026-10-21T17:00:00.000Z'),null);
  assert.equal(sessionDurationSeconds({startedAt:'2026-10-21T17:00:00.000Z',finishedAt:'2026-10-21T17:45:00.000Z'}),2700,'legacy records with timestamps can show a derived duration');
  assert.equal(sessionDurationSeconds({date:'2026-10-21',exercises:[]}),null,'legacy records without timing remain readable without an invented value');
  assert.equal(sessionDurationSeconds({durationSeconds:125,startedAt:'invalid'}),125,'stored duration takes precedence over timestamps');
  assert.equal(formatElapsedDuration(3665),'1h 01m');
  assert.equal(formatElapsedDuration(125),'2m 05s');
  assert.equal(formatElapsedDuration(null),'');
});
test('rejects malformed backups and finds most recent exercise performance',()=>{
  const storage=new MemoryStorage();storage.setItem(STORAGE_KEY,'{"sessions":[]}');
  assert.equal(loadData(storage).sessions.length,0);
  const sessions=[{date:'2026-10-01',exercises:[{exerciseId:'x',sets:[{weight:20,reps:8,rir:2}]}]},{date:'2026-10-10',exercises:[{exerciseId:'x',sets:[{weight:22,reps:8,rir:1}]}]}];
  assert.equal(findPreviousSession(sessions,'x','2026-10-21').session.date,'2026-10-10');
});
test('migrates version 1 workout data into the default profile without mutating it',()=>{
  const legacy=createInitialData();
  legacy.activeDraft={id:'draft-legacy',date:'2026-10-21',name:'Back & legs',exercises:[{exerciseId:'base-0',sets:[{weight:'52.5',reps:10,rir:2}]}]};
  legacy.sessions.push({id:'legacy-session',date:'2026-10-20',exercises:[{exerciseId:'base-0',sets:[{weight:50,reps:10,rir:2}]}]});
  const original=JSON.stringify(legacy);
  const migrated=migrateToProfileDatabase(legacy);
  assert.equal(migrated.version,2);
  assert.equal(migrated.activeProfileId,'profile-default');
  assert.equal(migrated.profiles.length,1);
  assert.equal(migrated.profiles[0].id,'profile-default');
  assert.equal(migrated.profiles[0].name,'Personal');
  assert.deepEqual(migrated.profiles[0].exercises,legacy.exercises);
  assert.deepEqual(migrated.profiles[0].plans,legacy.plans);
  assert.deepEqual(migrated.profiles[0].sessions,legacy.sessions);
  assert.deepEqual(migrated.profiles[0].activeDraft,legacy.activeDraft);
  assert.equal(JSON.stringify(legacy),original,'migration should not mutate version 1 data');
  assert.equal(validateProfileDatabase(migrated),true);
});
test('rejects invalid version 1 input and invalid profile envelopes',()=>{
  assert.throws(()=>migrateToProfileDatabase({version:1,exercises:[],plans:'bad',sessions:[]}),/not valid for profile migration/);
  const invalid={version:2,activeProfileId:'missing',profiles:[{id:'profile-default',name:'Personal',exercises:[],plans:[],sessions:[]}]};
  assert.equal(validateProfileDatabase(invalid),false);
  assert.throws(()=>migrateToProfileDatabase(invalid),/not valid for profile migration/);
});
test('loads version 1 data by migrating and persisting a preserving version 2 profile',()=>{
  const storage=new MemoryStorage(),legacy=createInitialData();legacy.sessions.push({id:'keep-me',date:'2026-10-20',exercises:[]});legacy.activeDraft={id:'draft-keep',exercises:[]};storage.setItem(STORAGE_KEY,JSON.stringify(legacy));
  const database=loadProfileDatabase(storage),saved=JSON.parse(storage.getItem(STORAGE_KEY));
  assert.equal(database.version,2);assert.equal(database.profiles[0].name,'Personal');assert.deepEqual(database.profiles[0].sessions,legacy.sessions);assert.deepEqual(database.profiles[0].activeDraft,legacy.activeDraft);assert.equal(saved.version,2);
});
test('profile storage preserves separate histories and active drafts across reloads',()=>{
  const storage=new MemoryStorage(),personal=migrateToProfileDatabase(createInitialData());personal.profiles[0].sessions.push({id:'personal-session',date:'2026-10-21',exercises:[]});personal.profiles[0].activeDraft={id:'personal-draft',exercises:[]};const second=createProfile('profile-two','Second');second.sessions.push({id:'second-session',date:'2026-10-22',exercises:[]});personal.profiles.push(second);personal.activeProfileId=second.id;
  saveProfileDatabase(personal,storage);const restored=loadProfileDatabase(storage);
  assert.equal(restored.activeProfileId,'profile-two');assert.deepEqual(restored.profiles.map(p=>p.sessions.map(s=>s.id)),[['personal-session'],['second-session']]);assert.equal(restored.profiles[0].activeDraft.id,'personal-draft');assert.equal(restored.profiles[1].activeDraft,null);
});
test('isolated backup round-trip preserves profiles, workouts, schedules, history and active drafts',()=>{
  const storage=new MemoryStorage(),backupDb=migrateToProfileDatabase(createInitialData()),primary=backupDb.profiles[0],second=createProfile('backup-second','Backup test profile');
  primary.plans[0].exerciseEntries=primary.plans[0].exerciseIds.map((exerciseId,index)=>({entryId:`entry-${index+1}`,exerciseId,sets:index?3:4,repsMin:index?8:6,repsMax:index?12:8,restSeconds:index?90:120,inheritsDefaults:false}));
  primary.weeklySchedule={weeks:{'2026-12-14':{assignments:[{weekday:'Tuesday',templateId:primary.plans[0].id}]}}};
  primary.sessions.push({id:'backup-history',date:'2026-12-14',name:'Saved session',exercises:[{exerciseId:primary.plans[0].exerciseIds[0],sets:[{weight:42.5,reps:8,rir:2}]}]});
  primary.activeDraft={id:'backup-draft',date:'2026-12-15',name:'Still training',startedAt:'2026-12-15T10:00:00.000Z',exercises:[{exerciseId:primary.plans[0].exerciseIds[0],targetRepsMin:6,targetRepsMax:8,targetRestSeconds:120,sets:[{weight:'45.25',reps:'7',rir:2,completed:false}]}]};
  second.sessions.push({id:'second-history',date:'2026-12-13',name:'Separate session',exercises:[]});backupDb.profiles.push(second);
  assert.equal(validateProfileDatabase(backupDb),true);saveProfileDatabase(backupDb,storage);const restored=loadProfileDatabase(storage);
  assert.deepEqual(restored,backupDb);assert.equal(restored.profiles[0].activeDraft.exercises[0].sets[0].completed,false);assert.equal(restored.profiles[1].sessions[0].id,'second-history');
});
test('creates fresh profiles with starter plans and no shared or saved workout data',()=>{
  const a=createProfile('a','Alex'),b=createProfile('b','Blair');a.plans[0].name='Changed only in Alex';a.exercises[0].name='Changed only in Alex';a.sessions.push({id:'a-session',date:'2026-10-21',exercises:[]});
  assert.equal(a.plans.length,3);assert.equal(b.plans[0].name,'Back & legs');assert.notEqual(a.exercises[0].name,b.exercises[0].name);assert.equal(b.sessions.length,0);assert.equal(b.activeDraft,null);
});
test('migration accepts legacy imports and full profile backups without mutating either',()=>{
  const legacy=createInitialData(),multi=migrateToProfileDatabase(legacy);multi.profiles.push(createProfile('other','Other'));const multiCopy=JSON.stringify(multi);
  const importedLegacy=migrateToProfileDatabase(legacy),importedMulti=migrateToProfileDatabase(multi);
  assert.equal(importedLegacy.profiles.length,1);assert.equal(importedMulti.profiles.length,2);assert.equal(JSON.stringify(multi),multiCopy);assert.equal(validateProfileDatabase(importedMulti),true);
});
test('pure version 2 to 3 migration separates templates from weekday defaults and preserves user records',()=>{
  const legacy=createInitialData(),v2=migrateToProfileDatabase(legacy),profile=v2.profiles[0];
  profile.plans[0].exerciseIds.push(profile.plans[0].exerciseIds[0]);
  profile.plans[0].type='strength';profile.plans[0].targetMuscles=['Back','Legs'];profile.plans[0].notes='Start with the compound lifts.';
  profile.workoutPreferences={status:'complete',goal:'strength',experience:'beginner',equipment:['barbell','dumbbell']};
  profile.sessions.push({id:'history-1',date:'2026-10-20',name:'Back & legs',planId:'monday',exercises:[{exerciseId:profile.plans[0].exerciseIds[0],sets:[{weight:50,reps:10,rir:2}]}],startedAt:'2026-10-20T18:00:00.000Z',finishedAt:'2026-10-20T18:45:00.000Z'});
  profile.activeDraft={id:'draft-1',date:'2026-10-21',name:'Back & legs',planId:'monday',notes:'keep draft',exercises:[{exerciseId:profile.plans[0].exerciseIds[0],sets:[{weight:'52.5',reps:8,rir:2}]}]};
  const second=createProfile('profile-second','Second');second.plans=second.plans.slice(0,1);second.workoutPreferences={status:'skipped',equipment:[]};v2.profiles.push(second);
  const before=JSON.stringify(v2),sessionBefore=JSON.stringify(profile.sessions),draftBefore=JSON.stringify(profile.activeDraft),migrated=migrateProfileDatabaseV2ToV3(v2),first=migrated.profiles[0];
  assert.equal(JSON.stringify(v2),before,'migration must not mutate the input');
  assert.equal(migrated.version,3);assert.equal(migrated.activeProfileId,v2.activeProfileId);assert.equal(validateWorkoutTemplateDatabase(migrated),true);
  assert.equal('plans' in first,false);assert.deepEqual(first.workoutTemplates.map(({id,name})=>({id,name})),profile.plans.map(({id,name})=>({id,name})));
  assert.equal(first.workoutTemplates[0].type,'strength');assert.deepEqual(first.workoutTemplates[0].targetMuscles,['Back','Legs']);assert.equal(first.workoutTemplates[0].notes,'Start with the compound lifts.');
  assert.deepEqual(first.workoutTemplates[0].exercises,profile.plans[0].exerciseIds.map((exerciseId,index)=>({entryId:`entry-${index+1}`,exerciseId})));
  assert.equal(first.workoutTemplates[0].exercises.at(-1).exerciseId,profile.plans[0].exerciseIds[0],'a repeated exercise stays as its own ordered template entry');
  assert.notEqual(first.workoutTemplates[0].exercises.at(-1).entryId,first.workoutTemplates[0].exercises[0].entryId,'repeated exercise entries get distinct IDs');
  assert.deepEqual(first.schedule.weeklyDefaults,profile.plans.map(plan=>({id:`legacy-${plan.id}`,templateId:plan.id,weekday:plan.day,source:'legacy'})));
  assert.deepEqual(first.schedule.weeks,{});assert.equal(first.workoutTemplates[0].id,'monday');
  assert.equal(JSON.stringify(first.sessions),sessionBefore);assert.equal(JSON.stringify(first.activeDraft),draftBefore);
  assert.deepEqual(first.workoutPreferences,profile.workoutPreferences);assert.deepEqual(migrated.profiles[1].workoutPreferences,second.workoutPreferences);
  assert.equal(migrated.profiles[1].workoutTemplates.length,1);
});
test('optional workout details survive local storage, JSON backup, and version 3 conversion',()=>{
  const database=migrateToProfileDatabase(createInitialData()),plan=database.profiles[0].plans[0],storage=new MemoryStorage();
  plan.type='hypertrophy';plan.targetMuscles=['Chest','Triceps'];plan.notes='Keep the rest periods consistent.';
  const exerciseId=plan.exerciseIds[0];plan.exerciseIds=[exerciseId,exerciseId];plan.exerciseEntries=[{entryId:'custom-a',exerciseId,sets:4,repsMin:6,repsMax:8,restSeconds:120,inheritsDefaults:false},{entryId:'custom-b',exerciseId,sets:2,repsMin:12,repsMax:15,restSeconds:75,inheritsDefaults:false}];
  assert.equal(validateProfileDatabase(database),true);
  saveProfileDatabase(database,storage);
  const restored=loadProfileDatabase(storage),backup=JSON.parse(JSON.stringify(restored)),imported=migrateToProfileDatabase(backup),v3=migrateProfileDatabaseV2ToV3(imported),template=v3.profiles[0].workoutTemplates[0];
  assert.equal(imported.profiles[0].plans[0].type,'hypertrophy');assert.deepEqual(imported.profiles[0].plans[0].targetMuscles,['Chest','Triceps']);assert.equal(imported.profiles[0].plans[0].notes,'Keep the rest periods consistent.');
  assert.equal(template.type,'hypertrophy');assert.deepEqual(template.targetMuscles,['Chest','Triceps']);assert.equal(template.notes,'Keep the rest periods consistent.');
  assert.deepEqual(template.exercises,plan.exerciseEntries,'duplicate exercises retain separate identities and prescriptions through migration');
  const invalid=structuredClone(database);invalid.profiles[0].plans[0].targetMuscles=['Chest','Chest'];assert.equal(validateProfileDatabase(invalid),false);
  const invalidType=structuredClone(database);invalidType.profiles[0].plans[0].type='power';assert.equal(validateProfileDatabase(invalidType),false);
  const invalidPrescription=structuredClone(database);invalidPrescription.profiles[0].plans[0].exerciseEntries[0].repsMax=4;assert.equal(validateProfileDatabase(invalidPrescription),false);
});
test('version 2 weekly schedule saves date-specific changes and resets to legacy defaults',()=>{
  const database=migrateToProfileDatabase(createInitialData()),profile=database.profiles[0],weekStart='2026-12-07',baseline=workoutAssignmentsForWeek(profile,weekStart).assignments,session={id:'kept-session',date:'2026-12-01',exercises:[]},draft={id:'kept-draft',planId:'monday',exercises:[]};profile.sessions.push(session);profile.activeDraft=draft;
  const changed=baseline.filter(item=>item.weekday!=='Monday').concat({weekday:'Tuesday',templateId:'monday'}),updated=saveWorkoutWeek(profile,weekStart,changed);
  assert.equal(validateProfileDatabase({...database,profiles:[updated]}),true);
  assert.deepEqual(updated.sessions,[session]);assert.deepEqual(updated.activeDraft,draft);
  assert.deepEqual(workoutAssignmentsForWeek(updated,weekStart).assignments,changed);
  assert.deepEqual(workoutAssignmentsForWeek(profile,'2026-12-14').assignments,baseline,'other weeks continue to use the recurring legacy days');
  assert.deepEqual(profile.weeklySchedule,undefined,'saving a schedule does not mutate the source profile');
  const reset=resetWorkoutWeek(updated,weekStart);
  assert.deepEqual(workoutAssignmentsForWeek(reset,weekStart).assignments,baseline);
  assert.equal(reset.weeklySchedule,undefined);
  assert.throws(()=>saveWorkoutWeek(profile,weekStart,[{weekday:'Monday',templateId:'monday'},{weekday:'Monday',templateId:'friday'}]),/one saved workout/);
  assert.throws(()=>saveWorkoutWeek(profile,weekStart,[{weekday:'Monday',templateId:'missing'}]),/one saved workout/);
});
test('version 2 weekly schedule survives local storage and JSON backup round-trips',()=>{
  const database=migrateToProfileDatabase(createInitialData()),profile=database.profiles[0],storage=new MemoryStorage(),weekStart='2026-12-07';
  database.profiles[0]=saveWorkoutWeek(profile,weekStart,[{weekday:'Tuesday',templateId:'monday'},{weekday:'Wednesday',templateId:'wednesday'}]);
  saveProfileDatabase(database,storage);
  const restored=loadProfileDatabase(storage),imported=migrateToProfileDatabase(JSON.parse(JSON.stringify(restored)));
  assert.deepEqual(workoutAssignmentsForWeek(restored.profiles[0],weekStart).assignments,database.profiles[0].weeklySchedule.weeks[weekStart].assignments);
  assert.deepEqual(imported,restored);
});
test('multi-week programs validate, apply as dated schedule snapshots, and preserve workout data',()=>{
  const database=migrateToProfileDatabase(createInitialData()),profile=database.profiles[0],weekStart='2026-12-07',storage=new MemoryStorage();
  profile.sessions.push({id:'kept',date:'2026-12-01',name:'Past session',exercises:[]});profile.activeDraft={id:'draft-kept',exercises:[]};
  const program={id:'four-week',name:'Alternating split',durationWeeks:2,weeks:[{weekNumber:1,assignments:[{weekday:'Tuesday',templateId:'monday'}]},{weekNumber:2,assignments:[{weekday:'Thursday',templateId:'friday'}]}]};profile.programs=[program];
  assert.equal(validateWorkoutPrograms(profile.programs,profile.plans),true);assert.equal(validateProfileDatabase(database),true);saveProfileDatabase(database,storage);assert.deepEqual(loadProfileDatabase(storage).profiles[0].programs,profile.programs,'definitions persist through local storage and backup-compatible profile serialization');
  const unchanged=applyWorkoutProgram(profile,program.id,weekStart);assert.equal(unchanged.applied,false);assert.ok(unchanged.conflicts.length>0,'legacy recurring weekdays are reported before replacement');assert.equal(profile.weeklySchedule,undefined);
  const applied=applyWorkoutProgram(profile,program.id,weekStart,{replaceConflicts:true});assert.equal(applied.applied,true);assert.deepEqual(applied.weekStarts,['2026-12-07','2026-12-14']);assert.deepEqual(workoutAssignmentsForWeek(applied.profile,'2026-12-07').assignments,program.weeks[0].assignments);assert.deepEqual(workoutAssignmentsForWeek(applied.profile,'2026-12-14').assignments,program.weeks[1].assignments);
  assert.deepEqual(applied.profile.sessions,profile.sessions);assert.deepEqual(applied.profile.activeDraft,profile.activeDraft);assert.deepEqual(profile.weeklySchedule,undefined,'applying a program does not mutate its source profile');
  assert.deepEqual(workoutAssignmentsForWeek(applied.profile,'2026-12-21').assignments,workoutAssignmentsForWeek(profile,'2026-12-21').assignments,'weeks outside the program remain on their recurring schedule');
  const scheduledDatabase=structuredClone(database);scheduledDatabase.profiles[0]=applied.profile;saveProfileDatabase(scheduledDatabase,storage);const reloaded=loadProfileDatabase(storage).profiles[0];assert.deepEqual(workoutAssignmentsForWeek(reloaded,'2026-12-14').assignments,program.weeks[1].assignments,'the next program week remains visible after saving and reloading');
  const invalid=structuredClone(profile);invalid.programs[0].weeks[0].assignments.push({weekday:'Tuesday',templateId:'friday'});assert.equal(validateProfileDatabase(invalid),false);
  assert.throws(()=>applyWorkoutProgram(profile,program.id,'2026-12-08'),/Monday/);
  const deleted=withoutWorkoutPlan(profile,'monday');assert.deepEqual(deleted.programs[0].weeks[0].assignments,[]);assert.deepEqual(deleted.sessions,profile.sessions);
});
test('dragging a scheduled workout swaps an occupied day or moves to a rest day',()=>{
  const assignments=[{weekday:'Monday',templateId:'push'},{weekday:'Wednesday',templateId:'pull'},{weekday:'Friday',templateId:'legs'}],snapshot=structuredClone(assignments);
  const swapped=moveOrSwapWorkoutAssignment(assignments,'Monday','Wednesday');
  assert.deepEqual(swapped,[{weekday:'Wednesday',templateId:'push'},{weekday:'Monday',templateId:'pull'},{weekday:'Friday',templateId:'legs'}]);
  const moved=moveOrSwapWorkoutAssignment(assignments,'Monday','Tuesday');
  assert.deepEqual(moved,[{weekday:'Tuesday',templateId:'push'},{weekday:'Wednesday',templateId:'pull'},{weekday:'Friday',templateId:'legs'}]);
  assert.deepEqual(assignments,snapshot,'drag transforms must not mutate the current schedule');
  assert.deepEqual(moveOrSwapWorkoutAssignment(assignments,'Monday','Monday'),assignments);
  assert.throws(()=>moveOrSwapWorkoutAssignment(assignments,'Tuesday','Monday'),/has a workout assigned/);
  assert.throws(()=>moveOrSwapWorkoutAssignment(assignments,'Monday','Restday'),/valid schedule days/);
});
test('workout exercise entries reorder independently, including repeated exercise IDs',()=>{
  const entries=['press','row','press','curl'],original=[...entries],moved=moveWorkoutExerciseEntry(entries,2,0);
  assert.deepEqual(moved,['press','press','row','curl']);
  assert.deepEqual(moveWorkoutExerciseEntry(entries,0,3),['row','press','curl','press']);
  assert.deepEqual(moveWorkoutExerciseEntry(entries,1,1),entries);
  assert.deepEqual(entries,original,'reordering must not mutate the saved source list');
  assert.throws(()=>moveWorkoutExerciseEntry(entries,-1,1),/valid exercise positions/);
  assert.throws(()=>moveWorkoutExerciseEntry(entries,0,4),/valid exercise positions/);
  const configured=[{entryId:'copy-a',exerciseId:'press',sets:4},{entryId:'copy-b',exerciseId:'press',sets:2}];
  assert.deepEqual(moveWorkoutExerciseEntry(configured,0,1),[configured[1],configured[0]],'reordering a repeated exercise moves its complete independent prescription');
});
test('version 1 data can pass through the pure v2 and v3 migrations; v3 migration is repeatable',()=>{
  const legacy=createInitialData();legacy.sessions.push({id:'legacy-history',date:'2026-10-20',exercises:[]});
  const v2=migrateToProfileDatabase(legacy),v3=migrateProfileDatabaseV2ToV3(v2),again=migrateProfileDatabaseV2ToV3(v3);
  assert.equal(validateWorkoutTemplateDatabase(v3),true);assert.deepEqual(again,v3);assert.notStrictEqual(again,v3,'repeat migration returns a fresh copy');
  assert.deepEqual(JSON.parse(JSON.stringify(v3)),JSON.parse(JSON.stringify(again)),'version 3 backup data remains JSON round-trip safe');
});
test('weekly schedule inherits defaults and moves a workout only within the selected week',()=>{
  const v3=migrateProfileDatabaseV2ToV3(migrateToProfileDatabase(createInitialData())),profile=v3.profiles[0],snapshot=JSON.stringify(profile),weekStart='2026-12-07';
  const inherited=workoutAssignmentsForWeek(profile,weekStart);
  assert.deepEqual(inherited.assignments,profile.schedule.weeklyDefaults.map(({weekday,templateId})=>({weekday,templateId})));
  const moved=moveWorkoutToWeekday(profile,'monday','Tuesday',weekStart);
  assert.equal(JSON.stringify(profile),snapshot,'schedule edit must not mutate the original profile');
  assert.equal(validateWorkoutTemplateDatabase({...v3,profiles:[moved]}),true);
  assert.equal(moved.schedule.weeks[weekStart].assignments.some(item=>item.templateId==='monday'&&item.weekday==='Monday'),false);
  assert.equal(moved.schedule.weeks[weekStart].assignments.some(item=>item.templateId==='monday'&&item.weekday==='Tuesday'),true);
  assert.equal(workoutAssignmentsForWeek(profile,'2026-12-14').assignments.find(item=>item.templateId==='monday').weekday,'Monday','future weeks continue to inherit their recurring default');
  const movedAgain=moveWorkoutToWeekday(moved,'wednesday','Monday',weekStart);
  assert.equal(workoutAssignmentsForWeek(movedAgain,weekStart).assignments.find(item=>item.templateId==='wednesday').weekday,'Monday');
  assert.throws(()=>moveWorkoutToWeekday(moved,'monday','Friday',weekStart),/already has a workout/);
  assert.throws(()=>workoutAssignmentsForWeek(profile,'2026-12-08'),/valid Monday/);
});
test('version 3 migration carries forward saved version 2 week overrides',()=>{
  const v2=migrateToProfileDatabase(createInitialData());v2.profiles[0].weeklySchedule={weeks:{'2026-12-07':{assignments:[{weekday:'Tuesday',templateId:'monday'},{weekday:'Thursday',templateId:'friday'}]}}};
  const v3=migrateProfileDatabaseV2ToV3(v2);
  assert.equal(validateWorkoutTemplateDatabase(v3),true);
  assert.deepEqual(v3.profiles[0].schedule.weeks,v2.profiles[0].weeklySchedule.weeks);
  assert.equal('weeklySchedule' in v3.profiles[0],false);
});
test('version 3 validator rejects broken template links and non-Monday schedule keys',()=>{
  const v3=migrateProfileDatabaseV2ToV3(migrateToProfileDatabase(createInitialData()));
  const brokenReference=structuredClone(v3);brokenReference.profiles[0].schedule.weeklyDefaults[0].templateId='missing';
  const badWeek=structuredClone(v3);badWeek.profiles[0].schedule.weeks['2026-10-20']={assignments:[]};
  assert.equal(validateWorkoutTemplateDatabase(brokenReference),false);assert.equal(validateWorkoutTemplateDatabase(badWeek),false);
  assert.throws(()=>migrateProfileDatabaseV2ToV3({version:2,profiles:[]}),/not valid for version 3 migration/);
});
test('exercise catalog has stable unique IDs and complete muscle, equipment, and rep metadata',()=>{
  assert.equal(validateExerciseCatalog(defaultExercises),true);
  assert.ok(defaultExercises.length>=80,'catalog should expand beyond the original 30 entries');
  assert.deepEqual(defaultExercises.slice(0,3).map(e=>e.id),['base-0','base-1','base-2'],'existing exercise IDs stay stable');
  assert.ok(defaultExercises.some(e=>e.equipment.includes('machine')));
  assert.ok(defaultExercises.some(e=>e.equipment.includes('cable')));
  assert.ok(defaultExercises.some(e=>e.equipment.includes('resistance-band')));
  assert.equal(validateExerciseCatalog([...defaultExercises,{...defaultExercises[0]}]),false,'duplicate IDs and names are rejected');
});
test('catalog sync upgrades legacy profiles without changing user edits, plans, history, or drafts',()=>{
  const legacy=createInitialData();legacy.exercises=legacy.exercises.slice(0,30).map(({primaryMuscles,secondaryMuscles,equipment,category,...old})=>old);legacy.exercises[0].name='My preferred pulldown';legacy.exercises.push({id:'custom-row',name:'My custom row',group:'Back',minReps:8,maxReps:12,builtIn:false});legacy.sessions.push({id:'saved-session',date:'2026-10-20',exercises:[{exerciseId:'base-0',sets:[{weight:50,reps:10,rir:2}]}]});legacy.activeDraft={id:'draft-stays',exercises:[{exerciseId:'base-0',sets:[{weight:'52.5',reps:8,rir:2}]}]};
  const before=migrateToProfileDatabase(legacy),snapshot=JSON.stringify(before),result=syncBuiltInExerciseCatalog(before),profile=result.database.profiles[0];
  assert.equal(result.changed,true);assert.equal(JSON.stringify(before),snapshot,'sync must not mutate the original database');assert.ok(profile.exercises.length>=defaultExercises.length+1);assert.equal(profile.exercises.find(e=>e.id==='base-0').name,'My preferred pulldown');assert.deepEqual(profile.exercises.find(e=>e.id==='base-0').primaryMuscles,['Lats']);assert.equal(profile.exercises.find(e=>e.id==='custom-row').name,'My custom row');assert.deepEqual(profile.exercises.find(e=>e.id==='custom-row').primaryMuscles,['Upper Back']);assert.deepEqual(profile.sessions,legacy.sessions);assert.equal(profile.activeDraft.id,'draft-stays');assert.deepEqual(profile.plans[0].exerciseIds,legacy.plans[0].exerciseIds);
  assert.equal(syncBuiltInExerciseCatalog(result.database).changed,false,'catalog sync should be idempotent after first update');
});
