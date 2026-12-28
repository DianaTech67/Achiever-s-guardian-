import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=file=>readFileSync('dist/'+file,'utf8');
const events={},nodes=new Map();
function node(id){
  if(!nodes.has(id))nodes.set(id,{value:'',dataset:{}});
  return nodes.get(id);
}
const c=vm.createContext({
  window:{},document:{querySelector:node,addEventListener:(type,f)=>(events[type]??=[]).push(f)},
  location:{hash:'#library'},history:{replaceState(a,b,url){c.location.hash=url;}},
  AbortController, esc:s=>String(s), icon:()=>'', pageHero:()=>'', lessonRows:a=>a.map(l=>l.title).join(' '),
  searchTerm:'',activeFilter:'',state:{saved:[],read:[]},
  PUBLISHED_LESSONS:[],
});
const evaluate=src=>vm.runInContext(src,c);
for(const file of ['lessons.js','student-journey.js','science-curriculum.js','humanities-curriculum.js','additional-curriculum.js','academic.js','practical-catalog.js'])evaluate(read(file));
evaluate('const subject=id=>catalogSubjects().find(s=>s.id===id); const lesson=id=>LESSONS.find(l=>l.id===id);');
const app=read('app.js');
evaluate(app.slice(app.indexOf('function solveLinear('),app.indexOf('function respond(')));
const series='science-math-s3t3-simultaneous-equations',topic=c.academicTopic(series);
for(const [id,ids] of Object.entries(evaluate('topicInvestigations'))){
  const t=c.academicTopic(id)||evaluate('LESSONS').find(l=>l.id===id);
  assert(t,id);
  assert.equal(c.verifiedLabId(t),ids[0]);
  for(const item of ids){
    assert(evaluate('PRACTICALS').some(p=>p.id===item),item);
    assert(c.learningSupport(t).includes('#lab?activity='+item));
  }
}
assert(c.curriculumNote(series).includes('#plan?topic='+series));
assert(c.curriculumNote(series).includes('#meetings?topic='+series));
assert(!c.curriculumNote(series).includes('#learn/'));
c.PUBLISHED_LESSONS.push({topicId:series,title:'Local test fixture'});
assert(c.academicRows([topic]).includes('#learn/'+series));
c.searchTerm='local test fixture';
assert.equal(c.academicMatches()[0].id,series);
c.searchTerm='';
assert(c.curriculumNote(series).includes('#learn/'+series));
assert(!c.curriculumNote(series).includes('href="#voice"'));
assert(c.curriculumNote(series).includes('id="question"'));
const index=c.curriculumData().find(t=>t.coverage==='index');
assert(!c.curriculumNote(index.id).includes('data-read='));
assert.equal(c.offlineAcademicAnswer('Explain this',{resource:index}).mode,'not-covered');
assert.equal(c.offlineAcademicAnswer('Explain this',{resource:topic}).mode,'included-guide');
assert.equal(c.offlineAcademicAnswer('simultaneous equations',{subject:'biology'}).mode,'not-covered');
assert(c.offlineAcademicAnswer('3x + 5 = 20').answer.includes('x = 5'));
assert.equal(c.offlineAcademicAnswer('tell me about the human heart').mode,'included-guide');
c.state.saved.push(series);
c.curriculumLibrary('saved');
assert.equal(c.academicMatches().length,1);
c.searchTerm='simultaneous';
for(const [id,value] of [['academic-subject','math'],['academic-year','3']]){
  for(const handler of events.change)handler({target:{id,value}});
}
assert.equal(c.location.hash,'#library/math?q=simultaneous&year=3');
assert(c.academicMatches().every(t=>t.year===3&&t.subject==='math'));
assert(!c.academicResults().includes('Scenario practice'));
for(const [id,[,answer]] of Object.entries(evaluate('topicPractice'))){
  assert(c.curriculumNote(id).includes('topic-practice'));
  for(const v of [answer+1,answer]){
    node('#topic-value').valueAsNumber=v;
    for(const f of events.submit)f({target:{id:'topic-practice',dataset:{topic:id}},preventDefault(){}});
    assert(node('#topic-feedback').textContent.startsWith(v===answer?'Correct':'Try again'));
  }
}
node('#ask-form').dataset.resource=series;
c.location.hash='#topic/'+series;
await c.guardianAnswer('explain this','simple');
assert(node('#ask-result').innerHTML.includes('INCLUDED TOPIC GUIDE'));
node('#ai-consent').checked=true;
c.getGuardianSession=async()=>({aiReady:true});
let sent;
c.fetch=async(url,opts)=>{sent=JSON.parse(opts.body);return {ok:true,json:async()=>({mode:'live-ai',answer:'Test fixture'})};};
await c.guardianAnswer('How do I eliminate x?','practice');
assert.equal(sent.topicId,series);
assert(sent.question.includes('S3')&&sent.question.includes(topic.title)&&sent.question.includes('Mathematics'));
assert.equal(sent.history.length,0,'Do not transmit earlier local conversations when a student later opts in.');
console.log('PASS: curriculum links, year and saved filters, assessments, Guardian context and consent with a mocked live response.');

// Profile filtering is a catalogue preference, never an access or deletion rule.
c.location.hash='#library';
c.searchTerm='';
const library=c.curriculumLibrary('');
assert.equal(c.profileSubjects().length,21);
assert.equal(new Set(c.profileSubjects().map(s=>s.id)).size,21);
assert.equal(c.profileTopics().length,612);
assert.equal(c.academicMatches().length,612);
assert.equal(c.curriculumData().length,903);
assert.equal((library.match(/class="learn-subject"/g)||[]).length,21);
assert(!library.includes('value="french"'));
assert(!c.guardianForm().includes('value="french"'));
assert.equal(c.profileSubjects({subjects:['math','math','french']}).length,2);
assert(c.profileTopics({subjects:['french']}).every(t=>t.subject==='french'));
for(const [q,id] of [
  ['Maths','math'],['ICT','ict'],['Information and Communication Technology','ict'],
  ['CRE','christian-religious-education-cre'],['History & Political Education','history'],
  ['Entreprenuership Education','entrepreneurship'],['P.E.','physical-education'],
  ['Luganda','luganda'],['English Language','english'],['German','german']
]){
  c.searchTerm=q;
  const matches=c.academicMatches();
  assert(matches.length&&matches.every(t=>t.subject===id),q);
}
c.searchTerm='French';
assert.equal(c.academicMatches().length,0);
c.searchTerm='';
const archived=c.curriculumData().find(t=>t.subject==='french');
assert(!c.profileIncludes(archived.subject));
assert(c.curriculumNote(archived.id).includes(archived.title));
assert(c.curriculumLibrary('french').includes(archived.title));
c.state.saved.push(archived.id);
c.curriculumLibrary('saved');
assert(c.academicMatches().some(t=>t.id===archived.id));
c.curriculumLibrary('');
assert(!c.academicMatches().some(t=>t.id===archived.id));
evaluate("const glyph=()=>'',homeProgress=()=>'';");
evaluate(read('membership.js'));
evaluate(read('lab-totals.js'));
evaluate(read('welcome.js'));
assert(c.welcomeHome().includes('<b>21</b>Subjects'));
assert(c.welcomeHome().includes('<b>'+evaluate('PRACTICALS.length')+'</b>Practicals'));
assert.equal(evaluate('labTotals.interactive'),evaluate('PRACTICALS.filter(p=>p.mode!=="guided").length'));
assert(c.welcomeHome().includes('<b>'+evaluate('labTotals.interactive')+'</b>Interactive'));
console.log('PASS: Mengo O-Level profile, 21 subjects, 612 active entries, aliases, Home counts, archived deep links and saved resources.');

// Business Planning example. Keep practice figures independent of membership offers.
const business=readFileSync('dist/humanities-curriculum.js','utf8');
for(const amount of [20*3000+10*1500,15*3000+10*1500]){
  assert(business.includes('UGX '+amount.toLocaleString('en-US')));
}
assert(!business.includes('dictation subscribers'));
