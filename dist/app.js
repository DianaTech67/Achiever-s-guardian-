'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='archievers-guardian-v1';
let storageOK=true;
const fresh=()=>({saved:[],read:[],scores:{},drafts:{},plan:[],minutes:30,selected:['math','physics'],days:3});
function restoreProgress(raw){
 const saved=JSON.parse(raw||'null');
 const data={...fresh(),...(saved&&typeof saved==='object'?saved:{})};
 for(const key of ['saved','read','selected','plan'])if(!Array.isArray(data[key]))data[key]=fresh()[key];
 data.plan=data.plan.filter(t=>t&&typeof t==='object').map(t=>({...t,done:t.done===true}));
 for(const key of ['scores','drafts'])if(!data[key]||typeof data[key]!=='object')data[key]={};
 return data;
}
let state=fresh();
try{state=restoreProgress(localStorage.getItem(KEY));}catch{storageOK=false;}
window.addEventListener('storage',event=>{
 if(event.key!==KEY||!storageOK)return;
 try{state=restoreProgress(event.newValue);}catch{return;}
 const route=location.hash.split('?')[0];
 if(route==='#plan')refreshPlan();
 if(!route||route==='#home'){
   const panel=$('.home-progress');
   if(panel)panel.outerHTML=homeProgress();
 }
});
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch{storageOK=false;toast('Device storage is unavailable. Changes last for this visit only.');return false;}}
let toastTimer;
function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').style.display='none',4000);}
const subject=id=>catalogSubjects().find(s=>s.id===id);
const lesson=id=>LESSONS.find(l=>l.id===id);
const icon=s=>`<span class="subject-icon">${glyph(s.id==='chemistry'?'lab':s.id)}</span>`;
$('#look-toggle').innerHTML=glyph('moon')+glyph('sun');
$('#profile').innerHTML=glyph('user')+'<span>Account</span>';
const links=[['home','Home'],['library','Learn'],['lab','Practical Lab'],['plan','Study Space']];
let activeFilter='',searchTerm='',observations=[],closed=true;
function nav(route){
 for (const id of ['nav','mobile-nav']) {
   const desktop=id==='nav';
   $('#'+id).innerHTML=links.map(([key,title])=>
     `<a href="#${key}" class="${desktop?'nav-item ':''}${route===key?'active':''}" ${route===key?'aria-current="page"':''}><span class="nav-icon" aria-hidden="true">${glyph(key)}</span><span>${title}</span></a>`).join('');
 }
}
function subjectCards(list=SUBJECTS){return list.map(s=>`<a class="subject-card" href="#library/${s.id}">${icon(s)}<span class="card-tag">${curriculumData().filter(l=>l.subject===s.id).length} topic entries</span><h3>${s.name}</h3><p>${s.desc}</p></a>`).join('');}
function lessonRows(list){return list.length?list.map(l=>`<a class="lesson-row" href="#lesson/${l.id}">${icon(subject(l.subject))}<div><h3>${esc(l.title)}</h3><p>${subject(l.subject).name}${state.read.includes(l.id)?' · Read':''}${state.saved.includes(l.id)?' · Saved':''}</p></div><span class="meta">${l.time} min</span></a>`).join(''):'<div class="empty">No lessons found. Try a subject name or a shorter topic.</div>';}
function home(){return welcomeHome();}
function library(param){return curriculumLibrary(param);}

function filteredRows(){return topicResults();}
function renderLesson(id){return renderScenario(id);}

function osmosisDiagram(){return `<figure style="margin:20px 0"><svg viewBox="0 0 560 200" role="img" aria-label="Osmosis: net movement of water from the dilute solution on the left through a partially permeable membrane toward the concentrated solution on the right"><rect x="10" y="35" width="540" height="130" rx="10" fill="#f2edf9" stroke="#c8b9df"/><path d="M280 35v130" stroke="#77579e" stroke-width="5" stroke-dasharray="8 5"/><g fill="#657ec3">${[[45,65],[85,85],[150,60],[200,110],[60,130],[130,130],[235,65],[320,70],[370,130],[470,65],[510,140]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g><g fill="#b96797">${[[95,110],[350,95],[395,60],[440,110],[490,90],[415,145]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11"/>`).join('')}</g><text x="95" y="23" fill="#57416c" font-size="16">Dilute solution</text><text x="330" y="23" fill="#57416c" font-size="16">Concentrated solution</text><path d="M210 90h130m-10-7 10 7-10 7" fill="none" stroke="#57416c" stroke-width="2"/><text x="140" y="191" fill="#57416c" font-size="15">Net water movement through the membrane</text></svg><figcaption class="notice">Blue = water; pink = solute. Simplified diagram: the membrane lets water pass but restricts these solute particles.</figcaption></figure>`;}
function ask(){return advancedGuidance();}

function solveLinear(raw){const clean=raw.toLowerCase().replace(/−/g,'-').replace(/\s+/g,'').replace(/×/g,'*');const m=clean.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+)?)\*?x([+-](?:\d+(?:\.\d+)?|\.\d+))?=([+-]?(?:\d+(?:\.\d+)?|\.\d+))$/);if(!m)return null;const a=m[1]===''||m[1]==='+'?1:m[1]==='-'?-1:Number(m[1]),b=Number(m[2]||0),c=Number(m[3]);if(![a,b,c].every(Number.isFinite))return null;if(a===0)return {special:b===c?'Every real value of x satisfies this equation.':'No value of x satisfies this equation.'};const x=(c-b)/a;if(!Number.isFinite(x))return null;const fmt=n=>Number(n.toPrecision(10)).toString();return {steps:[`Start with ${raw}.`,`Subtract ${fmt(b)} from both sides: ${fmt(a)}x = ${fmt(c-b)}.`,`Divide both sides by ${fmt(a)}: x = ${fmt(x)}.`,`Check by substituting x into the original equation. The left side evaluates to ${fmt(a*x+b)}, matching ${fmt(c)}.`]};}
function respond(raw,mode){return guardianAnswer(raw,mode);}

function lab(){return premiumGate('lab');}
function labValues(){const v=Number($('#voltage').value),r=Number($('#resistance').value),i=closed?v/r:0;return {v,r,i};}
function updateLab(){if(!$('#voltage'))return;const {v,r,i}=labValues();$('#voltage-value').textContent=v.toFixed(1)+' V';$('#v-read').innerHTML=`${(closed?v:0).toFixed(1)} <small>V</small>`;$('#i-read').innerHTML=`${i.toFixed(2)} <small>A</small>`;$('#r-read').innerHTML=`${r} <small>Ω</small>`;$('#switch-path').setAttribute('d',closed?'M115 80h45':'M115 80l40-23');$('#switch-button').textContent=closed?'Open switch':'Close switch';$('#switch-button').setAttribute('aria-pressed',String(closed));$('#circuit-state').textContent=closed?'Circuit closed':'Circuit open · I = 0';}
function renderObservations(){if(!$('#observations'))return;$('#observations').innerHTML=observations.length?`<div class="table-scroll"><table><caption class="notice">Simulated readings · fixed resistance</caption><thead><tr><th>V (V)</th><th>I (A)</th><th>V/I (Ω)</th></tr></thead><tbody>${observations.map(o=>`<tr><td>${o.v.toFixed(1)}</td><td>${o.i.toFixed(3)}</td><td>${o.i?(o.v/o.i).toFixed(1):'Undefined'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">Your readings will appear here.</p>';const pts=[...observations].sort((a,b)=>a.i-b.i);$('#graph').innerHTML=pts.length?`<svg viewBox="0 0 400 280" role="img" aria-label="Graph of recorded voltage against current. Values are listed in the readings table."><path d="M55 20v210h315" fill="none" stroke="#766781" stroke-width="2"/>${[0,2,4,6].map(v=>`<path d="M55 ${230-v*33}h315" stroke="#ece7f2"/><text x="40" y="${235-v*33}" fill="#746580" font-size="14" text-anchor="end">${v}</text>`).join('')}${[0,.4,.8,1.2].map(i=>`<text x="${55+i*250}" y="250" fill="#746580" font-size="14" text-anchor="middle">${i.toFixed(1)}</text>`).join('')}<text x="14" y="15" fill="#5e4873" font-size="15">V (V)</text><text x="195" y="275" fill="#5e4873" font-size="15" text-anchor="middle">Current I (A)</text>${pts.length>1?`<polyline points="${pts.map(o=>`${55+o.i*250},${230-o.v*33}`).join(' ')}" fill="none" stroke="#9c71c5" stroke-width="2"/>`:''}${pts.map(o=>`<circle cx="${55+o.i*250}" cy="${230-o.v*33}" r="5" fill="#a9578d"/>`).join('')}</svg>`:'';}
function plan(){return designedPlan();}

function resources(){return `<h1>Sources</h1><section class="panel"><h2>Official starting points</h2><p>These are official syllabuses and resource directories, not a promise of free copies of every commercial textbook. Check your school’s prescribed books and permitted editions.</p><div class="actions"><a class="secondary" href="#library">Open Learn</a></div><div class="lesson-list"><a class="lesson-row" href="https://ncdc.go.ug/directorates/" target="_blank" rel="noopener"><span class="subject-icon" style="--ink:#7754b0;--wash:#eee6fb">▤</span><div><h3>NCDC curriculum & subject directory</h3><p>Check the lower-secondary subject menu and curriculum information.</p></div></a><a class="lesson-row" href="https://ncdc.go.ug/books/" target="_blank" rel="noopener"><span class="subject-icon" style="--ink:#a65080;--wash:#fbe6f1">▥</span><div><h3>NCDC resource library</h3><p>Find syllabuses and learning materials. Check programme and level.</p></div></a><a class="lesson-row" href="https://uneb.ac.ug/2024/03/26/nlsc_sample_papers/" target="_blank" rel="noopener"><span class="subject-icon" style="--ink:#5d65a1;--wash:#e9eafd">✓</span><div><h3>UNEB new-curriculum sample papers</h3><p>Official 2024 sample materials illustrating assessment. These are not predictions of future papers.</p></div></a></div><p class="notice">External resources need internet and may be large downloads. Check your school programme and exam registration when choosing subjects.</p></section>`;}
function about(){return `<div class="reader"><h1>About Achievers Guardian</h1><p>Student-led S1–S4 revision, practicals and private study. See <a href="#privacy">service availability and privacy</a>.</p><section class="panel"><h2>Learning through situations</h2><p>Activities begin with a context, support information and a meaningful task. Learners write connected explanations, recommendations or reports and compare their reasoning with one possible model. Calculations, tables and diagrams support the written response where appropriate. These original activities draw on lower-secondary assessment principles; they are not official examination items.</p><p><a href="https://www.ncdc.go.ug/wp-content/uploads/2024/02/NCDC-Biology-Sample-Assessment-Items-S1-S2-2022.pdf" target="_blank" rel="noopener">Read the NCDC sample assessment-design guidance</a></p><h2>How we handle content</h2><p>Our team selects authorised sources and prepares lessons for internal review before publication. Existing revision guides and scenarios carry their own review status. Published lessons need no teacher-issued access code. Calculations and answer keys have been checked during development, but no independent subject teacher has approved these lessons. The Physics lesson uses an AEP reference as supplementary support; exact mainstream mapping remains pending.</p><p>NCDC defines the curriculum. UNEB publishes assessment information and sample materials. This product is independent and is not endorsed by either organisation.</p><a class="secondary" href="#resources">See official sources</a></section><section class="panel"><h2>The project team</h2><p>The agency now also has guides for curriculum auditing, Mathematics and Science tutoring, Humanities and Languages, practical engineering, AI/platform engineering, study-room facilitation and subscription/business review. These are project responsibilities; independent subject-teacher approval is still pending.</p><p><strong>Student founder / product lead:</strong> sets priorities, shapes the design and approves releases.</p><p><strong>Student Needs Researcher:</strong> tests the problem with learners before expanding formats or pricing.</p><p><strong>Revision Content Writer:</strong> writes clear notes, worked examples and original questions.</p><p><strong>Subject Content Reviewer:</strong> checks explanations, diagrams, calculations and curriculum fit. The internal team reviews and approves lessons. Subject specialists may contribute independent checks.</p><p><strong>Digital Learning Designer:</strong> organises topics and checks small-screen readability and navigation.</p><p class="notice">The current draft was developed with AI assistance under the founder’s direction. These are workflow roles, not a claim that separate human experts have reviewed it.</p></section></div>`;}
function settings(){return `<div class="reader"><h1>Settings</h1>${lookSettings()}${soundSettings()}
 <section class="panel"><h2>Offline access</h2><p id="offline-settings"></p>
 <p>The first load needs internet. Private browsing or clearing storage can remove offline files. Rooms, membership checks and external links require a connection. Speech may use data.</p>
 <a href="#install">Install app</a></section>
 <section class="panel"><h2>Local data</h2><p>Anyone using this browser can see saved work. No cloud backup.</p>
 <div class="actions"><a class="secondary" href="#library/saved">Saved lessons</a>
 <button class="secondary" id="export-data">Export progress and earlier notes</button>
 <button class="secondary danger" id="reset-data">Clear local progress</button></div><div id="reset-confirm"></div></section></div>`;}
function exportProgress(){
 const data=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
 const a=document.createElement('a');
 a.href=URL.createObjectURL(data);a.download='guardian-progress.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function missing(){return '<h1>Let’s find your page.</h1><p>That lesson is not available.</p><a class="primary" href="#library">Open Learn</a>';}
let offlineReady=false;
async function updateOffline(){if('serviceWorker' in navigator){try{const reg=await navigator.serviceWorker.getRegistration();offlineReady=!!reg?.active&&(await caches.has('archievers-guardian-v28'));}catch{offlineReady=false;}}const msg=offlineReady?'Free topics are available offline.':'Offline files are pending. Stay connected for the first load, then refresh. You can also download individual notes.';for(const id of ['#offline-home','#offline-settings'])if($(id))$(id).textContent=msg;$('#connection').textContent=!navigator.onLine?'You’re offline':'';}
function render(){
 const [rawRoute,param='']=location.hash.slice(1).split('?')[0].split('/');
 const route=rawRoute==='notebook'?'library':rawRoute==='voice'?'ask':rawRoute||'home';
 searchTerm=libraryQueryFromHash();
 unmountWelcome();stopPremium();stopMeetingPolling();stopGuardianRequest();stopFocusDisplay();
 window.speechSynthesis?.cancel();
 nav(primarySection(route));
 const views={
   home,focus:focusRoom,library:()=>library(rawRoute==='notebook'?'saved':param),
   lesson:()=>renderLesson(param)+(lesson(param)?learningSupport(lesson(param)):''),
   topic:()=>curriculumNote(param),learn:()=>publishedLesson(param),ask,lab,
   plan:personalStudy,meetings:meetingsPage,account:accountPage,
   membership:membershipPage,install:installPage,
   privacy:privacyPage,resources,about,settings
 };
 rememberLearning(route,param);
 const view=Object.hasOwn(views,route)?views[route]:missing;
 $('#main').innerHTML=hubTabs(route,param)+view();
 document.title=(learningItem(route,param)?.title||links.find(l=>l[0]===primarySection(route))?.[1]||'Account & information')+' · Achievers Guardian';
 if(route==='home')mountWelcome();
 if(route==='lab')enterPremium('lab');

 if(route==='meetings')mountMeetings();
 mountFocus();
 if(route==='library')updateLearningTabs();
 if(route==='account')mountAccount();
 if(route==='membership')mountMembership();
 if(['ask','topic','lesson','learn'].includes(route))mountGuardianChat();
 if(route==='ask'){
   if(typeof pendingVoiceQuestion!=='undefined'&&pendingVoiceQuestion){$('#question').value=pendingVoiceQuestion;pendingVoiceQuestion='';}
   if(window.guardianQueuedQuestion){$('#question').value=window.guardianQueuedQuestion;window.guardianQueuedQuestion='';}
 }
 mountInlineVoice();
 applyStudentTheme(currentLook);updateOffline();
 if(route==='library'&&(param||searchTerm)) document.querySelector('.academic-picker')?.scrollIntoView?.({block:'start'});
 else window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
document.addEventListener('input',e=>{if(e.target.id==='library-search'){searchTerm=e.target.value;updateLibrarySearch();}if(e.target.id==='voltage')updateLab();});
document.addEventListener('change',e=>{if(e.target.id==='resistance'){observations=[];updateLab();renderObservations();toast('New resistor selected. Previous readings cleared for a fair comparison.');}if(e.target.hasAttribute('data-plan-index')){
 const task=state.plan[Number(e.target.dataset.planIndex)];
 if(task){task.done=e.target.checked;saveTasks();}
}});
document.addEventListener('submit',e=>{e.preventDefault();const form=e.target,fd=new FormData(form);if(form.id==='home-search'){searchTerm=String(fd.get('search')).trim();location.hash='library'+(searchTerm?'?q='+encodeURIComponent(searchTerm):'');}if(form.id==='ask-form'){const q=String(fd.get('question')).trim();if(!q){toast('Type a topic or question first.');return;}respond(q,String(fd.get('mode')));}});
document.addEventListener('click',e=>{if(e.target.closest('.skip')){e.preventDefault();document.querySelector('#main').focus();return;}const b=e.target.closest('button');if(!b)return;if(b.dataset.route){location.hash=b.dataset.route;return;}if(b.hasAttribute('data-filter')){searchTerm='';const next='library'+(b.dataset.filter?'/'+b.dataset.filter:'');if(location.hash.slice(1)===next)render();else location.hash=next;}if(b.dataset.save){const id=b.dataset.save;state.saved=state.saved.includes(id)?state.saved.filter(x=>x!==id):[...state.saved,id];persist();b.textContent=state.saved.includes(id)?'♥ Saved':'♡ Save';toast(state.saved.includes(id)?'Lesson saved on this browser.':'Lesson removed from saved notes.');}if(b.dataset.read){const id=b.dataset.read;if(!state.read.includes(id))state.read.push(id);persist();b.textContent='✓ Marked as read';toast('One more topic explored. Keep going at your pace.');}if(b.dataset.download){downloadScenario(b.dataset.download);}if(b.dataset.question){$('#question').value=b.dataset.question;$('#question').focus();}if(b.id==='switch-button'){closed=!closed;updateLab();}if(b.id==='record'){if(!closed){toast('Close the switch before recording a reading.');return;}const o=labValues();if(observations.some(x=>x.v===o.v&&x.r===o.r)){toast('Try another voltage; this reading is already recorded.');return;}if(observations.length>=13){toast('All available voltage readings are recorded.');return;}observations.push(o);renderObservations();toast('Reading recorded. Try another voltage.');}if(b.id==='clear-readings'){observations=[];renderObservations();}if(b.id==='export-data')exportProgress();if(b.id==='reset-data'){$('#reset-confirm').innerHTML='<p>Clear recent topics, saved lessons, reading progress, written drafts, practical reports, study notes, focus history and tasks on this browser?</p><div class="actions"><button class="primary" id="confirm-reset">Yes, clear my progress</button><button class="secondary" id="cancel-reset">Keep my progress</button></div>';}if(b.id==='cancel-reset')$('#reset-confirm').innerHTML='';if(b.id==='confirm-reset'){if(typeof clearLabMemory==='function')clearLabMemory();if(typeof voiceDraft!=='undefined')voiceDraft='';if(typeof pendingVoiceQuestion!=='undefined')pendingVoiceQuestion='';guardianHistory=[];lastGuardianAnswer='';try{localStorage.removeItem('guardian-lab-reports');}catch{}resetStudySession();state=fresh();persist();render();toast('Local progress cleared for this browser.');}});
window.addEventListener('online',updateOffline);window.addEventListener('offline',updateOffline);
if('serviceWorker' in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js').then(async reg=>{await navigator.serviceWorker.ready;updateOffline();reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='activated')updateOffline();});});}).catch(()=>updateOffline());navigator.serviceWorker.addEventListener('controllerchange',updateOffline);}
if(!location.hash&&location.pathname?.startsWith('/topics/'))location.hash='topic/'+location.pathname.slice(8);
render();




