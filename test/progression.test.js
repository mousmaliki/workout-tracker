import test from 'node:test';
import assert from 'node:assert/strict';
import '../exercise-catalog.js';
import '../core.js';
const {recommendNext,estimatedOneRepMax,muscleVolumeForSession,muscleVolumeProgression,weeklyTrainingMetrics,homeWeeklyMetrics,compareExercisePerformance,aggregateExercisePerformanceChange,withoutWorkoutPlan}=globalThis.MMPCore;

test('removing a workout template preserves saved sessions and an active draft',()=>{
  const session={id:'session-1',name:'Push day'},draft={id:'draft-1',planId:'plan-1'},profile={plans:[{id:'plan-1'},{id:'plan-2'}],weeklySchedule:{weeks:{'2026-12-07':{assignments:[{weekday:'Monday',templateId:'plan-1'},{weekday:'Wednesday',templateId:'plan-2'}]}}},sessions:[session],activeDraft:draft};
  const result=withoutWorkoutPlan(profile,'plan-1');
  assert.deepEqual(result.plans,[{id:'plan-2'}]);
  assert.deepEqual(result.weeklySchedule.weeks['2026-12-07'].assignments,[{weekday:'Wednesday',templateId:'plan-2'}]);
  assert.deepEqual(profile.plans,[{id:'plan-1'},{id:'plan-2'}]);
  assert.strictEqual(result.sessions,profile.sessions);
  assert.strictEqual(result.activeDraft,profile.activeDraft);
});

test('starts without a previous session at the minimum rep target',()=>{
  assert.deepEqual(recommendNext([], {minReps:8,maxReps:12}),{weight:null,reps:8,action:'start',reason:'Start with a manageable weight and aim for 8 reps.'});
});
test('increases load when every set reaches max reps without relying on RIR estimates',()=>{
  const result=recommendNext([{weight:40,reps:12,rir:2},{weight:40,reps:12,rir:3}],{minReps:8,maxReps:12,increment:2.5});
  assert.equal(result.action,'increase');assert.equal(result.weight,42.5);assert.equal(result.reps,8);
  assert.equal(recommendNext([{weight:40,reps:12,rir:0}],{minReps:8,maxReps:12}).action,'increase','RIR is not used to gate this optional rep-range suggestion');
});
test('holds load and suggests one more rep when a set is below range top',()=>{
  const result=recommendNext([{weight:40,reps:12},{weight:40,reps:10}],{minReps:8,maxReps:12});
  assert.equal(result.action,'hold');assert.equal(result.weight,40);assert.deepEqual(result.reps,[12,11]);
});
test('caps next rep targets at max reps and estimates 1RM',()=>{
  assert.deepEqual(recommendNext([{weight:40,reps:11}],{minReps:8,maxReps:12}).reps,[12]);
  assert.equal(estimatedOneRepMax(60,10),80);assert.equal(estimatedOneRepMax(0,10),0);
});
test('groups completed sessions into Monday weeks and counts distinct training days',()=>{
  const sessions=[
    {date:'2026-10-21',exercises:[]},
    {date:'2026-10-19',exercises:[]},
    {date:'2026-10-19',exercises:[]},
    {date:'2026-10-26',exercises:[]}
  ];
  assert.deepEqual(weeklyTrainingMetrics(sessions,[],{weekCount:3,throughDate:'2026-11-02'}),[
    {weekStart:'2026-10-19',sessions:3,trainingDays:2,setsByMuscle:{},volumeByMuscle:{}},
    {weekStart:'2026-10-26',sessions:1,trainingDays:1,setsByMuscle:{},volumeByMuscle:{}},
    {weekStart:'2026-11-02',sessions:0,trainingDays:0,setsByMuscle:{},volumeByMuscle:{}}
  ]);
});
test('credits valid sets to unique primary muscles and ignores secondary or incomplete data',()=>{
  const exercises=[
    {id:'press',primaryMuscles:['Chest','Front Delts'],secondaryMuscles:['Triceps']},
    {id:'row',primaryMuscles:['Upper Back'],secondaryMuscles:['Biceps']}
  ];
  const sessions=[{date:'2026-10-19',exercises:[
    {exerciseId:'press',sets:[{weight:40,reps:8},{weight:40,reps:8},{weight:'',reps:8},{weight:20,reps:0}]},
    {exerciseId:'row',sets:[{weight:30,reps:10}]},
    {exerciseId:'missing',sets:[{weight:50,reps:10}]}
  ]},{date:'2026-10-21',exercises:[{exerciseId:'press',sets:[{weight:30,reps:10}]}]}];
  assert.deepEqual(muscleVolumeForSession(sessions[0],exercises),{Chest:640,'Front Delts':640,'Upper Back':300});
  assert.deepEqual(weeklyTrainingMetrics(sessions,exercises,{weekCount:1,throughDate:'2026-10-19'}),[
    {weekStart:'2026-10-19',sessions:2,trainingDays:2,setsByMuscle:{Chest:3,'Front Delts':3,'Upper Back':1},volumeByMuscle:{Chest:940,'Front Delts':940,'Upper Back':300}}
  ]);
});
test('returns no weekly metrics for empty or malformed session data',()=>{
  assert.deepEqual(weeklyTrainingMetrics([],[]),[]);
  assert.deepEqual(weeklyTrainingMetrics([{date:'not-a-date',exercises:[]},{date:'2026-02-30',exercises:[]}],[]),[]);
});
test('compares only matching elapsed weekdays and summarizes current-week sessions',()=>{
  const sessions=[
    {id:'last-week-match',date:'2026-11-25',exercises:[{sets:[{weight:20,reps:10}]}]},
    {id:'last-week-later',date:'2026-11-27',exercises:[{sets:[{weight:100,reps:10}]}]},
    {id:'monday-a',date:'2026-11-30',exercises:[{sets:[{weight:10,reps:10},{weight:'',reps:8}]}]},
    {id:'monday-b',date:'2026-11-30',exercises:[{sets:[{weight:20,reps:5}]}]},
    {id:'tuesday',date:'2026-12-01',exercises:[{sets:[{weight:5,reps:10}]}]}
  ];
  const metrics=homeWeeklyMetrics(sessions,{throughDate:new Date('2026-12-02T12:00:00Z')});
  assert.equal(metrics.sessionsThisWeek,3);
  assert.equal(metrics.thisWeekVolume,250);
  assert.equal(metrics.previousWeekVolume,200);
  assert.equal(metrics.volumeChangePercent,25);
  assert.equal(metrics.volumeChangeLabel,'+25%');
  assert.equal(metrics.comparisonDays,3);
  assert.equal(metrics.currentStreak,2);
  assert.equal(metrics.days[0].date,'2026-11-30');
  assert.equal(metrics.days[0].trained,true);
  assert.equal(metrics.days[0].volume,200);
  assert.equal(metrics.days[1].trained,true);
  assert.equal(metrics.days[1].volume,50);
});
test('muscle volume progression shows one muscle across the latest sessions in date order',()=>{
  const exercises=[{id:'bench',primaryMuscles:['Chest','Chest']},{id:'row',primaryMuscles:['Back']}];
  const sessions=[
    {id:'b2',name:'Push B',date:'2026-12-02',exercises:[{exerciseId:'bench',sets:[{weight:60,reps:10}]}]},
    {id:'r1',name:'Pull',date:'2026-12-01',exercises:[{exerciseId:'row',sets:[{weight:30,reps:10}]}]},
    {id:'b1',name:'Push A',date:'2026-11-30',exercises:[{exerciseId:'bench',sets:[{weight:50,reps:10}]}]}
  ];
  const result=muscleVolumeProgression(sessions,exercises,{muscle:'Chest',period:'session',limit:3});
  assert.deepEqual(result.map(({id,value})=>({id,value})),[{id:'b1',value:500},{id:'r1',value:0},{id:'b2',value:600}]);
  assert.deepEqual(muscleVolumeProgression(sessions,exercises,{muscle:'Chest',period:'session',limit:1}).map(({id})=>id),['b2']);
});
test('muscle volume progression aggregates weekly totals and includes zero-volume weeks',()=>{
  const exercises=[{id:'bench',primaryMuscles:['Chest']}];
  const sessions=[
    {id:'late',date:'2026-12-02',exercises:[{exerciseId:'bench',sets:[{weight:60,reps:10}]}]},
    {id:'early',date:'2026-11-30',exercises:[{exerciseId:'bench',sets:[{weight:50,reps:10}]}]}
  ];
  const result=muscleVolumeProgression(sessions,exercises,{muscle:'Chest',period:'week',limit:2,throughDate:'2026-12-02'});
  assert.deepEqual(result,[{date:'2026-11-23',value:0},{date:'2026-11-30',value:1100}]);
  assert.deepEqual(muscleVolumeProgression([],exercises,{muscle:'Chest'}),[]);
  assert.deepEqual(muscleVolumeProgression(sessions,exercises,{muscle:'',period:'session'}),[]);
});
test('home weekly metrics handle empty history and allow a streak through yesterday',()=>{
  const empty=homeWeeklyMetrics([],{throughDate:'2026-12-02'});
  assert.equal(empty.sessionsThisWeek,0);
  assert.equal(empty.thisWeekVolume,0);
  assert.equal(empty.volumeChangeLabel,'—');
  assert.equal(empty.currentStreak,0);
  const firstWeek=homeWeeklyMetrics([{date:'2026-12-01',exercises:[]}],{throughDate:'2026-12-02'});assert.equal(firstWeek.volumeChangeLabel,'First week');
  const noMondayTraining=homeWeeklyMetrics([{date:'2026-11-30',exercises:[{sets:[{weight:40,reps:8}]}]}],{throughDate:'2026-12-07'});assert.equal(noMondayTraining.sessionsThisWeek,0);assert.equal(noMondayTraining.volumeChangeLabel,'—');
  const yesterday=homeWeeklyMetrics([{date:'2026-12-01',exercises:[]}],{throughDate:'2026-12-02'});
  assert.equal(yesterday.currentStreak,1);
});
test('compares latest exercise performance and load with the prior session for that exercise',()=>{
  const sessions=[
    {id:'s1',date:'2026-10-01',exercises:[{exerciseId:'bench',sets:[{weight:50,reps:10},{weight:45,reps:12}]}]},
    {id:'other',date:'2026-10-04',exercises:[{exerciseId:'row',sets:[{weight:80,reps:8}]}]},
    {id:'s2',date:'2026-10-08',exercises:[{exerciseId:'bench',sets:[{weight:52.5,reps:10},{weight:99,reps:''}]}]}
  ];
  const result=compareExercisePerformance(sessions,'bench');
  assert.equal(result.latest.id,'s2');assert.equal(result.previous.id,'s1');
  assert.deepEqual(result.latest.bestSet,{weight:52.5,reps:10});
  assert.ok(Math.abs(result.relativeLoadPercent-78.75)<0.001);
  assert.ok(Math.abs(result.estimatedOneRepMaxChange-(70-50*(1+10/30)))<0.001);
  assert.ok(Math.abs(result.estimatedOneRepMaxChangePercent-5)<0.001);
});
test('reports unavailable relative load until the same exercise has a previous valid session',()=>{
  const oneSession=compareExercisePerformance([{id:'s1',date:'2026-10-01',exercises:[{exerciseId:'bench',sets:[{weight:50,reps:10}]}]}],'bench');
  assert.equal(oneSession.previous,null);assert.equal(oneSession.relativeLoadPercent,null);assert.equal(oneSession.estimatedOneRepMaxChange,null);
  assert.equal(compareExercisePerformance([], 'bench'),null);
  assert.equal(compareExercisePerformance([{date:'2026-10-01',exercises:[{exerciseId:'bench',sets:[{weight:'',reps:10}]}]}],'bench'),null);
});
test('aggregates relative estimated 1RM change by primary muscle and once per exercise overall',()=>{
  const exercises=[
    {id:'bench',primaryMuscles:['Chest','Front Delts']},
    {id:'fly',primaryMuscles:['Chest']},
    {id:'squat',primaryMuscles:['Quads']}
  ];
  const session=(id,date,exerciseId,weight,reps=10)=>({id,date,exercises:[{exerciseId,sets:[{weight,reps}]}]});
  const sessions=[
    session('b1','2026-09-20','bench',40),session('f1','2026-09-21','fly',15),session('q1','2026-09-22','squat',60),
    session('b2','2026-10-01','bench',42),session('f2','2026-10-02','fly',16.5),session('q2','2026-10-03','squat',72)
  ];
  const result=aggregateExercisePerformanceChange(sessions,exercises,{weekCount:8,throughDate:'2026-10-24'});
  assert.equal(result.overall.exerciseCount,3);
  assert.ok(Math.abs(result.overall.medianChangePercent-10)<0.001);
  assert.deepEqual(result.muscles.map(({muscle,exerciseCount})=>({muscle,exerciseCount})),[
    {muscle:'Chest',exerciseCount:2},{muscle:'Front Delts',exerciseCount:1},{muscle:'Quads',exerciseCount:1}
  ]);
  assert.ok(Math.abs(result.muscles.find(item=>item.muscle==='Chest').medianChangePercent-7.5)<0.001);
  assert.ok(Math.abs(result.muscles.find(item=>item.muscle==='Quads').medianChangePercent-20)<0.001);
});
test('aggregate performance change is empty without two valid sessions in the recent window',()=>{
  const exercises=[{id:'bench',primaryMuscles:['Chest']}];
  const old=[{id:'old',date:'2026-01-01',exercises:[{exerciseId:'bench',sets:[{weight:40,reps:10}]}]}];
  const current=[{id:'now',date:'2026-02-20',exercises:[{exerciseId:'bench',sets:[{weight:42,reps:10}]}]}];
  assert.equal(aggregateExercisePerformanceChange([],exercises,{throughDate:'2026-10-24'}).overall,null);
  assert.equal(aggregateExercisePerformanceChange([...old,...current],exercises,{throughDate:'2026-10-24'}).overall,null);
});
