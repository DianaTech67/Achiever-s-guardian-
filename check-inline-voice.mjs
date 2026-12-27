import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

// No real account, audio or network. Exercise the UI against a speech fixture,
// including the asynchronous boundary where a learner may have switched pages.
const read = file => fs.readFileSync('dist/' + file, 'utf8');
const allowed = ['question','scenario-response','lesson-response','lab-note','report-results','report-conclusion'];
const excluded = ['study-notes','focus-hours','focus-minutes','task-title','guardian-subject','academic-search','meeting-text','invite','report-aim','model-a','name','password'];
const timers = new Map(), events = {}, requests = [], loads = [];
let recognition, starts = 0, aborts = 0, timerId = 0, inputs = 0;
class Speech {
  constructor() { recognition = this; }
  start() { starts++; this.onstart(); }
  abort() { aborts++; }
  stop() { this.result('end'); this.onend(); }
  result(transcript, isFinal = true) {
    this.onresult({resultIndex:0,results:[Object.assign([{transcript}],{isFinal})]});
  }
}
const fields = [...allowed, ...excluded].map(id => ({
  id, value:'My text', dataset:{}, maxLength:50, isConnected:true,
  after(details) { assert(!this.controls,'No duplicate controls');this.controls=details; },
  dispatchEvent(e) { assert.equal(e.type, 'input');assert(e.bubbles);inputs++; },
}));
const buttons = field => field.controls.nodes;
const document = {
  hidden: false,
  querySelector: () => null,
  querySelectorAll(selector) { assert.equal(selector, '#main textarea[id]');return fields; },
  createElement(tagName) {
    assert.equal(tagName,'details');
    return {
      nodes: { '[role="status"]':{}, '[data-dictate]':{}, '[data-stop-dictation]':{} },
      querySelector(selector) { return this.nodes[selector]; }
    };
  },
  addEventListener(name, handler) { (events[name]??=[]).push(handler); },
};
const session = {signedIn:true,entitlements:{dictation:true},paidEntitlements:{dictation:false},trial:{active:true,endsAt:19000},serverNow:10000};
let reply = {signedIn:false,entitlements:{dictation:false}};
const ctx = {
  document,window:{SpeechRecognition:Speech,addEventListener(){}}, Event,
  location:{protocol:'https:'},localStorage:{getItem(){return null;}},
  setTimeout(handler,delay){timers.set(++timerId,{handler,delay});return timerId;},
  clearTimeout(id){timers.delete(id);},
  async fetch(path,init){requests.push(path);assert.equal(init.cache,'no-store');return {ok:true,json:async()=>reply};},
};
vm.createContext(ctx);
const evaluate = code => vm.runInContext(code,ctx);
evaluate(read('platform.js'));
ctx.premiumScript=async file=>{
  loads.push(file);
  evaluate(read(file));
};
ctx.mountInlineVoice();
ctx.mountInlineVoice();
assert.equal(requests.length,0);
assert.equal(starts,0);
for(const field of fields){
  assert.equal(!!field.controls, allowed.includes(field.id),field.id);
  if(field.controls)assert.match(field.controls.innerHTML,/type="button"/);
}
const question=fields[0],begin=field=>buttons(field)['[data-dictate]'].onclick();
const status=field=>buttons(field)['[role="status"]'].textContent;
await begin(question);
assert.equal(starts,0);assert.equal(loads.length,0);
assert.match(status(question),/verified access/);
reply=session;
await begin(question);
assert.deepEqual(loads,['voice.js']);
assert.equal(starts,1);
recognition.result('unfinished',false);
assert.equal(inputs,0);
assert.equal(question.value,'My text');
recognition.result('first phrase');
question.value='Edited by hand';
recognition.result('another');
assert.equal(question.value,'Edited by hand another');
assert.equal(inputs,2);
const deadline=[...timers.values()].find(t=>t.delay>8000&&t.delay<=9000);
assert(deadline,'trial expiry scheduled independently of lab');
deadline.handler();
assert.equal(aborts,1);assert.equal(recognition.onresult,null);assert.equal(timers.size,0);
assert.match(status(question),/trial has ended/);
reply={...session,entitlements:{dictation:false}};
await begin(question);
assert.equal(starts,1,'already loaded speech code cannot unlock a second session');
reply={...session,paidEntitlements:{dictation:true}};
const report=fields.find(f=>f.id==='report-conclusion');
await begin(report);
buttons(report)['[data-stop-dictation]'].onclick();
assert.equal(report.value,'My text end');assert.equal(timers.size,0);
report.value='My text';
await begin(report);
recognition.onerror({error:'not-allowed'});
assert.match(status(report),/permission was denied/);assert.equal(timers.size,0);
await begin(report);recognition.result('x'.repeat(60));
assert.match(status(report),/limit reached/);assert.equal(report.value,'My text');
await begin(report);
const stale=recognition.onresult;
report.isConnected=false;
ctx.mountInlineVoice();
stale({resultIndex:0,results:[Object.assign([{transcript:'stale'}],{isFinal:true})]});
assert.equal(report.value,'My text');assert.equal(timers.size,0);
await begin(question);
document.hidden=true;
events.visibilitychange.forEach(f=>f());
assert.equal(recognition.onresult,null);
assert.equal(timers.size,0);
document.hidden=false;
const pending=begin(question),count=starts;
ctx.stopInlineVoice();
await pending;
assert.equal(starts,count,'cancelling before verification prevents microphone activation');
ctx.location.protocol='file:';
await begin(question);
assert.equal(starts,count,'ordinary static file cannot open paid dictation');
assert(requests.every(path=>path==='/api/me'),'speech does not invoke the tutor or submit a form');
delete ctx.window.SpeechRecognition;
const unsupported = { ...question, controls: null, dataset: {} };
fields.splice(0,1,unsupported);
ctx.mountInlineVoice();
assert.equal(buttons(unsupported)['[data-dictate]'].disabled,true);
assert.match(status(unsupported),/unavailable/);
console.log('PASS: inline dictation field selection, opt-in, fresh entitlement checks, trial deadline, transcript edits, denial, length limits, stale callback and navigation safety.');
