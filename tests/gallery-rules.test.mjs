import { test, before, after } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc, collection, getDocs, query, where } from 'firebase/firestore';

const projectId='demo-bdc-gallery-test';
let env, admin, guest, wrong, unverified;
const ref=(db,path)=>doc(db,path);
const img={image:'data:image/jpeg;base64,YWJj',captions:{vi:'VI',en:'EN',zh:'ZH',ko:'KO'}};
before(async()=>{
 const endpoint=process.env.FIRESTORE_EMULATOR_HOST;
 if(!endpoint || !/^(127\.0\.0\.1|localhost):\d+$/.test(endpoint)) throw new Error('Local Firestore emulator required; refusing live access');
 const [host,port]=endpoint.split(':');
 env=await initializeTestEnvironment({projectId,firestore:{host,port:Number(port),rules:readFileSync('firestore.rules','utf8')}});
 await env.clearFirestore();
 await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore();
  for(const [path,value] of Object.entries({
   'gallery_config/current':{slots:['test.jpeg']},
   'gallery_public/test.jpeg':img,
   'gallery_drafts/test.jpeg':img,
   'articles/draft':{status:'draft'},
   'articles/public':{status:'published'},
   'private_data/test':{private:true}
  })) await setDoc(ref(db,path),value);
 });
 admin=env.authenticatedContext('admin',{email:'biendongcar@gmail.com',email_verified:true}).firestore();
 wrong=env.authenticatedContext('wrong',{email:'other@example.test',email_verified:true}).firestore();
 unverified=env.authenticatedContext('unverified',{email:'biendongcar@gmail.com',email_verified:false}).firestore();
 guest=env.unauthenticatedContext().firestore();
});
after(async()=>{if(env)await env.cleanup();});
test('guest can get gallery manifest and published photo',async()=>{
 await assertSucceeds(getDoc(ref(guest,'gallery_config/current')));
 await assertSucceeds(getDoc(ref(guest,'gallery_public/test.jpeg')));
});
test('guest cannot list gallery or read drafts/private data',async()=>{
 await assertFails(getDocs(collection(guest,'gallery_public')));
 await assertFails(getDoc(ref(guest,'gallery_drafts/test.jpeg')));
 await assertFails(getDoc(ref(guest,'private_data/test')));
});
test('non-admin cannot write gallery or drafts',async()=>{
 for(const db of [guest,wrong,unverified]){
  await assertFails(setDoc(ref(db,'gallery_public/new.jpeg'),img));
  await assertFails(setDoc(ref(db,'gallery_drafts/new.jpeg'),img));
  await assertFails(setDoc(ref(db,'gallery_config/current'),{slots:[]}));
  await assertFails(deleteDoc(ref(db,'gallery_public/test.jpeg')));
 }
});
test('verified admin can save, publish, restore and read draft',async()=>{
 await assertSucceeds(setDoc(ref(admin,'gallery_drafts/new.jpeg'),img));
 await assertSucceeds(getDoc(ref(admin,'gallery_drafts/new.jpeg')));
 await assertSucceeds(setDoc(ref(admin,'gallery_public/new.jpeg'),img));
 await assertSucceeds(setDoc(ref(admin,'gallery_config/current'),{slots:['new.jpeg']}));
 await assertSucceeds(deleteDoc(ref(admin,'gallery_public/new.jpeg')));
});
test('article permissions preserved',async()=>{
 await assertSucceeds(getDoc(ref(guest,'articles/public')));
 await assertSucceeds(getDocs(query(collection(guest,'articles'),where('status','==','published'))));
 await assertFails(getDoc(ref(guest,'articles/draft')));
 await assertFails(setDoc(ref(guest,'articles/new'),{status:'published'}));
 await assertSucceeds(getDoc(ref(admin,'articles/draft')));
 await assertSucceeds(setDoc(ref(admin,'articles/admin-test'),{status:'draft'}));
});
