import test from 'node:test';
import assert from 'node:assert/strict';
import '../exercise-catalog.js';
import '../premade-workouts.js';
import '../training-programs.js';
import '../core.js';

const {
  STORAGE_KEY, premadeWorkoutCatalog, validatePremadeWorkoutCatalog,
  validateWorkoutPreferences, recommendPremadeWorkouts, createInitialData, createPlanFromPremade,
  validateTrainingProgramCatalog,recommendTrainingPrograms,copyTrainingProgramToProfile,recommendExercisesForFocus,
  migrateToProfileDatabase, createProfile, saveProfileDatabase, loadProfileDatabase,
  validateProfileDatabase
}=globalThis.MMPCore;

class MemoryStorage {
  constructor(){this.data=new Map()}
  getItem(key){return this.data.has(key)?this.data.get(key):null}
  setItem(key,value){this.data.set(key,String(value))}
}

test('premade workout catalog uses valid exercise IDs, unique entries, and source notes',()=>{
  assert.equal(validatePremadeWorkoutCatalog(),true);
  assert.equal(premadeWorkoutCatalog.templates.length,11);
  for(const template of premadeWorkoutCatalog.templates){
    assert.ok(template.exercises.length>=3);
    assert.ok(template.sourceIds.length>0);
    assert.equal(new Set(template.exercises.map(entry=>entry.entryId)).size,template.exercises.length);
  }
});

test('suggestions match goal, experience, and every required equipment item',()=>{
  const preferences={status:'complete',goal:'strength',experience:'beginner',equipment:['barbell','bench']};
  const matches=recommendPremadeWorkouts(preferences,{limit:10});
  assert.deepEqual(matches.map(template=>template.id),['full-body-strength-a']);
  const none=recommendPremadeWorkouts({...preferences,equipment:['dumbbell']});
  assert.deepEqual(none,[]);
  assert.deepEqual(recommendPremadeWorkouts({status:'skipped',equipment:[]}),[]);
});

test('copying a ready-made workout creates an independent editable personal template',()=>{
  const source=premadeWorkoutCatalog.templates[0],copy=createPlanFromPremade(source.id,{id:'personal-copy',entryIdPrefix:'personal-copy'}),database=migrateToProfileDatabase(createInitialData()),profile=database.profiles[0];
  assert.equal(copy.day,'');assert.equal(copy.name,source.name);assert.deepEqual(copy.targetMuscles,[...new Set(source.exercises.map(entry=>globalThis.MMPCore.defaultExercises.find(exercise=>exercise.id===entry.exerciseId).group))]);assert.equal(copy.exerciseIds.length,source.exercises.length);assert.ok(copy.notes.includes(source.targetMuscles.join(', ')));
  assert.deepEqual(copy.exerciseEntries.map(({exerciseId,sets,repsMin,repsMax,restSeconds})=>({exerciseId,sets,repsMin,repsMax,restSeconds})),source.exercises.map(({exerciseId,sets,repsMin,repsMax,restSeconds})=>({exerciseId,sets,repsMin,repsMax,restSeconds})));
  assert.equal(new Set(copy.exerciseEntries.map(entry=>entry.entryId)).size,copy.exerciseEntries.length);assert.ok(copy.exerciseEntries.every(entry=>entry.inheritsDefaults===false));assert.ok(copy.notes.includes(source.summary));assert.ok(copy.notes.includes(premadeWorkoutCatalog.sources.find(item=>item.id===source.sourceIds[0]).label));
  const sourceSnapshot=structuredClone(source);profile.plans.push(copy);assert.equal(validateProfileDatabase(database),true);assert.notEqual(copy.id,source.id);assert.deepEqual(source,sourceSnapshot,'copying must not alter the read-only catalog');const storage=new MemoryStorage();saveProfileDatabase(database,storage);const restored=loadProfileDatabase(storage);assert.deepEqual(restored.profiles[0].plans.at(-1),copy,'the new copy persists as a regular user workout');assert.throws(()=>createPlanFromPremade('missing-template',{id:'bad-copy'}),/no longer available/);
});

test('ready-made multi-week programs validate, match preferences, and copy into editable workouts',()=>{
  assert.equal(validateTrainingProgramCatalog(),true);
  const preferences={status:'complete',goal:'muscle-growth',experience:'experienced',equipment:['barbell','bench','cable','dumbbell','machine'],split:'bro-split'},matches=recommendTrainingPrograms(preferences);
  assert.deepEqual(matches.map(program=>program.id),['bro-split-muscle-growth']);assert.ok(matches[0].recommendationReason.includes('split preference'));
  const database=migrateToProfileDatabase(createInitialData()),source=database.profiles[0],snapshot=structuredClone(source),copied=copyTrainingProgramToProfile(source,'full-body-machine-foundations','copied-machine');
  assert.equal(source.plans.length,snapshot.plans.length);assert.equal(source.programs?.length||0,0);assert.equal(copied.profile.plans.length,snapshot.plans.length+2);assert.equal(copied.program.durationWeeks,4);assert.deepEqual(copied.program.weeks[0].assignments.map(item=>item.weekday),['Monday','Wednesday','Friday']);assert.equal(copied.plans.every(plan=>plan.day===''),true);assert.equal(validateProfileDatabase({...database,profiles:[copied.profile]}),true);
  const storage=new MemoryStorage(),restoredDatabase=structuredClone(database);restoredDatabase.profiles[0]=copied.profile;saveProfileDatabase(restoredDatabase,storage);const restored=loadProfileDatabase(storage).profiles[0];assert.equal(restored.programs[0].catalogProgramId,'full-body-machine-foundations');assert.equal(restored.plans.length,copied.profile.plans.length);
  const bro=copyTrainingProgramToProfile(source,'bro-split-muscle-growth','copied-bro').program;assert.deepEqual(bro.weeks[0].assignments.map(item=>item.weekday),['Monday','Tuesday','Wednesday','Thursday','Friday']);assert.equal(bro.weeks[0].assignments.length,5);
});

test('exercise suggestions use selected muscles, recent saved sets, and equipment preferences',()=>{
  const sessions=[{id:'recent',date:'2026-12-12',exercises:[{exerciseId:'base-18',sets:[{weight:50,reps:10},{weight:50,reps:9},{weight:50,reps:8}]},{exerciseId:'lib-machine-chest-press',sets:[{weight:30,reps:10}]}]},{id:'older',date:'2026-12-01',exercises:[{exerciseId:'base-15',sets:[{weight:15,reps:10}]}]}];
  const result=recommendExercisesForFocus(sessions,globalThis.MMPCore.defaultExercises,['Chest','Biceps'],{availableEquipment:['barbell','bench','dumbbell','cable'],throughDate:'2026-12-13',limit:20});
  assert.deepEqual(result.muscles,[{muscle:'Chest',validSetsLast7Days:4},{muscle:'Biceps',validSetsLast7Days:0}]);assert.ok(result.suggestions.length>0);assert.ok(result.suggestions.every(item=>['Chest','Biceps'].includes(item.exercise.group)));assert.ok(result.suggestions.every(item=>item.exercise.equipment.every(part=>['bodyweight','rope','barbell','bench','dumbbell','cable'].includes(part))));assert.ok(result.suggestions.some(item=>item.exercise.id==='base-18'&&item.lastPerformed==='2026-12-12'));assert.ok(result.suggestions.some(item=>item.exercise.group==='Biceps'&&item.reason.includes('No saved history')));assert.deepEqual(recommendExercisesForFocus(sessions,globalThis.MMPCore.defaultExercises,[],{throughDate:'2026-12-13'}).suggestions,[]);
});

test('workout preferences validate and remain isolated per profile after reload',()=>{
  const preferences={status:'complete',goal:'muscle-growth',experience:'experienced',equipment:['machine','cable']};
  assert.equal(validateWorkoutPreferences(preferences),true);
  assert.equal(validateWorkoutPreferences({...preferences,equipment:['unknown'] }),false);
  const database=migrateToProfileDatabase(createInitialData()),second=createProfile('profile-second','Second');
  database.profiles[0].workoutPreferences=preferences;
  database.profiles.push(second);
  const storage=new MemoryStorage();
  saveProfileDatabase(database,storage);
  const restored=loadProfileDatabase(storage);
  assert.equal(restored.profiles[0].workoutPreferences.goal,'muscle-growth');
  assert.equal(restored.profiles[1].workoutPreferences,null);
  assert.equal(validateProfileDatabase(restored),true);
  assert.ok(storage.getItem(STORAGE_KEY));
});
