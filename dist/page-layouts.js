'use strict';

// Keep the starter catalogue and guidance callable for legacy views.
// The main Learn routes also expose the wider curriculum.
function designedLibrary(param) {
  activeFilter = param === 'saved' || SUBJECTS.some(s => s.id === param) ? param : '';
  return `${pageHero('library')}<section class="panel">
    <div class="tag-list" aria-label="Choose a subject">${SUBJECTS.map(s =>
      `<button type="button" class="chip" data-filter="${s.id}" aria-pressed="${activeFilter === s.id}">${icon(s)} ${esc(s.name)}</button>`
    ).join('')}</div>
    <div class="field"><label for="library-search">Search starter activities</label>
    <input id="library-search" value="${esc(searchTerm)}" placeholder="Topic, subject or keyword"></div>
    <div class="actions"><button class="chip" data-filter="" aria-pressed="${!activeFilter}">All</button>
    <button class="chip" data-filter="saved" aria-pressed="${activeFilter === 'saved'}">Saved (${state.saved.length})</button>
    <a href="#resources">Source materials</a></div></section>
    <div id="lesson-results" class="lesson-list">${filteredRows()}</div>`;
}

function designedGuidance() {
  return `${pageHero('ask')}<section class="panel">
    <form id="ask-form">
      <div class="field"><label for="question">Your question or topic</label>
      <textarea id="question" name="question" maxlength="1500" rows="5" required></textarea></div>
      <div class="field"><label for="help-mode">Choose your next step</label>
      <select id="help-mode" name="mode"><option value="simple">Guide my reasoning</option>
      <option value="example">Compare with a model response</option>
      <option value="practice">Apply it to a new situation</option></select></div>
      <button class="primary" type="submit">Ask Guardian</button>
    </form>
    <p class="notice">Try an included activity</p><div class="tag-list">
    <button class="chip" data-question="Our potato strips changed mass in water and salt solution. Help me explain osmosis.">Potato strips</button>
    <button class="chip" data-question="Our club has readings of voltage and current for a resistor. Help me write a practical report.">Practical report</button>
    <button class="chip" data-question="We need to budget for books. Help me use a linear equation to justify a purchase.">Linear equations</button></div>
    </section><section id="ask-result" aria-live="polite"></section>`;
}

function taskCounts(){
  const total=state.plan.length,done=state.plan.filter(t=>t.done).length;
  return {total,done,remaining:total-done,percent:total?100*done/total:0};
}
function taskRow(task,index){
  const item=task.lesson&&(lesson(task.lesson)||academicTopic(task.lesson));
  const title=item?.title||task.title||task.instructions||task.lesson||'Task';
  const path=item&&(lesson(item.id)?'lesson':'topic');
  return `<li class="task-row">
    <input type="checkbox" aria-label="Complete ${esc(title)}" data-plan-index="${index}" ${task.done?'checked':''}>
    <div>${item?`<a href="#${path}/${esc(item.id)}">${esc(title)}</a>`:esc(title)}
    ${task.instructions&&task.instructions!==title?`<small>${esc(task.instructions)}</small>`:''}</div>
    <button class="small-button" data-delete-task="${index}" aria-label="Delete ${esc(title)}">Delete</button></li>`;
}
function designedPlan(){
  const c=taskCounts(),topic=typeof selectedStudyTopic==='function'&&selectedStudyTopic();
  return `<div class="section-head"><h2>My Tasks</h2>
    <span data-task-count>${c.done} / ${c.total} done · ${c.remaining} left</span></div>
    <progress max="100" value="${c.percent}" aria-label="Completed tasks"></progress>
    ${topic?`<button class="secondary" id="add-study-topic">Add ${esc(topic.title)}</button>`:''}
    <form id="new-task" class="actions"><input aria-label="Task" id="task-title" name="title" required maxlength="180" placeholder="What will you study?"><button class="primary">Add task</button></form>
    <ul class="task-list">${state.plan.map(taskRow).join('')}</ul>
    <small role="status">${typeof storageOK!=='undefined'&&!storageOK?'Storage unavailable. Changes last for this visit.':'Tasks stay in this browser.'}</small>`;
}
