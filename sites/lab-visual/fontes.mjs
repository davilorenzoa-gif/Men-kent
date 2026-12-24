import {execFileSync} from 'node:child_process';
import {readFileSync, existsSync} from 'node:fs';
import assert from 'node:assert/strict';

const tools = JSON.parse(readFileSync(new URL('ferramentas.json',import.meta.url)));
const entries = Object.entries(tools);
assert.equal(entries.length,10);
assert.equal(new Set(entries.map(([,tool])=>tool.repo)).size,10);
for (const [id, {repo,commit}] of entries) {
  assert.match(id,/^[a-z]+$/);
  assert.match(repo,/^[\w-]+\/[\w.-]+$/);
  assert.match(commit,/^[0-9a-f]{40}$/);
}
const args = process.argv.slice(2);
if (!args.length) console.table(tools);
const selected = args.includes('--todas') ? Object.keys(tools) : args;
for (const id of selected) assert(Object.hasOwn(tools,id),'ID desconhecido: '+id);
for (const id of selected) {
  const {repo,commit}=tools[id];
  const dir='fontes/'+id;
  const git=(...args)=>execFileSync('git',['-C',dir,...args],{encoding:'utf8'});
  if (!existsSync(dir)) {
    execFileSync('git',['init','-q',dir]);
    git('remote','add','origin','https://github.com/'+repo+'.git');
  }
  assert.equal(git('remote','get-url','origin').trim(),'https://github.com/'+repo+'.git');
  assert.equal(git('status','--porcelain').trim(),'','Pasta com alterações locais: '+dir);
  if (!git('for-each-ref','--format=%(objectname)').trim()) {
    git('fetch','--depth=1','--no-tags','origin',commit);
    git('checkout','--detach',commit);
    git('tag','guDev-ok',commit);
  }
  assert.equal(git('rev-parse','HEAD').trim(),commit,'Revisão diferente em '+dir);
  console.log(id,commit);
}
