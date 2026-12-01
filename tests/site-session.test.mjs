import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
function fixture({path='/',session=true,user={id:'actor'},failure=false,mfa=false}={}) {
 let calls=0;const jar=new Map(session?[['sb-fixture-auth-token','opaque']]:[]);
 const cookies={getAll:()=>Array.from(jar,([name,value])=>({name,value})),set:(name,value)=>{if(typeof name==='object')jar.set(name.name,name.value);else jar.set(name,value);}};
 const response=(url)=>({url,headers:new Headers(),cookies});
 const mocks={
  '@supabase/ssr':{createServerClient:(_url,_key,options)=>({auth:{getUser:async()=>{calls++;if(failure)throw Error('offline');options.cookies.setAll([{name:'sb-fixture-auth-token',value:'refreshed',options:{}}]);return{data:{user},error:null}},getClaims:async()=>({data:{claims:{aal:mfa?'aal1':'aal2'}}})}})},
  'next/server':{NextResponse:{next:()=>response(null),redirect:url=>response(String(url))}},
  './lib/redirects':{legacyDestination:()=>null},'./lib/site-origin':{siteOrigin:new URL('https://site.insideedgehockey.com')},
  './lib/myieht/session':{portalCookieOptions:()=>({}),portalLogin:(path,mfa)=>`https://identity.insideedgehockey.com/${mfa?'auth/mfa':'login'}?path=${path}`},
 };
 const module={exports:{}};
 const js=ts.transpileModule(readFileSync(new URL('../proxy.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
 new Function('require','module','exports',js)(id=>{assert.ok(id in mocks,id);return mocks[id]},module,module.exports);
 return{run:()=>module.exports.proxy({headers:new Headers({host:'site.insideedgehockey.com'}),nextUrl:new URL('https://site.insideedgehockey.com'+path),cookies}),calls:()=>calls};
}
test('anonymous public browsing skips auth',async()=>{const f=fixture({session:false});assert.equal((await f.run()).url,null);assert.equal(f.calls(),0)});
test('signed-in public routes refresh shared cookies and stay private',async()=>{const f=fixture({path:'/programs'});const r=await f.run();assert.equal(r.url,null);assert.equal(r.headers.get('Cache-Control'),'private, no-store');assert.equal(r.cookies.getAll()[0].value,'refreshed')});
test('expired or unavailable auth leaves public routes accessible but protects MyIEHT',async()=>{for(const state of [{user:null},{failure:true}]){assert.equal((await fixture(state).run()).url,null);assert.match((await fixture({...state,path:'/myieht/players'}).run()).url,/identity.*login/);}});
test('pending MFA only redirects protected routes',async()=>{const state={user:{id:'actor',factors:[{status:'verified'}]},mfa:true};assert.equal((await fixture(state).run()).url,null);assert.match((await fixture({...state,path:'/myieht/account'}).run()).url,/auth\/mfa/)});
