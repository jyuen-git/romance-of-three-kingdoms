// Checks firestore.rules in the emulator: only the owner reaches a save, and old copies cannot overwrite newer ones.
import {initializeTestEnvironment,assertSucceeds as ok,assertFails as no} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,deleteDoc,serverTimestamp} from 'firebase/firestore';
import fs from 'fs';
const env=await initializeTestEnvironment({projectId:'demo-rotk',firestore:{rules:fs.readFileSync(new URL('./firestore.rules',import.meta.url),'utf8'),host:'127.0.0.1',port:8085}});
const a=env.authenticatedContext('a').firestore(),b=env.authenticatedContext('b').firestore(),u=env.unauthenticatedContext().firestore();
const s=(r,x={})=>({schemaVersion:1,revision:r,updatedAt:serverTimestamp(),deviceId:'d',summary:{year:201},state:'{}',...x});
const p='users/a/saves/auto';
const T=[['create rev1',ok,()=>setDoc(doc(a,p),s(1))],['read own',ok,()=>getDoc(doc(a,p))],['other reads',no,()=>getDoc(doc(b,p))],['signed out reads',no,()=>getDoc(doc(u,p))],['other writes',no,()=>setDoc(doc(b,p),s(2))],['stale rev',no,()=>setDoc(doc(a,p),s(1))],['skipped rev',no,()=>setDoc(doc(a,p),s(3))],['next rev',ok,()=>setDoc(doc(a,p),s(2))],['oversize',no,()=>setDoc(doc(a,p),s(3,{state:'x'.repeat(500000)}))],['extra field',no,()=>setDoc(doc(a,p),s(3,{z:1}))],['bad slot',no,()=>setDoc(doc(a,'users/a/saves/zz'),s(1))],['client clock',no,()=>setDoc(doc(a,p),s(3,{updatedAt:new Date(0)}))],['other path',no,()=>setDoc(doc(a,'x/y'),s(1))],['other deletes',no,()=>deleteDoc(doc(b,p))],['delete own',ok,()=>deleteDoc(doc(a,p))]];
let f=0;for(const [n,w,g] of T){try{await w(g());console.log('ok  ',n)}catch(e){f++;console.log('FAIL',n,e.message)}}
await env.cleanup();console.log(T.length-f,'/',T.length);process.exit(f?1:0);
