import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import '../exercise-catalog.js';
import '../exercise-media.js';

const catalog = new Map(globalThis.LiftLabCatalog.exercises.map(exercise=>[exercise.id,exercise]));
const thumbnails = globalThis.LiftLabExerciseThumbnails;

test('exercise thumbnail mappings use existing IDs and matching local assets',()=>{
  assert.equal(Object.keys(thumbnails).length,94,'every built-in exercise should have a thumbnail');
  const expectedNames={
    'base-0':'Lat pulldown',
    'base-1':'Barbell row',
    'base-2':'Seated cable row',
    'base-3':'Pull-up',
    'base-5':'Barbell back squat',
    'base-6':'Romanian deadlift',
    'base-7':'Leg press',
    'base-8':'Leg extension',
    'base-11':'Overhead press',
    'base-12':'Dumbbell lateral raise',
    'base-14':'Face pull',
    'base-16':'Hammer curl',
    'base-18':'Barbell bench press',
    'base-19':'Incline dumbbell press',
    'base-20':'Cable fly',
    'base-22':'Triceps pushdown',
    'base-23':'Overhead triceps extension',
    'base-25':'Plank',
    'base-28':'Barbell deadlift',
    'lib-bulgarian-split-squat':'Bulgarian split squat',
    'lib-close-grip-lat-pulldown':'Close-grip lat pulldown',
    'lib-wide-grip-lat-pulldown':'Wide-grip lat pulldown',
    'lib-neutral-grip-cable-row':'Neutral-grip cable row',
    'lib-chest-supported-dumbbell-row':'Chest-supported dumbbell row',
    'lib-one-arm-dumbbell-row':'One-arm dumbbell row',
    'lib-t-bar-row':'T-bar row',
    'lib-machine-seated-row':'Machine seated row',
    'lib-straight-arm-cable-pulldown':'Straight-arm cable pulldown',
    'lib-chin-up':'Chin-up',
    'lib-assisted-pull-up':'Assisted pull-up',
    'lib-dumbbell-pullover':'Dumbbell pullover',
    'lib-barbell-front-squat':'Barbell front squat',
    'lib-dumbbell-goblet-squat':'Dumbbell goblet squat',
    'lib-dumbbell-walking-lunge':'Dumbbell walking lunge',
    'lib-hack-squat':'Hack squat',
    'lib-barbell-hip-thrust':'Barbell hip thrust',
    'lib-glute-bridge':'Glute bridge',
    'lib-bodyweight-squat':'Bodyweight squat',
    'lib-reverse-lunge':'Reverse lunge',
    'lib-resistance-band-row':'Resistance-band row',
    'lib-machine-hip-abduction':'Machine hip abduction',
    'lib-machine-hip-adduction':'Machine hip adduction',
    'lib-seated-calf-raise':'Seated calf raise',
    'lib-dumbbell-step-up':'Dumbbell step-up',
    'lib-barbell-good-morning':'Barbell good morning',
    'lib-sumo-deadlift':'Sumo deadlift',
    'lib-single-leg-dumbbell-rdl':'Single-leg dumbbell Romanian deadlift',
    'lib-seated-dumbbell-shoulder-press':'Seated dumbbell shoulder press',
    'lib-machine-shoulder-press':'Machine shoulder press',
    'lib-cable-lateral-raise':'Cable lateral raise',
    'lib-reverse-pec-deck':'Reverse pec deck',
    'lib-dumbbell-front-raise':'Dumbbell front raise',
    'lib-cable-front-raise':'Cable front raise',
    'base-4':'Back extension',
    'base-9':'Leg curl',
    'base-10':'Standing calf raise',
    'base-13':'Rear delt fly',
    'base-15':'Barbell curl',
    'base-17':'Incline dumbbell curl',
    'base-21':'Push-up',
    'base-24':'Dips',
    'base-26':'Cable crunch',
    'base-27':'Hanging leg raise',
    'lib-machine-chest-press':'Machine chest press',
    'lib-flat-dumbbell-bench-press':'Flat dumbbell bench press',
    'lib-decline-barbell-bench-press':'Decline barbell bench press',
    'lib-machine-chest-fly':'Machine chest fly',
    'lib-low-to-high-cable-fly':'Low-to-high cable fly',
    'lib-close-grip-barbell-bench-press':'Close-grip barbell bench press',
    'lib-ez-bar-preacher-curl':'EZ-bar preacher curl',
    'lib-cable-hammer-curl':'Cable hammer curl',
    'lib-dumbbell-concentration-curl':'Dumbbell concentration curl',
    'lib-ez-bar-spider-curl':'EZ-bar spider curl',
    'lib-ez-bar-skullcrusher':'EZ-bar skull crusher',
    'lib-overhead-cable-triceps-extension':'Overhead cable triceps extension',
    'lib-single-arm-cable-pushdown':'Single-arm cable pushdown',
    'lib-diamond-push-up':'Diamond push-up',
    'lib-cable-pallof-press':'Cable Pallof press',
    'lib-cable-woodchop':'Cable woodchop',
    'lib-hanging-knee-raise':'Hanging knee raise',
    'lib-dumbbell-side-bend':'Dumbbell side bend',
    'lib-resistance-band-pull-apart':'Resistance-band pull-apart',
    'lib-resistance-band-lateral-raise':'Resistance-band lateral raise',
    'base-29':'Kettlebell swing',
    'lib-resistance-band-biceps-curl':'Resistance-band biceps curl',
    'lib-resistance-band-triceps-extension':'Resistance-band triceps extension',
    'lib-resistance-band-glute-kickback':'Resistance-band glute kickback',
    'lib-resistance-band-face-pull':'Resistance-band face pull',
    'lib-kettlebell-goblet-squat':'Kettlebell goblet squat',
    'lib-kettlebell-deadlift':'Kettlebell deadlift',
    'lib-kettlebell-overhead-press':'Kettlebell overhead press',
    'lib-dumbbell-renegade-row':'Dumbbell renegade row',
    'lib-inverted-row':'Inverted row',
    'lib-medicine-ball-russian-twist':'Medicine-ball Russian twist'
  };
  assert.deepEqual(Object.keys(thumbnails).sort(),Object.keys(expectedNames).sort());
  for(const [id,path] of Object.entries(thumbnails)){
    assert.equal(catalog.get(id)?.name,expectedNames[id],`${id} must stay mapped to its intended exercise`);
    const localPath=fileURLToPath(new URL(`../${path}`,import.meta.url));
    assert.ok(existsSync(localPath),`${path} must exist`);
    assert.ok(statSync(localPath).size<=50_000,`${path} must stay within the 50 KB thumbnail budget`);
  }
});
