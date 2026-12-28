import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = (file) => fs.readFileSync('dist/' + file, 'utf8');
const key = 'archievers-guardian-v1',
  topic = 'science-physics-s1t1-measurements-in-physics';
const previous = {
  goal:'Earlier goal',studyNotes:'<test>',
  read: ['osmosis'],
  saved: ['osmosis'],
  drafts: { osmosis: 'Original notes' },
  plan: [{ lesson: 'linear', minutes: 15, done: true, instructions: 'Review working' }],
};
const store = new Map([[key, JSON.stringify(previous)]]);
const html = read('index.html');
const offline = JSON.parse(read('sw.js').match(/const FILES=(\[.*?\]);/)[1]);
for (const file of ['hubs.js', 'hubs.css', 'published-lessons.js']) assert(offline.includes('./' + file));
assert(html.includes('href="#account"'));
function launch(hash) {
  const nodes = new Map(),
    events = {};
  const node = (id) => {
    if (!nodes.has(id))
      nodes.set(id, {
        id: id.slice(1),
        dataset: {},
        value: '',
        textContent: '',
        innerHTML: '',
        style: {},
        setAttribute() {},
        scrollIntoView() {},
        focus() {},
      });
    return nodes.get(id);
  };
  const ctx = vm.createContext({
    document: {
      documentElement: { dataset: {}, style: { setProperty() {} } },
      querySelector: node,
      querySelectorAll: () => [],
      addEventListener: (name, fn) => (events[name] ??= []).push(fn),
    },
    window: { addEventListener() {}, scrollTo() {} },
    location: { hash, protocol: 'file:' },
    navigator: { onLine: false },
    localStorage: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
    setTimeout() {},
    clearTimeout() {},
    setInterval() {
      return 1;
    },
    clearInterval() {},
    FormData: class {
      constructor(form) {
        this.get = (k) => form[k];
      }
    },
    console,
  });
  const run = (code) => vm.runInContext(code, ctx);
  for (const [, file] of html.matchAll(/<script src="([^"]+)" defer>/g)) run(read(file.split('?')[0]));
  const go = (path) => {
    ctx.location.hash = '#' + path;
    ctx.render();
    return node('#main').innerHTML;
  };
  const send = async (type, target) => {
    for (const handler of events[type]) await handler({ target, preventDefault() {} });
  };
  const click = (id) =>
    send('click', {
      closest: (s) => (s === 'button' ? { id, dataset: {}, hasAttribute: () => false } : null),
    });
  return { ctx, run, node, go, send, click };
}
const { ctx, run, node, go, send, click } = launch('#plan');
assert.match(node('#main').innerHTML, /Review working/);
for (const [path, primary] of Object.entries({
  home: 'home',
  notebook: 'library',
  library: 'library',
  'library/saved': 'library',
  'lesson/osmosis': 'library',
  ['topic/' + topic]: 'library',
  ask: 'library',
  lab: 'lab',
  plan: 'plan',
  'meetings?room=abc': 'plan',
})) {
  go(path);
  for (const id of ['#nav', '#mobile-nav']) {
    const nav = node(id).innerHTML;
    assert.deepEqual(
      [...nav.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]),
      ['home', 'library', 'lab', 'plan'],
    );
    assert.match(nav, new RegExp('href="#' + primary + '"[^>]*aria-current="page"'));
    for (const title of ['Home', 'Learn', 'Practical Lab', 'Study Space']) assert(nav.includes(title));
  }
}
assert.match(go('account'), /#membership/);
assert.match(go('voice'), /id="question"/);
assert.match(go('lab?activity=density'), /premium-access-status/);
assert.match(go('home'), /#lab\?activity=density/);
assert.match(go('meetings?room=abc'), /value="abc"/);
go('meetings?topic=' + topic);
assert.match(node('#main').innerHTML+node('#meeting-topic').value, /Measurements/);
go('plan?topic=' + topic);
await click('add-study-topic');
await click('add-study-topic');
assert.equal(run('state.plan.length'), 2);
assert.match(go('plan'), /focus-form/);
assert.doesNotMatch(go('plan'), /study-journal|study-notes|study-goal/);
assert.match(go('settings'),/export-data/);
const reload=launch('#plan');
assert.equal(reload.run('state.studyNotes'),'<test>');
assert.equal(reload.run('state.goal'),'Earlier goal');
assert.deepEqual(JSON.parse(store.get(key)).plan[0],previous.plan[0]);
assert.equal(reload.run('state.drafts.osmosis'),'Original notes');
function verifyTasks(total,done) {
  assert.deepEqual(JSON.parse(run('JSON.stringify(taskCounts())')),{total,done,remaining:total-done,percent:total?done*100/total:0});
  for(const route of ['home','plan'])assert(go(route).includes(done+' / '+total+' done'));
  assert.equal(launch('#plan').run('state.plan.length'),total);
}
const remove=i=>send('click',{closest:s=>s==='button'?{id:'',dataset:{deleteTask:String(i)},hasAttribute:()=>false}:null});
const mark=(i,checked)=>send('change',{id:'',dataset:{planIndex:String(i)},hasAttribute:k=>k==='data-plan-index',checked});
verifyTasks(2,1);
await remove(0);verifyTasks(1,0);
await remove(0);verifyTasks(0,0);
await send('submit',{id:'new-task',title:'English'});
verifyTasks(1,0);
await send('submit',{id:'new-task',title:'<Biology>'});
verifyTasks(2,0);
assert.match(go('plan'),/&lt;Biology&gt;/);
await mark(1,true);await mark(1,true);verifyTasks(2,1);
await mark(1,false);verifyTasks(2,0);
await mark(0,true);await remove(0);verifyTasks(1,0);
await remove(0);verifyTasks(0,0);
const fault=launch('#plan');
fault.ctx.localStorage.setItem=()=>{throw Error('No storage')};
await fault.send('submit',{id:'new-task',title:'Offline'});
assert.equal(fault.run('taskCounts().total'),1);
assert.match(fault.node('#study-plan').innerHTML,/Storage unavailable/);
assert.equal(launch('#plan').run('taskCounts().total'),0);
for(const [period,prices] of Object.entries({monthly:[12000,28000,35000,6000],termly:[30000,72000,90000,18000],yearly:[90000,216000,270000,54000]})){
  const cards=ctx.membershipCards(period);
  assert.equal((cards.match(/price-card/g)||[]).length,4);
  for(const amount of prices)assert(cards.includes('UGX '+amount.toLocaleString('en-US')));
  assert.match(cards,/Billed termly/);
  assert.doesNotMatch(cards,/US\$/);
}
// This exercise exists only in the test VM. Never write a fixture to the public bundle.
ctx.fixture = {
  topicId: topic,
  title: 'Fixture <example>',
  objective: 'Objective',
  prerequisite: 'Prior knowledge',
  summary: 'Summary',
  example: 'Example',
  explanation: 'Explanation',
  worked: 'Working',
  explore: 'Explore',
  visual: { caption: 'Table', columns: ['X', 'Y'], rows: [['1', '2']] },
  practice: { question: 'Test', options: ['a', 'b'], correct: 1, feedback: 'Reason', remedy: 'Hint' },
  source: { title: 'Fixture', url: 'https://example.org' },
  review: 'Test only',
};
run('PUBLISHED_LESSONS.push(fixture)');
const output = go('learn/' + topic);
assert.match(output, /Fixture &lt;example&gt;/);
assert.match(output, /<caption>Table/);
assert.match(output, /id="lesson-response"/);
for (const [choice, message] of [
  ['0', 'Hint'],
  ['1', 'Reason'],
]) {
  await send('submit', { id: 'lesson-practice', dataset: { id: topic }, choice });
  assert(node('#lesson-feedback').textContent.includes(message));
}
console.log(
  'PASS: four destinations, legacy routes and data, task invariants, legacy notes, UGX plans, invitations, gated lab, offline dependencies and published lesson fixture.',
);
