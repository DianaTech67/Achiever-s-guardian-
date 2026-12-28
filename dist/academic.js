let academicYear='',academicLimit=30,guardianHistory=[],guardianRequest=null,lastGuardianAnswer='';
function curriculumData(){return [...(typeof SCIENCE_CURRICULUM!=='undefined'?SCIENCE_CURRICULUM:[]),...(typeof HUMANITIES_CURRICULUM!=='undefined'?HUMANITIES_CURRICULUM:[]),...(typeof ADDITIONAL_CURRICULUM!=='undefined'?ADDITIONAL_CURRICULUM:[])];}
function academicTopic(id){return curriculumData().find(t=>t.id===id);}
function queryValue(key){const raw=location.hash.split('?')[1]||'';try{return decodeURIComponent((raw.split('&').find(x=>x.startsWith(key+'='))||'').slice(key.length+1).replace(/\+/g,' '));}catch{return '';}}
// School profiles select the ordinary catalogue. Full lookup stays available for saved work,
// old links and future schools. The school list does not establish class combinations.
const curriculumProfiles={
  mengo:{
    name:'Mengo Senior School',
    source:'https://www.mengoss.sc.ug/?q=OL',
    subjects:[
      'english','math','physics','chemistry','biology','geography','history',
      'physical-education','christian-religious-education-cre','kiswahili',
      'entrepreneurship','performing-arts','german','luganda','literature-in-english',
      'nutrition-and-food-technology','technology-and-design','ict','art-and-design',
      'agriculture','chinese'
    ]
  }
};
const activeProfile=curriculumProfiles.mengo;
const academicNames={
  history:'History and Political Education',
  entrepreneurship:'Entrepreneurship Education',
  ict:'Information and Communication Technology (ICT)'
};
const subjectAliases={
  math:['maths'],history:['history','histroy and political education'],
  'christian-religious-education-cre':['cre','christian religious education'],
  entrepreneurship:['entreprenuership education'],
  ict:['information and communication technology','information and communications technology'],
  'physical-education':['pe'], 'literature-in-english':['english literature']
};
function subjectKey(value){
  return value.trim().toLowerCase().replace(/&/g,' and ').replace(/[.()]/g,'').replace(/[-_ ]+/g,' ').trim();
}
const allAcademicSubjects=catalogSubjects().map(s=>({
  ...s,name:academicNames[s.id]||s.name,
  keys:[s.name,s.id,academicNames[s.id],...(subjectAliases[s.id]||[])].filter(Boolean).map(subjectKey)
}));
function profileIncludes(subjectId,profile=activeProfile){return profile.subjects.includes(subjectId);}
function profileSubjects(profile=activeProfile){return allAcademicSubjects.filter(s=>profileIncludes(s.id,profile));}
function profileTopics(profile=activeProfile){return curriculumData().filter(t=>profileIncludes(t.subject,profile));}
function profileSubject(id){
  if(!id)return;
  const key=subjectKey(id);
  return allAcademicSubjects.find(s=>s.keys.includes(key));
}
function academicMatches(){
  const term=searchTerm.trim().toLowerCase();
  const exactSubject=profileSubject(term);
  const subjects=new Map(allAcademicSubjects.map(s=>[s.id,s.name]));
  const collection=activeFilter==='saved'||(activeFilter&&!profileIncludes(activeFilter))?curriculumData():profileTopics();
  return collection.filter(t=>{
    if(activeFilter==='saved'&&!state.saved.includes(t.id))return false;
    if(activeFilter&&activeFilter!=='saved'&&t.subject!==activeFilter)return false;
    if(academicYear&&String(t.year)!==academicYear)return false;
    if(exactSubject)return t.subject===exactSubject.id;
    return !term||[t.title,publishedFor(t.id)?.title,subjects.get(t.subject),...(t.aliases||[]),...(t.keyIdeas||[])]
      .join(' ').toLowerCase().includes(term);
  });
}

function publishedFor(topicId){
  return typeof PUBLISHED_LESSONS !== 'undefined' && PUBLISHED_LESSONS.find(l=>l.topicId===topicId);
}
function publicationLink(t){
  return publishedFor(t.id)?`<a class="secondary" href="#learn/${t.id}">Published interactive lesson · ${esc(publishedFor(t.id).title)}</a>`:'';
}
function coverageLabel(t){
  return t.coverage==='notes'?'Worked guide':t.coverage==='overview'?'Concise overview':'Syllabus index';
}

function academicRows(items){
  return items.map(t=>`
    <article class="topic-card" data-coverage="${t.coverage}">
      <a class="lesson-row" href="#topic/${t.id}">
        <div class="topic-meta">
          ${icon(profileSubject(t.subject)||{icon:'▤',ink:'#7754b0',wash:'#eee6fb'})}
          <span>${esc(profileSubject(t.subject)?.name||t.subject)} · S${t.year}${t.term?' · Term '+t.term:''}</span>
        </div>
        <h3>${esc(t.title)}</h3>
        ${t.optional||t.framework||t.provisional?`<p class="notice">${[t.optional&&'Optional branch',t.framework&&'Shared language framework',t.provisional&&'Heading needs review'].filter(Boolean).join(' · ')}</p>`:''}
        <div class="topic-types"><span>${coverageLabel(t)}</span>
          ${state.saved.includes(t.id)?'<b>Saved</b>':''}${state.read.includes(t.id)?'<b>✓ Read</b>':''}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
        </div>
      </a>${publicationLink(t)}
    </article>`).join('');
}

function subjectShortcuts(){
  const subjects=profileSubjects(),data=profileTopics();
  const shortcut=s=>`<a href="#library/${s.id}" class="learn-subject" data-subject="${s.id}">
    ${icon(s)}<strong>${esc(s.name)}</strong>
    <small>${data.filter(t=>t.subject===s.id).length} entries</small></a>`;
  return `<section class="subject-browser" aria-label="Subject shortcuts">
    ${subjects.slice(0,4).map(shortcut).join('')}
    <button type="button" id="learn-more-subjects" aria-controls="learn-all-subjects" aria-expanded="false">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
      <span>More subjects</span>
    </button>
    <div id="learn-all-subjects" hidden>${subjects.slice(4).map(shortcut).join('')}</div>
  </section>`;
}

function academicResults(){
  const list=academicMatches();
  // Earlier scenarios have no certified year placement. Never imply a match to a selected class.
  const exactSubject=profileSubject(searchTerm);
  const legacy=academicYear?[]:availableTopics().filter(l=>
    (!exactSubject||exactSubject.id===l.subject)&&
    (profileIncludes(l.subject)||activeFilter==='saved'||activeFilter===l.subject));
  const empty=activeFilter==='saved'&&!state.saved.length
    ?'<section class="panel"><h3>No saved topics yet</h3><p>Select Save on a topic to keep it here.</p><a href="#library">Browse topics</a></section>'
    :`<section class="panel"><h3>No matching topics</h3>
      <p>Try another subject, class or search term. Earlier scenario activities appear under Senior 1–4 only.</p>
      <div class="actions"><a class="secondary" href="#library">Clear all filters</a>
      <button class="secondary" data-ask-topic="${esc(searchTerm||profileSubject(activeFilter)?.name||'')}">Ask Guardian</button></div></section>`;
  const completed=list.filter(t=>state.read.includes(t.id)).length;
  return `${!activeFilter&&!academicYear&&!searchTerm?subjectShortcuts():''}
    <div class="catalogue-caption">
      <h2>${esc(profileSubject(activeFilter)?.name||(activeFilter==='saved'?'Saved topics':'Topics'))}</h2>
      <p role="status" class="notice">${list.length} curriculum ${list.length===1?'entry':'entries'}${academicYear?' in Senior '+academicYear:''}${searchTerm?' matching “'+esc(searchTerm)+'”':''}${completed?' · '+completed+' marked as read':''}</p>
    </div>
    ${legacy.length?`<details class="practice-strip" ${!list.length||activeFilter==='saved'?'open':''}><summary>Scenario practice (${legacy.length})</summary>
      <p class="notice">Class placement pending review.</p><div class="lesson-list">${lessonRows(legacy)}</div></details>`:''}
    ${list.length?`<div class="topic-grid">${academicRows(list.slice(0,academicLimit))}</div>`: ''}
    ${!list.length&&!legacy.length?empty:''}
    ${list.length>academicLimit?'<button class="secondary" id="academic-more">Show more topics</button>':''}`;
}
function curriculumLibrary(param){
  const selected=profileSubject(param);
  if(param&&param!=='saved'&&!selected)return missing();
  activeFilter=selected?.id||param||'';
  academicYear=/^[1-4]$/.test(queryValue('year'))?queryValue('year'):'';
  academicLimit=30;
  const data=profileTopics();
  return `${pageHero('library')}<section class="panel academic-picker" aria-label="Find topics">
    <div class="field"><label for="academic-search">Search topics</label>
      <div class="learn-search">
        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input id="academic-search" value="${esc(searchTerm)}" placeholder="Try equations, circulation, urbanisation…">
        <button id="academic-clear">Clear</button>
      </div>
    </div>
    <div class="field"><label for="academic-year">Class</label>
      <select id="academic-year"><option value="">Senior 1–4</option>${[1,2,3,4].map(y=>`<option value="${y}" ${academicYear===String(y)?'selected':''}>Senior ${y}</option>`).join('')}</select></div>
    <div class="field"><label for="academic-subject">Subject</label>
      <select id="academic-subject"><option value="">All subjects</option>
        <option value="saved" ${activeFilter==='saved'?'selected':''}>Saved topics</option>
        ${selected&&!profileIncludes(selected.id)?`<option selected data-archived value="${selected.id}">${esc(selected.name)} · Archive</option>`:''}
        ${profileSubjects().map(x=>`<option value="${x.id}" ${activeFilter===x.id?'selected':''}>${esc(x.name)} · ${data.filter(t=>t.subject===x.id).length} entries</option>`).join('')}</select></div>
  </section>
  <div id="academic-results">${academicResults()}</div>
  <p class="notice catalogue-help"><a href="${activeProfile.source}" target="_blank" rel="noopener">${esc(activeProfile.name)} · O-Level subjects</a>. Class filters follow NCDC topics. Confirm subject combinations with your school.</p>`;
}

// Link only identified curriculum relationships. Access is still checked when opening the lab.
const topicInvestigations={
  'science-physics-s1t1-measurements-in-physics':['density'],
  'science-physics-s1t3-expansion-of-solids-liquids-and-gases':['thermal-expansion'],
  'science-physics-s1t3-nature-of-light-reflection-of-light-at-plane-surfaces':['reflection'],
  'science-physics-s2t1-turning-effect-of-forces-centre-of-gravity-and-stability':['turning-effect'],
  'science-physics-s2t2-mechanical-properties-of-materials-and-hooke-s-law':['spring-extension'],
  'science-physics-s3t1-refraction-dispersion-and-colour':['refraction'],
  'science-physics-s4t1-voltage-resistance-and-ohm-s-law':['ohms-law'],
  'science-math-s3t3-probability':['probability'],
  'science-biology-s1t1-cells':['microscopy'],
  'science-biology-s2t3-transport-in-plants':['diffusion','osmosis','transpiration'],
  'science-chemistry-s1t1-experimental-chemistry':['filtration','chromatography','crystallization'],
  ohms:['ohms-law'],osmosis:['diffusion','osmosis'],separation:['filtration','chromatography','crystallization'],mapscale:['map-scale']
};
function verifiedLabId(t){return topicInvestigations[t?.id]?.[0]||"";}
function learningSupport(t){
  const investigations=topicInvestigations[t.id]||[];
  return `<div class="learning-support"><div class="actions further-learning">
    ${investigations.map(id=>`<a class="secondary" href="#lab?activity=${id}">Practical Lab · ${id==='ohms-law'?'Ohm’s law':esc(id.replaceAll('-',' '))}</a>`).join('')}
    <a class="secondary" href="#plan?topic=${t.id}">Study Space</a><a class="secondary" href="#meetings?topic=${t.id}">Study rooms</a>
  </div>${guardianForm(t)}</div>`;
}

// Original short checks use the relationships stated in each linked curriculum note.
const topicPractice={
  'science-math-s3t3-simultaneous-equations':[
    'For x + y = 11 and x − y = 3, what is x?',7,'Add the equations to eliminate y.','2x = 14 gives x = 7. Then y = 4. Check that 7 + 4 = 11 and 7 − 4 = 3.'],
  'science-math-s3t3-probability':[
    'A bag contains three blue and nine red counters. If each counter is equally likely, what is the probability of drawing blue as a decimal?',0.25,'Count every counter when finding the total.','Three of twelve counters are blue, so 3 ÷ 12 = 0.25.'],
  'science-physics-s1t1-measurements-in-physics':[
    'A 60 g solid raises water from 30 cm³ to 50 cm³ when fully immersed without bubbles. Find its density in g/cm³.',3,'Use the change in volume.','The solid displaces 50 − 30 = 20 cm³. Its density is 60 ÷ 20 = 3 g/cm³.'],
  'science-physics-s1t3-nature-of-light-reflection-of-light-at-plane-surfaces':[
    'A ray strikes a plane mirror at 30° to its surface. What is the angle of reflection in degrees from the normal?',60,'The normal is perpendicular to the mirror.','The incidence angle is 90° − 30° = 60°. Reflection gives the same angle from the normal.'],
  'science-physics-s2t1-turning-effect-of-forces-centre-of-gravity-and-stability':[
    'The perpendicular distance from a pivot to the line of action of a 12 N force is 0.5 m. What is the magnitude of its moment in N m?',6,'Multiply force by perpendicular distance.','12 N × 0.5 m = 6 N m.'],
  'science-physics-s2t2-mechanical-properties-of-materials-and-hooke-s-law':[
    'A spring with stiffness 20 N/m extends 0.15 m within its proportional range. What force in newtons causes this?',3,'Multiply stiffness by extension in metres.','F = kx = 20 N/m × 0.15 m = 3 N.'],
  'science-physics-s4t1-voltage-resistance-and-ohm-s-law':[
    'A 12 Ω resistor has 6 V across it. Find the current in amperes.',0.5,'Rearrange V = IR to make current the subject.','I = V/R = 6 V ÷ 12 Ω = 0.5 A.']
};
function academicPractice(t){
  const practice=topicPractice[t.id];
  if(!practice)return '';
  return `<form class="panel" id="topic-practice" data-topic="${t.id}">
    <h2>Check your understanding</h2>
    <div class="field"><label for="topic-value">${esc(practice[0])}</label>
      <input id="topic-value" type="number" inputmode="decimal" step="any" required placeholder="Number only"></div>
    <button class="primary" type="submit">Check answer</button><p id="topic-feedback" role="status"></p>
    <details><summary>See the working</summary><p>${esc(practice[3])}</p></details>
  </form>`;
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='topic-practice')return;
  e.preventDefault();
  const [,answer,hint,working]=topicPractice[e.target.dataset.topic];
  const v=document.querySelector('#topic-value').valueAsNumber;
  document.querySelector('#topic-feedback').textContent=v===answer?'Correct. '+working:'Try again. '+hint;
});
function curriculumNote(id){
  const t=academicTopic(id);
  if(!t)return missing();
  const name=esc(profileSubject(t.subject)?.name||t.subject);
  const related=curriculumData().filter(p=>p.subject===t.subject&&p.year===t.year);
  const k=related.indexOf(t),prev=related[k-1],next=related[k+1];
  return `<article class="topic-reader">
    <a class="back" href="#library/${t.subject}?year=${t.year}">← ${name} · Senior ${t.year}</a>
    <header class="learn-title">
      <div class="topic-meta">${icon(profileSubject(t.subject))}<strong>${coverageLabel(t)}</strong> · Teacher review pending</div>
      <h1>${esc(t.title)}</h1>
      <div class="actions">
        <button class="primary" id="ask-current-topic">Ask Guardian</button>
        <button class="secondary" data-save="${t.id}">${state.saved.includes(t.id)?'Saved':'Save'}</button>
        <button class="secondary" data-academic-download="${t.id}">Download</button>${publicationLink(t)}
        ${t.coverage==='index'?'':`<button class="secondary" data-read="${t.id}">${state.read.includes(t.id)?'✓ Marked as read':'Mark as read'}</button>`}
      </div>
    </header>
    <div class="learn-columns">
      <div class="topic-body">
        ${t.keyIdeas?.length?`<section class="panel"><h2>Key ideas</h2><ol class="idea-steps">${t.keyIdeas.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></section>`:
        '<section class="panel"><h2>About this entry</h2><p>This syllabus index has no full note yet. Use the linked source below to locate the topic.</p></section>'}
        ${t.question?`<section class="panel application-section"><p class="overline">Application</p><h2>${esc(t.question)}</h2>
          ${t.prompt?`<p>${esc(t.prompt)}</p>`:''}
          ${t.response?.length?`<details open class="worked-example"><summary>Worked explanation and interpretation</summary>${t.response.map(x=>`<p>${esc(x)}</p>`).join('')}</details>`:''}
          </section>`:''}
        ${academicPractice(t)}
        <section class="panel academic-source"><h2>Source and review</h2>
          <a href="${esc(t.source)}${t.page?'#page='+t.page:''}" target="_blank" rel="noopener">NCDC subject syllabus${t.page?' · PDF page '+t.page:''}</a>
          ${t.framework?'<p class="notice">This topic comes from the common Ugandan-language framework. Language-specific vocabulary, grammar, culture and translation still require qualified review.</p>':''}
          ${t.optional?'<p class="notice">Optional curriculum branch. Check what your school teaches.</p>':''}
          ${t.provisional?'<p class="notice">The source locator is provisional. The exact heading needs verification.</p>':''}
          <p class="notice">${esc(t.review||'Independent subject-teacher approval is pending.')}</p>
          <p class="notice">Syllabus mapping gives no permission to copy textbooks. These original summaries supplement school-approved books and hands-on teaching.</p>
        </section>
      </div>
      ${learningSupport(t)}
    </div>
    <nav class="actions topic-trail" aria-label="Other topics in Senior ${t.year}">
      ${prev?`<a class="secondary" href="#topic/${prev.id}">← Previous topic</a>`:''}
      <a href="#library/${t.subject}?year=${t.year}">See all topics</a>
      ${next?`<a class="primary" href="#topic/${next.id}">Next topic →</a>`:''}
    </nav>
  </article>`;
}
function mathPair(raw){if(/[²³^/()]/.test(raw)||/\d[eE][+-]?\d|\d,\d|[xy]\s*\*?\s*[xy]/i.test(raw)||/[a-wz]\s*[=+*]|[=+*]\s*(?:\d*\s*)[a-wz]\b/i.test(raw))return null;const equations=raw.toLowerCase().replace(/−/g,'-').replace(/×/g,'*').match(/[+\-\d.\sxy*]+=[+\-\d.\sxy*]+/g);if(!equations||equations.length!==2)return null;function side(text){const out=[0,0,0],tokens=text.replace(/\s/g,'').replace(/-/g,'+-').split('+').filter(Boolean);if(!tokens.length)return null;for(const token of tokens){const m=token.match(/^(-?)(\d+(?:\.\d+)?|\.\d+)?\*?([xy])$/);if(m){const n=(m[1]?-1:1)*Number(m[2]||1);out[m[3]==='x'?0:1]+=n;}else if(/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(token))out[2]+=Number(token);else return null;}return out;}const rows=equations.map(e=>{const [l,r]=e.split('=').map(side);return l&&r?[l[0]-r[0],l[1]-r[1],r[2]-l[2]]:null;});if(rows.some(x=>!x||x.some(n=>!Number.isFinite(n))))return null;if(rows.some(r=>Math.abs(r[0])<1e-12&&Math.abs(r[1])<1e-12&&Math.abs(r[2])>=1e-12))return {answer:'These equations are inconsistent: a zero left-hand side cannot equal a non-zero constant, so no pair satisfies both.',mode:'offline-calculation'};const [[a,b,c],[d,e,f]]=rows,D=a*e-b*d,Dx=c*e-b*f,Dy=a*f-c*d;if(![D,Dx,Dy].every(Number.isFinite))return null;const fmt=n=>Number(n.toPrecision(10)).toString();if(Math.abs(D)<1e-12){return {answer:Math.abs(Dx)<1e-12&&Math.abs(Dy)<1e-12?'These equations are dependent: there are infinitely many pairs satisfying both (unless a row itself is inconsistent). Compare the rows before choosing a pair.':'These equations are inconsistent: no pair of x and y satisfies both.',mode:'offline-calculation'};}const x=Dx/D,y=Dy/D;return {answer:`Solving the two equations together gives x = ${fmt(x)} and y = ${fmt(y)}.\n\nWrite the equations as ${fmt(a)}x + ${fmt(b)}y = ${fmt(c)} and ${fmt(d)}x + ${fmt(e)}y = ${fmt(f)}. Eliminate y by multiplying the first equation by ${fmt(e)} and the second by ${fmt(b)}, then subtracting: (${fmt(a*e)} − ${fmt(b*d)})x = ${fmt(c*e)} − ${fmt(b*f)}. Therefore ${fmt(D)}x = ${fmt(Dx)}, so x = ${fmt(x)}.\n\nSubstitution (or eliminating x) gives y = ${fmt(y)}. Check both original equations: ${fmt(a)}(${fmt(x)}) + ${fmt(b)}(${fmt(y)}) = ${fmt(a*x+b*y)}; ${fmt(d)}(${fmt(x)}) + ${fmt(e)}(${fmt(y)}) = ${fmt(d*x+e*y)}. These agree with ${fmt(c)} and ${fmt(f)}.\n\nIf this is a scenario, define what x and y represent and interpret the pair using the correct units and any real-world constraints.`,mode:'offline-calculation'};}
function guardianForm(t){
  const inline=Boolean(t),s=profileSubject(t?.subject),publication=location.hash.startsWith('#learn/')&&t&&publishedFor(t.id);
  const context=t?[t.year?'S'+t.year:'',s?.name,publication?.title||t.title].filter(Boolean).join(' · '):'';
  return `<section class="panel guardian-chat"><h2><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3Q12 11 20 12Q12 13 11 21Q10 13 2 12Q10 11 11 3Z"/><path d="M19 1V7M16 4H22"/></svg> Ask Guardian</h2>
    <p>${inline?esc(context):'Ask about a topic or enter a linear equation.'}</p>
    <form id="ask-form" data-resource="${esc(t?.id||'')}">
      <div class="guardian-choices">
        ${inline?'':`<div class="field"><label for="guardian-subject">Subject</label><select id="guardian-subject"><option value="">Any school subject</option>
          ${profileSubjects().map(s=>`<option value="${s.id}" ${queryValue('subject')===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select></div>
          <div class="field"><label for="guardian-year">Class</label><select id="guardian-year"><option value="">Senior 1–4</option>${[1,2,3,4].map(y=>`<option value="${y}" ${String(y)===queryValue('year')?'selected':''}>Senior ${y}</option>`).join('')}</select></div>`}
        <div class="field"><label for="help-mode">Support</label><select id="help-mode" name="mode"><option value="simple">Explain and work through it</option><option value="example">Worked example</option><option value="practice">Guide my practice</option></select></div>
      </div>
      <div class="field"><label for="question">Your question</label><textarea id="question" name="question" rows="4" maxlength="5000" required placeholder="${inline?'Which step is unclear?':'Try 2x + y = 7; x − y = 2'}"></textarea></div>
      <p id="guardian-service-status" class="notice">Checking live tutor availability…</p>
      <label class="review-check"><input id="ai-consent" type="checkbox"><span>When available, send my question, selected study context and recent live conversation to the AI service. I will leave out personal details.</span></label>
      <div class="actions"><button class="primary" id="guardian-submit" type="submit">Ask Guardian</button><button class="secondary" type="button" id="guardian-clear">New conversation</button></div>
    </form>
    <p class="notice">Without live AI, Guardian can retrieve included material or solve supported equations. Check important answers against the source.</p>
  </section><section id="ask-result" class="guardian-thread" aria-live="polite"></section>`;
}
function advancedGuidance(){
  return `${pageHero('ask')}<div class="ask-layout">
    <div>${guardianForm()}</div>
    <aside class="panel ask-starters">
      <h2>Example questions</h2>
      ${['3x + 5 = 20','2x + y = 7; x − y = 2','How does the human heart work?'].map(q=>`<button type="button" class="secondary" data-question="${esc(q)}">${esc(q)} <span aria-hidden="true">↗</span></button>`).join('')}
      <p class="notice">Edit a question before sending it.</p>
    </aside>
  </div>`;
}
function selectedGuardianContext(){
  const id=document.querySelector('#ask-form')?.dataset?.resource;
  const resource=id?(academicTopic(id)||lesson(id)):null;
  return {
    resource,
    published:resource&&location.hash.startsWith('#learn/')&&publishedFor(resource.id),
    subject:resource?.subject||document.querySelector('#guardian-subject')?.value||'',
    year:String(resource?.year||document.querySelector('#guardian-year')?.value||'')
  };
}
function offlineAcademicAnswer(raw,context={},mode='simple'){
  const pair=mathPair(raw);
  if(pair)return pair;
  const sol=solveLinear(raw);
  if(sol)return {answer:sol.special||sol.steps.join('\n\n'),mode:'offline-calculation'};
  const {resource, published}=context;
  const simpleWords=new Set('please explain about could would should question answer topic help give tell what when which these those there their does using with from that this into have more very some need want human lesson again understand show worked example practice'.split(' '));
  const words=[...new Set(raw.toLowerCase().match(/[a-z]{4,}/g)||[])].filter(w=>!simpleWords.has(w));
  const candidates=resource?[resource]:profileTopics().filter(t=>
    (!context.subject||context.subject===t.subject)&&(!context.year||context.year===String(t.year)));
  const ranked=candidates.map(t=>{
    const title=(t.title+' '+(t.aliases||[]).join(' ')+' '+(t.tags||'')).toLowerCase();
    const hay=[title,...(t.keyIdeas||[]),t.intro,t.notes?.flat().join(' '),published?.title,published?.explanation].join(' ').toLowerCase();
    return {t,n:words.reduce((n,w)=>n+(title.includes(w)?5:hay.includes(w)?1:0),0)};
  }).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
  const t=resource&&!words.length?resource:ranked[0]?.t;
  if(t){
    const ideas=published?[published.explanation,published.summary]:
      t.keyIdeas||[t.intro,...(t.notes||[]).map(note=>note.join(' · '))].filter(Boolean);
    const question=published?.practice?.question||topicPractice[t.id]?.[0]||t.question||t.outcome;
    const example=published?[published.example,published.worked]:t.response||[];
    const base={mode:'included-guide',topic:t.year?t:null};
    const heading=published?.title||t.title;
    if(ideas.length){
      if(mode==='practice'&&question)return {...base,answer:heading+'\n\nTry this question\n'+question};
      if(mode==='example'&&example.length)return {...base,answer:heading+'\n\n'+example.join('\n\n')};
      return {...base,answer:heading+'\n\n'+(mode==='example'?'No worked example is attached. These are the included ideas.\n\n':'')+ideas.join('\n\n')+(example.length?'\n\nWorked application\n'+example.join('\n\n'):'')};
    }
  }
  return {answer:'No included explanation matches this question and selection. Try a more specific topic, consult the linked syllabus or enter an equation such as 3x + 5 = 20. Open-ended help requires live Guardian.',mode:'not-covered',topic:t?.year?t:null};
}

let guardianConversation='';
function stopGuardianRequest(){guardianRequest?.abort();guardianRequest=null;}
function clearGuardian(){
  stopGuardianRequest();
  guardianHistory=[];
  lastGuardianAnswer='';
  document.querySelector('#ask-result').innerHTML='';
}
async function guardianAnswer(raw,mode,localOnly=false){
  stopGuardianRequest();
  const container=document.querySelector('#ask-result');
  if(!container)return;
  const context=selectedGuardianContext(), {resource,published}=context;
  const key=[resource?.id,published?.title,context.subject,context.year].join('|');
  if(key!==guardianConversation){guardianHistory=[];guardianConversation=key;}
  const request=new AbortController();
  guardianRequest=request;
  container.innerHTML='<section class="panel"><p role="status">Working through your question…</p></section>';
  const button=document.querySelector('#guardian-submit');
  if(button)button.disabled=true;
  const consent=!localOnly&&document.querySelector('#ai-consent')?.checked;
  let result;
  try{
    const live=consent&&await getGuardianSession();
    if(request.signal.aborted)return;
    if(live?.aiReady){
      const focus=[profileSubject(context.subject)?.name,context.year&&'S'+context.year,resource?.title,published?.title].filter(Boolean);
      const goal={simple:'Explain',example:'Worked example',practice:'Guide practice'}[mode]||'Explain';
      const question=[...focus,goal].join(' · ')+'\n'+raw;
      if(question.length>5000)throw Error('Shorten the question to leave space for the lesson title.');
      const r=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question,subject:context.subject,mode,history:guardianHistory,topicId:resource?.id||'',aiConsent:true}),signal:request.signal});
      const data=await r.json();
      if(!r.ok){
        if(r.status===401)result={answer:'Sign in to use the live Guardian tutor. Included guides and calculations remain available.',mode:'sign-in'};
        else throw Error(data.error||'The tutor could not answer.');
      }else result=data;
    }else result=offlineAcademicAnswer(raw,context,mode);
    if(request.signal.aborted||document.querySelector('#ask-result')!==container)return;
    lastGuardianAnswer=result.answer;
    // Local questions must never be uploaded later as part of a live conversation.
    if(result.mode==='live-ai'){
      guardianHistory.push({role:'user',content:raw},{role:'assistant',content:result.answer});
      guardianHistory=guardianHistory.slice(-6);
    }
    const label=result.mode==='live-ai'?'LIVE GUARDIAN':result.mode==='offline-calculation'?'CHECKED OFFLINE CALCULATION':result.mode==='included-guide'?'INCLUDED TOPIC GUIDE':'SERVICE STATUS';
    container.innerHTML=`<section class="panel"><p class="overline">${label}</p><h2>${esc(raw)}</h2>
      ${result.answer.split(/\n\n+/).map(p=>`<p class="guardian-answer">${esc(p)}</p>`).join('')}
      ${result.mode==='sign-in'?'<a class="primary" href="/signin-with-chatgpt?returnTo=%2F%23ask" target="_top">Sign in</a>':''}
      ${result.topic&&!resource?`<a class="secondary" href="#topic/${esc(result.topic.id)}">Open topic and source</a>`:''}
      <div class="actions"><button class="small-button" id="read-guardian-answer">Read answer aloud</button><button class="small-button" id="stop-guardian-reading">Stop reading</button></div>
      ${result.mode==='live-ai'?'<p class="notice">AI-generated guidance requires verification.</p>':''}</section>`;
  }catch(error){
    if(error.name!=='AbortError')container.innerHTML=`<section class="panel"><h2>Live Guardian is unavailable</h2><p>${esc(error.message)}</p><button class="secondary" id="guardian-offline" data-question-text="${esc(raw)}">Use an included guide or calculation</button></section>`;
  }finally{if(button&&(request===guardianRequest||!guardianRequest))button.disabled=false;}
}
document.addEventListener('input',e=>{
  if(e.target.id==='academic-search'){searchTerm=e.target.value;academicLimit=30;academicRefresh();}
  if(e.target.id==='topic-value')document.querySelector('#topic-feedback').textContent='';
});
function academicRefresh(){
  if(typeof updateLearningTabs==='function')updateLearningTabs();
  const path=activeFilter?'library/'+activeFilter:'library',params=[];
  if(searchTerm)params.push('q='+encodeURIComponent(searchTerm));
  if(academicYear)params.push('year='+academicYear);
  history.replaceState(null,'','#'+path+(params.length?'?'+params.join('&'):''));
  document.querySelector('#academic-results').innerHTML=academicResults();
  for(const link of document.querySelectorAll?.('.hub-bar a')||[]){
    const href=link.getAttribute('href');
    const current=activeFilter==='saved'?'#library/saved':'#library';
    if(href===current)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
}
document.addEventListener('change',e=>{
  if(e.target.id==='academic-subject'){
    activeFilter=e.target.value;
    e.target.querySelector?.('[data-archived]')?.remove();
    academicLimit=30;academicRefresh();
  }
  if(e.target.id==='academic-year'){academicYear=e.target.value;academicLimit=30;academicRefresh();}
  if(e.target.id==='guardian-subject'||e.target.id==='guardian-year')clearGuardian();
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='learn-more-subjects'){
    const more=document.querySelector('#learn-all-subjects');
    more.hidden=!more.hidden;
    b.setAttribute('aria-expanded',String(!more.hidden));
    b.querySelector('span').textContent=more.hidden?'More subjects':'Fewer subjects';
  }
  if(b.id==='academic-more'){academicLimit+=30;academicRefresh();}
  if(b.id==='academic-clear'){searchTerm='';document.querySelector('#academic-search').value='';academicRefresh();}
  if(b.id==='ask-current-topic'){const target=document.querySelector('#question');target.focus();target.scrollIntoView({block:'center'});}
  if(b.dataset.askTopic!==undefined){
    window.guardianQueuedQuestion=b.dataset.askTopic;
    location.hash='ask?subject='+encodeURIComponent(profileSubject(activeFilter)?.id||'')+'&year='+academicYear;
  }
  if(b.dataset.academicDownload){
    const t=academicTopic(b.dataset.academicDownload);
    downloadText('guardian-'+t.id+'.txt',`${t.title}\nSenior ${t.year} · ${t.coverage}\n\n${(t.keyIdeas||[]).join('\n\n')}\n\n${t.question||''}\n${t.prompt||''}\n${(t.response||[]).join('\n\n')}\n\nSource: ${t.source} (PDF page ${t.page||'see syllabus'})\nTeacher review pending.`);
  }
  if(b.id==='guardian-clear'){
    clearGuardian();
    document.querySelector('#question').value='';
    document.querySelector('#ai-consent').checked=false;
    document.querySelector('#question').focus();
  }
  if(b.id==='guardian-offline')guardianAnswer(b.dataset.questionText,document.querySelector('#help-mode').value,true);
  if(b.id==='read-guardian-answer')readGuardianText(lastGuardianAnswer);
  if(b.id==='stop-guardian-reading')window.speechSynthesis?.cancel();
});
