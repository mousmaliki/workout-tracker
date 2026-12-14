import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import vm from 'node:vm';

test('offline app shell precaches every mapped exercise image and muscle illustration',async()=>{
  const mediaSource=readFileSync(new URL('../exercise-media.js',import.meta.url),'utf8'),swSource=readFileSync(new URL('../sw.js',import.meta.url),'utf8'),listeners=new Map(),cached=[],cache={addAll:async files=>cached.push(...files),put:async()=>{}},context={};context.self=context;context.URL=URL;context.addEventListener=(type,handler)=>listeners.set(type,handler);context.location={origin:'https://liftlab.test',href:'https://liftlab.test/'};context.caches={open:async()=>cache,keys:async()=>[],match:async request=>({source:'cache',request})};context.fetch=async()=>{throw new Error('offline')};context.skipWaiting=async()=>{};context.clients={claim:async()=>{}};context.importScripts=()=>vm.runInNewContext(mediaSource,context);vm.runInNewContext(`${swSource}\nglobalThis.__appFiles=APP_FILES;globalThis.__cacheName=CACHE_NAME;`,context);
  const files=context.__appFiles.map(path=>path.replace(/^\.\//,'')),thumbnails=Object.values(context.LiftLabExerciseThumbnails),muscles=['back','biceps','chest','core','full-body','legs','shoulders','triceps'].map(name=>`assets/muscle-groups/${name}.png`);
  assert.equal(context.__cacheName,'my-muscle-progress-v54');assert.ok(files.includes('exercise-media.js'));assert.ok(files.includes('app.js'));
  for(const path of [...thumbnails,...muscles]){assert.ok(files.includes(path),`${path} should be precached for offline exercise details`);assert.ok(existsSync(new URL(`../${path}`,import.meta.url)),`${path} should exist in the deployable app`)}
  assert.ok(thumbnails.length>=90,'the built-in exercise images should be included as a complete offline batch');
  let installTask;listeners.get('install')({waitUntil:promise=>{installTask=promise}});await installTask;assert.deepEqual(cached,Array.from(context.__appFiles),'service worker install caches the full app shell and its local images');
  let offlinePage;listeners.get('fetch')({request:{method:'GET',mode:'navigate',url:'https://liftlab.test/workout-tracker/'},respondWith:promise=>{offlinePage=promise}});assert.equal((await offlinePage).source,'cache','offline navigation returns the cached app shell');
  let offlineImage;listeners.get('fetch')({request:{method:'GET',mode:'no-cors',url:'https://liftlab.test/assets/exercise-thumbnails/lat-pulldown.jpg'},respondWith:promise=>{offlineImage=promise}});assert.equal((await offlineImage).source,'cache','offline exercise image requests fall back to cache');
  const appSource=readFileSync(new URL('../app.js',import.meta.url),'utf8');assert.match(appSource,/exercise-thumbnail-fallback/);assert.match(appSource,/this\.nextElementSibling\.hidden=false/,'failed image loads expose the symbol fallback');
});
