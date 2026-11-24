import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'
import {portalCookieOptions} from '../lib/myieht/session.ts'
function fixture({cookies=[{name:'sb-fixture-auth-token',value:'opaque'}],user={id:'a'},claims={sub:'a',aal:'aal1'},authError=null,claimsError=null,profile={name:'Alex Player',avatar_url:'https://images.example.invalid/avatar.png'},dbError=false}={}){
 let clients=0;const queries=[]
 const tx=async(parts,...values)=>{queries.push({text:parts.join('?'),values});if(dbError)throw Error('unavailable');return [profile]}
 const mocks={'server-only':{},'@supabase/ssr':{createServerClient:()=>{clients++;return {auth:{getUser:async()=>({data:{user},error:authError}),getClaims:async()=>({data:{claims},error:claimsError})}}}},'next/headers':{cookies:async()=>({getAll:()=>cookies}),headers:async()=>new Headers({host:'site.insideedgehockey.com'})},'@/lib/db':{database:()=>({begin:async fn=>fn(tx)})},'./session':{portalCookieOptions}}
 const module={exports:{}};const js=ts.transpileModule(readFileSync(new URL('../lib/myieht/header-profile.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText
 new Function('require','module','exports',js)(name=>{assert.ok(name in mocks,name);return mocks[name]},module,module.exports)
 return {run:module.exports.headerProfile,queries,clients:()=>clients}
}
test('public guest header does not initialize auth or read profile data',async()=>{const f=fixture({cookies:[]});assert.equal(await f.run(),null);assert.equal(f.clients(),0);assert.deepEqual(f.queries,[])})
test('invalid sessions, mismatched identity claims and pending MFA never query a profile',async()=>{for(const options of [{user:null},{authError:Error('expired')},{claims:{sub:'other',aal:'aal2'}},{claimsError:Error('badclaims')},{user:{id:'a',factors:[{status:'verified'}]},claims:{sub:'a',aal:'aal1'}}]){const f=fixture(options);assert.equal(await f.run(),null);assert.deepEqual(f.queries,[])}})
test('verified header uses authenticated role and server-owned actor per request',async()=>{for(const actor of ['a','b']){const f=fixture({user:{id:actor,factors:[{status:'verified'}]},claims:{sub:actor,aal:'aal2',session_id:'verified-session'},profile:{name:actor,avatar_url:null}});assert.deepEqual(await f.run(),{name:actor,avatarUrl:null});assert.equal(JSON.parse(f.queries[0].values[0]).sub,actor);assert.match(f.queries[1].text,/set local role authenticated/);assert.match(f.queries[2].text,/id = playermanager.require_account\(\)/)}})
test('header handles unavailable data and invalid avatar schemes without exposing auth errors',async()=>{assert.equal(await fixture({dbError:true}).run(),null);assert.equal(await fixture({profile:null}).run(),null);assert.deepEqual(await fixture({profile:{name:'',avatar_url:'javascript:alert(1)'}}).run(),{name:'My account',avatarUrl:null})})
