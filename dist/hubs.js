// Use the original hashes throughout so saved links and room invites continue to work.
function primarySection(route) {
  if (['library', 'topic', 'lesson', 'learn', 'ask'].includes(route)) return 'library';
  if (['plan', 'meetings', 'focus'].includes(route)) return 'plan';
  return route === 'notebook' ? 'library' : route;
}

function hubSymbol(name) {
  const lines = {
    books:'M4 4v16h4V4zM11 4v16h3V4zM17 5l3 14',
    note:'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 8h8m-8 4h8m-8 4h4',
    calendar:'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18M8 3v4m8-4v4m-7 8 2 2 4-4',
    user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-12 13a8 7 0 0 1 16 0',
    group:'M13 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM3 20a6.5 6.5 0 0 1 13 0m0-15a3.5 3.5 0 0 1 0 7m2 2a6 6 0 0 1 3 6',
    privacy:'m12 3 8 3v5q0 6-8 10-8-4-8-10V6zM9 11l2 2 4-4',
    install:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
    settings:'M4 7h10m4 0h2M4 17h3m4 0h9M18 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm-7 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    mode:'M21 12a9 9 0 1 1-9-9 7 7 0 0 0 9 9Z',
  };
  return `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${lines[name]}"/></svg>`;
}

function hubTabs(route, param) {
  if(route==='focus'||route==='plan')return '';
  const section = primarySection(route);
  const topic = section === 'plan' && selectedStudyTopic();
  const studyTopic = topic ? '?topic=' + encodeURIComponent(topic.id) : '';
  let title, items, current;
  if (section === 'library') {
    title = 'Learn';
    items = [
      ['library', 'Browse topics'],
      ['library/saved', 'Saved'],
      ['ask', 'Ask Guardian'],
    ];
    current = route === 'ask' ? 2 : param === 'saved' ? 1 : 0;
  } else if (section === 'plan') {
    title = 'Study Space';
    items = [
      ['plan' + studyTopic, 'Study Space'],
      ['meetings' + studyTopic, 'Study Rooms'],
    ];
    current = route === 'meetings' ? 1 : 0;
  } else return '';
  return `<div class="hub-bar"><nav aria-label="${title}">${items
    .map(
      ([hash, label], i) => hash==='ask' && learningItem(route,param)
        ? '<button type="button" id="hub-ask-here">Ask Guardian</button>'
        : `<a href="#${hash}" ${current === i ? 'aria-current="page"' : ''}>${section === 'plan' ? hubSymbol(i ? 'group' : 'user') : ''}${label}</a>`,
    )
    .join('')}</nav></div>`;
}

function updateLearningTabs() {
  const tabs = document.querySelectorAll('.hub-bar nav a');
  if (tabs.length !== 3) return;
  tabs.forEach((link) => link.removeAttribute('aria-current'));
  tabs[activeFilter === 'saved' ? 1 : 0].setAttribute('aria-current', 'page');
  const context = [];
  if (subject(activeFilter)) context.push('subject=' + encodeURIComponent(activeFilter));
  if (academicYear) context.push('year=' + academicYear);
  tabs[2].href = '#ask' + (context.length ? '?' + context.join('&') : '');
}

function accountPage() {
  const rows = [
    ['settings', 'Settings', 'Sound and shared devices'],
    ['privacy', 'Privacy', 'Your information and service status'],
    ['install', 'Install the app', 'Set up offline revision'],
  ];
  return `<div class="account-page">
    <h1>Account</h1>
    <div class="account-grid">
      <section class="panel account-profile">
        <span class="hub-symbol">${hubSymbol('user')}</span>
        <h2>Account &amp; membership</h2>
        <div id="account-session" role="status">Checking your sign-in…</div>
        <a class="primary" href="#membership">View plans <span aria-hidden="true">→</span></a>
      </section>
      <section class="panel account-device">
        <h2>On this device</h2>
        <button type="button" id="account-appearance">
          ${hubSymbol('mode')}<span><b>Appearance</b><small>Switch between Light Mode and Dark Mode</small></span>
          <span aria-hidden="true">⇄</span>
        </button>
        ${rows.map(([id,name,description]) => `<a href="#${id}">${hubSymbol(id)}
          <span><b>${name}</b><small>${description}</small></span><span aria-hidden="true">→</span>
        </a>`).join('')}
      </section>
    </div>
    <p class="account-tip">${hubSymbol('privacy')}<span>Saved topics, reports and tasks stay in this browser. Clear local data in Settings before sharing.</span></p>
  </div>`;
}
async function mountAccount() {
  const host = $('#account-session'),
    session = await getGuardianSession(true);
  if (!host || !host.isConnected) return;
  if (session.unavailable) {
    host.textContent =
      'Connect to the hosted app to check your account.';
  } else if (!session.signedIn) {
    host.innerHTML = `<p>Sign in to check access on this device.</p><a class="secondary" target="_top" href="${signInLink('account')}">Sign in</a>`;
  } else {
    host.innerHTML = `<p>Signed in · Lab ${session.entitlements?.lab ? 'active' : 'inactive'} · Dictation ${session.entitlements?.dictation ? 'active' : 'inactive'}</p>
      <a class="secondary" target="_top" href="/signout-with-chatgpt">Sign out</a>`;
  }
}

function learningItem(route, id) {
  if (route === 'lesson') return lesson(id);
  if (route === 'topic') return academicTopic(id);
  if (route === 'learn') return PUBLISHED_LESSONS.find((l) => l.topicId === id);
}
function rememberLearning(route, id) {
  if (!learningItem(route, id)) return;
  const entry = route + '/' + id;
  const recent = Array.isArray(state.recent) ? state.recent : [];
  if (recent[0] === entry) return;
  state.recent = [entry, ...recent.filter((x) => x !== entry)].slice(0, 3);
  persist();
}
function homeProgress() {
  const recent = (Array.isArray(state.recent) ? state.recent : [])
    .map((path) => {
      const [route, id] = String(path).split('/');
      const item = learningItem(route, id);
      return item ? { route, id, item } : null;
    })
    .filter(Boolean);
  const next = state.plan.find((p) => !p.done),
    task = next && (academicTopic(next.lesson) || lesson(next.lesson));
  const last = recent[0] && (academicTopic(recent[0].id) || lesson(recent[0].id));
  const lab = last && verifiedLabId(last);
  const counts = taskCounts();
  return `<section class="home-progress" aria-label="Your study progress">
    <div>${hubSymbol('note')}<div><a href="#library/saved">Saved lessons</a>
      <small>${state.saved.length} saved · ${state.read.length} marked as read</small></div></div>
    ${recent.length ? `<div>${hubSymbol('books')}<div><small>Continue learning</small>
      <a href="#${recent[0].route}/${esc(recent[0].id)}">${esc(recent[0].item.title)}</a>
      ${lab ? `<a class="related-lab" href="#lab?activity=${lab}">Related practical →</a>` : ''}
      ${recent.length > 1 ? `<details><summary>Recently opened</summary>${recent.slice(1).map(({route,id,item}) =>
        `<a href="#${route}/${esc(id)}">${esc(item.title)}</a>`).join('')}</details>` : ''}
    </div></div>` : ''}
    <div>${hubSymbol('calendar')}<div>
      ${task ? `<small>Up next${next.minutes?" · "+esc(next.minutes)+" min":""}</small>
        <a href="#${lesson(task.id) ? 'lesson' : 'topic'}/${task.id}">${esc(task.title)}</a>` : ''}
      <a href="#plan" data-task-count>My Tasks · ${counts.done} / ${counts.total} done</a>
      ${next&&!task?`<small>${esc(next.title||next.instructions)}</small>`:''}
    </div></div>
  </section>`;
}

function publishedLesson(id) {
  const t = academicTopic(id),
    l = learningItem('learn', id);
  if (!t || !l) return missing();
  const visual = l.visual,
    practice = l.practice;
  return `<article class="reader published-lesson">
    <a class="back" href="#topic/${id}">Back to ${esc(t.title)}</a>
    <p class="overline">Interactive lesson · S${t.year} · ${esc(subject(t.subject)?.name || t.subject)}</p>
    <h1>${esc(l.title)}</h1><p class="lead">${esc(l.objective)}</p>
    <button class="secondary" data-save="${id}">${state.saved.includes(id) ? 'Saved' : 'Save topic'}</button>
    <section class="panel"><h2>Before you begin</h2><p>${esc(l.prerequisite)}</p>
    <h2>Key idea</h2><p>${esc(l.explanation)}</p><h3>In everyday life</h3><p>${esc(l.example)}</p>
    ${
      visual
        ? `<div class="table-scroll"><table><caption>${esc(visual.caption)}</caption>
    <thead><tr>${visual.columns.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${visual.rows.map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
        : ''
    }
    <div class="published-example"><h3>Worked example</h3><p>${esc(l.worked)}</p></div></section>
    <section class="panel"><h2>Try it yourself</h2><div class="field"><label for="lesson-response">${esc(l.explore)}</label>
    <textarea id="lesson-response" rows="5">${esc(state.drafts['learn/' + id] || '')}</textarea></div>
    <button class="secondary" data-lesson-draft="${id}">Save response on this device</button>
    <form id="lesson-practice" data-id="${id}"><fieldset><legend>${esc(practice.question)}</legend>
    ${practice.options.map((o, i) => `<label class="review-check"><input type="radio" name="choice" value="${i}" required>${esc(o)}</label>`).join('')}
    </fieldset><button class="primary">Check answer</button><p id="lesson-feedback" role="status"></p></form></section>
    <section class="panel"><h2>Summary</h2><p>${esc(l.summary)}</p>
    <a class="source-link" href="${esc(l.source.url)}" target="_blank" rel="noopener">${esc(l.source.title)}</a>
    <p class="notice">${esc(l.review)}</p>
    <button class="secondary" data-read="${id}">${state.read.includes(id) ? '✓ Marked as read' : 'Mark as read'}</button></section>
    </article>${learningSupport(t)}`;
}

function selectedStudyTopic() {
  const id = queryValue('topic');
  return academicTopic(id) || lesson(id);
}
function personalStudy(){
  const topic=selectedStudyTopic();
  return `<h1>Study Space</h1>
    <div class="study-start">${focusSetup()}
    <section class="panel"><h2>Study Rooms</h2>
      <p>Silent Study or Discussion with invited friends.</p>
      <a class="primary" href="#meetings${topic?'?topic='+encodeURIComponent(topic.id):''}">Create or join a room</a>
    </section></div>
    <section class="panel" id="study-plan">${plan()}</section>`;
}
function refreshPlan(){
  const focused=document.activeElement?.dataset?.planIndex;
  const draft=$('#task-title')?.value||'';
  $('#study-plan').innerHTML=plan();
  if(draft)$('#task-title').value=draft;
  if(focused!==undefined)document.querySelector(`[data-plan-index="${focused}"]`)?.focus?.({preventScroll:true});
}
function saveTasks(){
  persist();
  refreshPlan();
}
document.addEventListener('submit',(e)=>{
  const form=e.target;
  if(form.id==='new-task'){
    e.preventDefault();
    const title=String(new FormData(form).get('title')||'').trim().slice(0,180);
    if(!title)return toast('Enter a task.');
    state.plan.push({title,done:false});
    $('#task-title').value='';
    saveTasks();
    $('#task-title')?.focus();
  }
  if (form.id === 'lesson-practice') {
    e.preventDefault();
    const { practice } = learningItem('learn', form.dataset.id);
    const correct = String(practice.correct) === new FormData(form).get('choice');
    $('#lesson-feedback').dataset.outcome = correct ? 'correct' : 'retry';
    $('#lesson-feedback').textContent = correct
      ? 'Correct. ' + practice.feedback
      : 'Try again. ' + practice.remedy;
  }
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if(b.dataset.deleteTask!==undefined){
    const index=Number(b.dataset.deleteTask);
    if(Number.isInteger(index)&&state.plan[index]){
      state.plan.splice(index,1);
      saveTasks();
    }
  }
  if (b.id === 'hub-ask-here') {
    $('#question').focus({preventScroll:true});
    $('#question').scrollIntoView({block:'center'});
  }
  if (b.id === 'account-appearance') $('#look-toggle').click();
  if (b.dataset.lessonDraft) {
    state.drafts['learn/' + b.dataset.lessonDraft] = $('#lesson-response').value;
    if (persist()) toast('Response saved on this browser.');
  }
  if (b.id === 'add-study-topic') {
    const t = selectedStudyTopic();
    if (!t) return;
    if (state.plan.some((p) => p.lesson === t.id && !p.done))
      return toast('Already in My Tasks.');
    state.plan.push({lesson:t.id,minutes:state.minutes,done:false});
    saveTasks();
  }
});
