import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
function harness({denied=false,authError=false}={}) {
 const calls=[];
 const client={auth:{
  updateUser:async args=>{calls.push(['password',args]);return{error:authError?new Error('private provider detail'):null}},
  signOut:async args=>{calls.push(['signout',args]);return{error:authError?new Error('private provider detail'):null}},
 }};
 const mocks={
  'next/navigation':{redirect:p=>{throw Error('redirect:'+p)}},
  '@/lib/myieht/auth':{requirePortal:async()=>{if(denied)throw Error('denied');return{claims:{sub:'verified-user'},client}}},
 };
 const code=ts.transpileModule(readFileSync(new URL('../app/myieht/account/actions.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
 const module={exports:{}};
 new Function('require','module','exports',code)(id=>{assert.ok(Object.hasOwn(mocks,id),id);return mocks[id]},module,module.exports);
 return{actions:module.exports,calls};
}
const form=fields=>{const data=new FormData();for(const[k,v]of Object.entries(fields))data.set(k,v);return data};
test('password and logout actions require authenticated account before writing',async()=>{
 const h=harness({denied:true});
 await assert.rejects(h.actions.changePassword({},form({password:'longpassword',confirm_password:'longpassword'})),/denied/);
 await assert.rejects(h.actions.signOutAccount(),/denied/);
 await assert.rejects(h.actions.signOutAll(),/denied/);
 assert.equal(h.calls.length,0);
});
test('password validation rejects invalid data before writing',async()=>{
 const h=harness();
 for(const fields of [{},{password:'short',confirm_password:'short'},{password:'x'.repeat(129),confirm_password:'x'.repeat(129)},{password:'longpassword',confirm_password:'other'}]) assert.ok((await h.actions.changePassword({},form(fields))).error);
 assert.equal(h.calls.length,0);
});
test('password changes use own authenticated Auth client and ignore caller identity',async()=>{
 const h=harness();
 assert.ok((await h.actions.changePassword({},form({password:'unique test password',confirm_password:'unique test password',userId:'forged'}))).success);
 assert.deepEqual(h.calls,[['password',{password:'unique test password'}]]);
});
test('both logout actions revoke global sessions and menu logout returns to public site',async()=>{
 const h=harness();
 assert.ok((await h.actions.signOutAll()).success);
 await assert.rejects(h.actions.signOutAccount(),/^Error: redirect:\/$/);
 assert.deepEqual(h.calls,[['signout',{scope:'global'}],['signout',{scope:'global'}]]);
});
test('provider failures never report success or expose provider details',async()=>{
 const h=harness({authError:true});
 const password=await h.actions.changePassword({},form({password:'unique test password',confirm_password:'unique test password'}));
 const logout=await h.actions.signOutAll();
 for(const result of [password,logout]){assert.ok(result.error);assert.equal(result.success,undefined);assert.ok(!result.error.includes('private provider detail'));}
 await assert.rejects(h.actions.signOutAccount(),/Could not sign out/);
});
