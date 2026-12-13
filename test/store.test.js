import test from 'node:test';
import assert from 'node:assert/strict';
import '../exercise-catalog.js';
import '../core.js';
const {STORAGE_KEY,loadData,saveData,createInitialData,defaultExercises,validateExerciseCatalog,finalizeSessionDraft,elapsedSecondsBetween,sessionDurationSeconds,formatElapsedDuration,validateProfileDatabase,migrateToProfileDatabase,validateWorkoutTemplateDatabase,migrateProfileDatabaseV2ToV3,workoutAssignmentsForWeek,moveOrSwapWorkoutAssignment,moveWorkoutExerciseEntry,saveWorkoutWeek,resetWorkoutWeek,moveWorkoutToWeekday,createProfile,syncBuiltInExerciseCatalog,loadProfileDatabase,saveProfileDatabase,findPreviousSession,workoutExerciseDefaults,updateWorkoutExerciseDefaults}=globalThis.MMPCore;

class MemoryStorage { constructor(){this.data=new Map()} getItem(k){return this.data.has(k)?this.data.get(k):null} setItem(k,v){this.data.set(k,String(v))} }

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
    {exerciseId:'base-0',sets:[{weight:'40',reps:'10',rir:'2'},{weight:'',reps:'8',rir:'2'},{weight:'bad',reps:'8',rir:'2'},{weight:'40',reps:'0',rir:'2'},{weight:'-1',reps:'8',rir:'2'}]},
    {exerciseId:'base-1',sets:[{weight:'0',reps:'12',rir:''},{weight:'10',reps:'8',rir:'99'}]}
  ]};
  const completed=finalizeSessionDraft(draft,'2026-10-21T18:00:00.000Z');
  assert.equal(completed.finishedAt,'2026-10-21T18:00:00.000Z');
  assert.equal(completed.durationSeconds,1800);
  assert.equal(completed.notes,'Felt good');
  assert.deepEqual(completed.exercises,[
    {exerciseId:'base-0',sets:[{weight:40,reps:10,rir:2}]},
    {exerciseId:'base-1',sets:[{weight:0,reps:12,rir:0},{weight:10,reps:8,rir:0}]}
  ]);
  const storage=new MemoryStorage(),database=migrateToProfileDatabase(createInitialData());database.profiles[0].sessions.push(completed);saveProfileDatabase(database,storage);
  assert.equal(loadProfileDatabase(storage).profiles[0].sessions[0].durationSeconds,1800,'completed elapsed time remains saved with profile workout history');
  assert.equal(typeof draft.exercises[0].sets[0].weight,'string','finalizing should not mutate the active draft');
});
test('does not finalize a session without exercises or a valid logged set',()=>{
  assert.throws(()=>finalizeSessionDraft({exercises:[]}),/Add at least one exercise/);
  assert.throws(()=>finalizeSessionDraft({exercises:[{exerciseId:'base-0',sets:[{weight:'',reps:8,rir:2},{weight:'bad',reps:8,rir:2}]}]}),/Log at least one set/);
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
