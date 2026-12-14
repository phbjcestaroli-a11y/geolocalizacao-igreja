const fs = require('node:fs');
const ts = require('typescript');
const assert = require('node:assert/strict');
const {test} = require('node:test');

// Compile the same TypeScript used by Next.js, with the project's alias.
require.extensions['.ts'] = (mod, path) => {
  const code = fs.readFileSync(path, 'utf8').replace('@/lib/bairros', './bairros');
  mod._compile(ts.transpile(code,{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}),path);
};
const {haversineKm, NEARBY_CHURCH_RADIUS_METERS} = require('./lib/churches.ts');
const {SEED_MEMBERS} = require('./lib/seedMembers.ts');

test('identifica pontos dentro e fora do raio',()=>{
  assert.equal(haversineKm(0,0,0,0),0);
  assert.ok(haversineKm(0,0,0.008,0)*1000 < NEARBY_CHURCH_RADIUS_METERS);
  assert.ok(haversineKm(0,0,0.010,0)*1000 > NEARBY_CHURCH_RADIUS_METERS);
});
test('contatos sintéticos e identificadores únicos',()=>{
  assert.equal(new Set(SEED_MEMBERS.map(m=>m.id)).size, SEED_MEMBERS.length);
  for(const member of SEED_MEMBERS) assert.ok(member.email.endsWith('@example.org'));
});
