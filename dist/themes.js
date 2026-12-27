const LOOK_KEY='archievers-guardian-look';
let currentLook=document.documentElement.dataset.theme==='dark'?'dark':'light';
function applyStudentTheme(value,save=false){
 currentLook=['dark','boy'].includes(value)?'dark':'light';
 document.documentElement.dataset.theme=currentLook;
 const dark=currentLook==='dark', label=dark?'Dark Mode':'Light Mode';
 document.querySelectorAll('[data-current-style]').forEach(el=>el.textContent=label);
 document.querySelectorAll('[data-look-choice]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lookChoice===currentLook)));
 document.querySelector('#look-toggle')?.setAttribute('aria-label',dark?'Switch to Light Mode':'Switch to Dark Mode');
 const color=document.querySelector('meta[name="theme-color"]');
 if(color)color.content=dark?'#14121e':'#ffffff';
 if(save)try{localStorage.setItem(LOOK_KEY,currentLook)}catch{toast('Appearance changed for this visit only.')}
}
function lookSettings(){return `<section class="panel"><h2>Appearance</h2><div class="actions">${['light','dark'].map(m=>`<button class="secondary" data-look-choice="${m}" aria-pressed="${m===currentLook}">${glyph(m==='light'?'sun':'moon')}${m==='light'?'Light Mode':'Dark Mode'}</button>`).join('')}</div></section>`}
function pageHero(key){
 const [name,text]={library:['Learn','Choose a subject or search the S1–S4 curriculum.'],lab:['Practical Lab','Explore the apparatus, test a prediction and record your evidence.'],ask:['Ask Guardian','Work through a question using the guides and calculators.'],plan:['Study Space','Set a goal and make time for revision.']}[key];
 return `<header class="page-hero page-hero-${key}"><h1>${name}</h1><p>${text}</p></header>`
}
function glyph(key){
 const paths={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 library:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15',
 lab:'M8 3h8M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15q2-2 5 0t5 0',
 plan:'M15 21v-2a6 5 0 0 0-12 0v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M16 4a3.5 3.5 0 0 1 0 7m1 4q5 1 5 6',
 user:'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM4 21a8 6 0 0 1 16 0',
 arrow:'M4 12h16m-7-7 7 7-7 7',sun:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 moon:'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z',
 cap:'M2 9 12 4l10 5-10 5ZM6 11v6q6 5 12 0v-6m4-2v7',
 math:'M3 7h8M7 3v8M15 7h7M4 15l6 6m0-6-6 6m11-5h7m-7 4h7',
 biology:'M3 21 16 8M6 18C-1 5 14 6 21 3q0 19-15 15',
 physics:'M14 2 4 14h7l-1 8 10-13h-7Z',geography:'M12 2a10 10 0 1 0 .01 0M2 12h20M12 2q-9 10 0 20 9-10 0-20'
 };
 return `<svg class="glyph" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]||paths.library}"/></svg>`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(b?.id==='look-toggle')applyStudentTheme(currentLook==='light'?'dark':'light',true);
 else if(b?.dataset.lookChoice)applyStudentTheme(b.dataset.lookChoice,true);
});
applyStudentTheme(currentLook);
