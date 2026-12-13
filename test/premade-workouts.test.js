import test from 'node:test';
import assert from 'node:assert/strict';
import '../exercise-catalog.js';
import '../premade-workouts.js';
import '../core.js';

const {
  STORAGE_KEY, premadeWorkoutCatalog, validatePremadeWorkoutCatalog,
  validateWorkoutPreferences, recommendPremadeWorkouts, createInitialData,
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
