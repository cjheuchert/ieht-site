import test from 'node:test'
import assert from 'node:assert/strict'
// Opt in against the linked database with Node's react-server condition.
test('database helpers complete void actions and serialize dates', {skip:process.env.IEHT_DATABASE_TESTS!=='1'}, async()=>{
 const db=await import('../lib/db.ts')
 try {
  const result=await db.asUser('00000000-0000-4000-8000-000000000001',async tx=>{await tx`select 1`})
  assert.equal(result,undefined)
  const rows=await db.asWebsite(tx=>tx`select now() as timestamp`)
  assert.equal(typeof rows[0].timestamp,'string')
 }finally{await db.database().end()}
})
