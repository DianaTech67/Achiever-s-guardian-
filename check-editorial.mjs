// All test content and approvals are temporary fixtures outside the production tree.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'guardian-editorial-'));
const project = path.join(scratch, 'repo');
const home = path.join(scratch, 'private');
function cli(cwd, args, expectSuccess = true, privatePath = home) {
  const result = spawnSync(process.execPath, ['content/editorial.mjs', ...args],
    {cwd, env:{...process.env, AG_EDITORIAL_HOME:privatePath}, encoding:'utf8'});
  assert.equal(result.status, expectSuccess ? 0 : 1, result.stderr || result.stdout || String(result.error));
  return result.stdout || result.stderr;
}
const save = (file, data) => fs.writeFileSync(file, JSON.stringify(data));
const read = file => fs.readFileSync(file, 'utf8');
try {
  cli(process.cwd(), ['check']);
  for (const folder of ['dist','content']) fs.mkdirSync(path.join(project, folder), {recursive:true});
  for (const file of ['content/editorial.mjs','dist/published-lessons.js','dist/science-curriculum.js',
    'dist/humanities-curriculum.js','dist/additional-curriculum.js']) fs.copyFileSync(file, path.join(project, file));
  const bundle = path.join(project, 'dist/published-lessons.js');
  const before = read(bundle);
  const topicId = 'science-math-s1t1-number-bases';
  const sourceFile = path.join(scratch, 'source.json');
  const record = {topicId,source:{title:'Test fixture',url:'https://example.org/reference'},
    permission:'fixture-authorisation-private', excerpt:'fixture-private-excerpt'};
  const proposal = path.join(scratch, 'proposal.json');
  const body = {title:'Test </script> fixture',objective:'objective',prerequisite:'prior',
    explanation:'explanation',example:'example',worked:'worked',explore:'explore',summary:'summary',
    practice:{question:'fixture',options:['alpha','beta'],correct:1,feedback:'feedback',remedy:'remedy'},
    visual:{caption:'table',columns:['A','B'],rows:[['1','2']]}};
  const ingest = ['ingest',sourceFile,proposal];
  save(proposal,body);
  save(sourceFile,{...record, topicId:'../missing'});
  assert.match(cli(project,ingest,false),/existing S1/);
  save(sourceFile,{...record, permission:''});
  assert.match(cli(project,ingest,false),/permission/);
  save(sourceFile,{...record, source:{title:'Invalid',url:'javascript:alert(1)'}});
  assert.match(cli(project,ingest,false),/HTTPS/);
  save(sourceFile,record);
  assert.match(cli(project,ingest,false,path.join(project,'dist')),/outside/);
  for (const invalid of [{review:'pre-approved'}, {script:'alert(1)'}, {practice:{...body.practice,correct:2}},
    {practice:{...body.practice,options:['A','a']}}, {visual:{...body.visual,rows:[['1']]}}]) {
    save(proposal,{...body,...invalid});
    cli(project,ingest,false);
  }
  save(proposal,body);
  cli(project,ingest);
  cli(project,ingest,false); // no silent replacement
  const revision = () => cli(project,['review',topicId]).match(/Revision ([a-f0-9]{64})/)[1];
  const original = revision();
  const approve = rev => ['approve',topicId,rev,'private-fixture-reviewer'];
  cli(project,['publish',topicId],false);
  cli(project,approve(original));
  const file = path.join(home, topicId + '.json');
  const revised = JSON.parse(read(file));
  revised.draft.example = 'Corrected fixture';
  save(file,revised);
  cli(project,approve(original),false);
  cli(project,['publish',topicId],false);
  assert.equal(read(bundle),before);
  cli(project,approve(revision()));
  cli(project,['publish',topicId]);
  cli(project,['check']);
  const after = read(bundle);
  assert(!after.includes('</script>'));
  for (const secret of [record.permission,record.excerpt,'private-fixture-reviewer']) assert(!after.includes(secret));
  const published = JSON.parse(after.slice(after.indexOf('['),after.lastIndexOf(']') + 1));
  const matches = published.filter(l => l.topicId === topicId);
  assert.equal(matches.length,1);
  assert.equal(matches[0].example,revised.draft.example);
  assert.equal(matches[0].title,body.title);
  assert.deepEqual(matches[0].visual,body.visual);
  save(sourceFile,{...record,topicId:'history-s1-1'});
  cli(project,['ingest',sourceFile]);
  cli(project,['review','history-s1-1'],false); // empty template is incomplete
  assert.equal(read(bundle),after);
  console.log('PASS: private draft ingestion, curriculum selection, structured lesson checks, revision approval, publication and private record isolation.');
} finally {
  fs.rmSync(scratch,{recursive:true,force:true});
}
