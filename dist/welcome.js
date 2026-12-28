const studentPortrait='assets/guardian-student.webp';
const WELCOME_SLIDES=[
  {
    lines:['Learn.','Experiment.','Achieve.'],
    copy:'Understand difficult concepts, explore science and study with confidence.',
    label:'Start learning',path:'library',
    stats:()=>[[profileSubjects().length,'Subjects'],[labTotals.total,'Practicals']]
  },
  {
    lines:['Explore.','Discover.','Understand.'],
    copy:'Bring scientific concepts to life through interactive virtual experiments.',
    label:'Explore the lab',path:'lab',
    stats:()=>[[labTotals.total,'Practicals'],[labTotals.interactive,'Interactive']]
  },
  {
    lines:['Unlock','Your Learning','Potential.'],
    copy:'One membership. A complete learning experience for students, families and schools.',
    label:'View plans',path:'membership',
    stats:()=>[[membershipPlans.length,'Plans'],[studyTools.length,'Core experiences']]
  }
];
const studyTools=[['library','Learn','Find a topic and ask Guardian'],['lab','Practical Lab','Explore virtual investigations'],['plan','Study Space','Focus or study together']];
const motionPreference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
let welcomePaused=!!motionPreference?.matches;
let unmountWelcome=()=>{};
function welcomeSlideHtml(slide,i){
  const [first,second,third]=slide.lines;
  return `<div class="welcome-slide" role="group" aria-roledescription="slide" aria-label="${i+1} of 3" ${i?'inert aria-hidden="true"':'aria-hidden="false"'}>
    <h1>${first}<br>${second}<br><em>${third}</em></h1>
    <p>${slide.copy}</p>
    <div class="hero-actions">
      <a class="primary" href="#${slide.path}">${slide.label} ${glyph('arrow')}</a>
      ${slide.stats().map(([n,label])=>`<div><b>${n}</b>${label}</div>`).join('')}
    </div>
  </div>`;
}
function mountWelcome(){
  const hero=document.querySelector('.hero');
  if(!hero?.querySelector)return;
  const slides=hero.querySelectorAll('.welcome-slide');
  const dots=hero.querySelectorAll('[data-welcome-slide]');
  const control=hero.querySelector('#welcome-toggle');
  const copy=hero.querySelector('#welcome-slide-copy');
  let current=0,timer,hover=false,focused=false;
  const events=new AbortController();
  const listen=(el,name,fn)=>el?.addEventListener(name,fn,{signal:events.signal});
  function schedule(){
    clearTimeout(timer);
    const running=!(welcomePaused||document.hidden||hover||focused);
    copy.setAttribute('aria-live',running?'off':'polite');
    if(running)timer=setTimeout(()=>show((current+1)%slides.length),6000);
  }
  function show(index){
    current=index;
    hero.dataset.slide=String(index);
    slides.forEach((slide,i)=>{
      slide.inert=i!==index;
      slide.setAttribute('aria-hidden',String(i!==index));
      dots[i].setAttribute('aria-pressed',String(i===index));
    });
    schedule();
  }
  function playback(){
    control.setAttribute('aria-label',welcomePaused?'Resume slideshow':'Pause slideshow');
    control.dataset.paused=String(welcomePaused);
    schedule();
  }
  dots.forEach((dot,index)=>listen(dot,'click',()=>show(index)));
  listen(control,'click',()=>{
    welcomePaused=!welcomePaused;
    if(!welcomePaused)hover=focused=false;
    playback();
  });
  listen(hero,'pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule();}});
  listen(hero,'pointerleave',()=>{hover=false;schedule();});
  listen(hero,'focusin',()=>{focused=true;schedule();});
  listen(hero,'focusout',e=>{focused=hero.contains(e.relatedTarget);schedule();});
  listen(document,'visibilitychange',schedule);
  listen(window,'pagehide',()=>clearTimeout(timer));
  listen(window,'pageshow',schedule);
  listen(motionPreference,'change',()=>{welcomePaused=motionPreference.matches;playback();});
  unmountWelcome=()=>{clearTimeout(timer);events.abort();};
  playback();
}
function welcomeHome(){

 const topics=profileTopics().filter(t=>t.coverage!=='index');
 const subjects=profileSubjects().filter(s=>topics.some(t=>t.subject===s.id)).slice(0,7);
 const counts=subjects.map(s=>topics.filter(t=>t.subject===s.id).length);
 return `<section class="hero" data-slide="0" aria-roledescription="carousel" aria-label="Explore Achievers Guardian">
 <div class="hero-left"><div id="welcome-slide-copy">${WELCOME_SLIDES.map(welcomeSlideHtml).join('')}</div>
 <div class="slide-controls">
  ${WELCOME_SLIDES.map((s,i)=>`<button data-welcome-slide="${i}" aria-label="Welcome slide ${i+1} of 3" aria-pressed="${i===0}"></button>`).join('')}
  <button id="welcome-toggle" aria-label="Pause slideshow"><span aria-hidden="true"></span></button>
 </div></div>
 <div class="portrait"><div class="orbit"></div><img src="${studentPortrait}" alt="Smiling student carrying books and a backpack" width="768" height="960"><i></i>
 <a class="float level" href="#library">${glyph('cap')}<div><b>S1 – S4</b>Study levels</div></a>
 <a class="float chart" href="#library" aria-label="Guides and overviews by subject. ${subjects.map((s,i)=>s.name+' '+counts[i]).join(', ')}"><b>Study guides</b><div>${counts.map((n,i)=>`<span title="${subjects[i].name} · ${n}" style="height:${100*n/Math.max(...counts)}%"></span>`).join('')}</div></a></div></section>
 <section class="features"><h2>Study tools</h2><div class="tool-grid">${studyTools.map(([id,t,desc])=>`<a class="tool-card" href="#${id}">${glyph(id)}${glyph('arrow')}<h3>${t}</h3><p>${desc}</p></a>`).join('')}</div></section>${homeProgress()}`;
}
