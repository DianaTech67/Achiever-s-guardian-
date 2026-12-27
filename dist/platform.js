const LAB_SCRIPTS=["practical-catalog.js","lab-models.js","lab-visuals.js","lab-reports.js","lab-workbench.js"];
let guardianSessionCache=null,installPrompt=null,meetingState=null,meetingTimer=null,meetingMessages=[],meetingCursor=0,meetingBusy=false,premiumVisit=0;
let soundPreferences={volume:.65,rate:1,clicks:false};try{soundPreferences={...soundPreferences,...JSON.parse(localStorage.getItem('guardian-sound')||'{}')};}catch{}
async function mountGuardianChat(){const status=document.querySelector('#guardian-service-status');const session=await getGuardianSession();if(status)status.textContent=session.aiReady?(session.signedIn?'Live Guardian is connected. Check the consent box before sending a question.':'Live Guardian is connected. Sign in to use it; included guides and calculations remain free.'):'Live AI is not connected yet. Included topic guides and supported calculations answer locally; no question is sent to an AI provider.';}
function privacyPage(){return `<article class="reader"><h1>Your information and service status</h1><section class="panel"><h2>Free revision</h2><p>Topic guides, searches, saved notes and your revision plan can work in this browser. Your last three opened topics or lessons, saved notes, tasks, session history, earlier notes, drafts and sound settings stay on this device. Use Settings to clear your local progress.</p><h2>Guardian answers</h2><p>Included guides and checked calculations run locally. Live AI is currently not active. When connected, it will send the question and recent conversation to the AI provider only after you choose to send it and confirm consent. Leave out names, school addresses, contact details and other private information. AI guidance needs academic checking; it is not an official marking scheme.</p><h2>Study rooms</h2><p>Rooms use an unlisted invitation code and nicknames. This tab stores a room credential for reconnecting. Leave the room before sharing a device. Only invited people should receive the code. Messages and room membership stop being accessible when the room expires after at most two hours. Expired records are removed during periodic request-triggered cleanup. Reports may remain for up to one day. Hosts can review reports, hide messages, remove participants and close a room. There is no public student directory.</p><h2>Voice and sound</h2><p>Reading aloud starts only when you request it. Browser dictation may send audio to your browser's speech provider. The app does not record or store audio. Voice/video meetings open the separate Jitsi service; its first participant must authenticate as moderator, and camera/microphone permissions remain your choice.</p><h2>Your three-day trial</h2><p>A signed-in account can start one 72-hour trial of laboratory and dictation. Its start and expiry are recorded on the server and are shared across devices. Refreshing the app or clearing local progress does not restart it. Access locks at expiry unless you have an active paid subscription. The trial does not collect payment details or charge automatically. We retain the account’s trial dates so the same account cannot claim repeated trials.</p><h2>Membership</h2><p>Plans cover the platform. Family and school licences require separate learner accounts. Payments and recurring charges are not active. Before activation, merchant setup, end-to-end test payments, renewal, cancellation and refund checks must pass. No credit-card details are collected by this app. When enabled, the payment provider handles checkout and billing records; subscription access is verified by the server.</p><h2>What still needs review</h2><p>The source-linked catalogue distinguishes concise overviews, worked guides and syllabus-index entries. It is not a complete textbook or independently teacher-approved course. Some subjects still need topic mapping and language-specific teaching material. Ask your teacher to verify important claims and current examination requirements.</p><a class="secondary" href="#settings">Device settings</a> <a class="secondary" href="#membership">Membership status</a></section></article>`;}
async function getGuardianSession(refresh=false){if(!refresh&&guardianSessionCache)return guardianSessionCache;const offline={unavailable:true,signedIn:false,aiReady:false,meetingsReady:false,billingReady:false,entitlements:{lab:false,dictation:false}};if(location.protocol==='file:')return offline;try{const r=await fetch('/api/me',{cache:'no-store'});if(!r.ok)return offline;guardianSessionCache=await r.json();return guardianSessionCache;}catch{return offline;}}
function signInLink(route='membership'){return '/signin-with-chatgpt?returnTo='+encodeURIComponent('/#'+route);}
function premiumGate(feature){return `<section class="panel membership-gate"><h1>${feature==='lab'?'Practical Lab':'Voice dictation'}</h1><p>Use a verified membership or start a 72-hour trial. No automatic charges.</p><div id="premium-access-status" role="status">Checking access…</div><a class="primary" href="#membership">View plans</a></section>`;}
async function enterPremium(feature){const visit=++premiumVisit;let s=await getGuardianSession(true);if(visit!==premiumVisit||location.hash.split('?')[0]!==('#'+(feature==='lab'?'lab':'voice')))return;const target=document.querySelector('#premium-access-status');if(!s.entitlements?.[feature]){if(target)target.innerHTML=trialAccessHtml(s,feature==='lab'?'lab':'voice');return;}if(target)target.textContent='Opening your premium workspace…';try{if(feature==='lab'){for(const file of LAB_SCRIPTS)await premiumScript(file);}else await premiumScript('voice.js');s=await getGuardianSession(true);if(visit!==premiumVisit)return;if(!s.entitlements?.[feature]){if(target)target.innerHTML=trialAccessHtml(s,feature==='lab'?'lab':'voice');return;}document.querySelector('#main').innerHTML=premiumBanner(s,feature)+(feature==='lab'?virtualLab():voicePage());applyStudentTheme(currentLook);if(feature==='lab'){mountVirtualLab();mountInlineVoice();mountFocus();}else mountVoice();watchPremiumAccess(feature,visit,s);}catch{if(target)target.textContent='The premium workspace could not load. Check your connection and refresh your membership.';}}
const premiumLoaded=new Map();function premiumScript(file){if(premiumLoaded.has(file))return premiumLoaded.get(file);const promise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/premium/'+file;script.onload=resolve;script.onerror=reject;document.head.appendChild(script);});premiumLoaded.set(file,promise);promise.catch(()=>premiumLoaded.delete(file));return promise;}
function stopPremium(){stopInlineVoice();clearPremiumWatch();premiumVisit++;if(typeof disposeLab3D==='function')disposeLab3D();if(typeof stopVoice==='function')stopVoice();}
async function servicePost(path,data,token){if(location.protocol==='file:')throw Error('Open the online app for shared services. A downloaded presentation cannot connect other devices.');const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)});let value;try{value=await r.json();}catch{throw Error('The shared service could not be reached.');}if(!r.ok)throw Error(value.error||'The action could not be completed.');return value;}
function installPage(){return `<section class="panel"><p class="overline">YOUR STUDY APP</p><h1>Keep Guardian on your home screen.</h1><p>Install the online app to open it in its own window. Free downloaded notes can work offline; meetings, live AI, payment verification and browser dictation may need internet.</p><button class="primary" id="install-guardian">Install Achievers Guardian</button><p id="install-status" role="status"></p><h2>If your browser does not show Install</h2><p>On Android Chrome, open the browser menu and choose Install app or Add to Home screen. On iPhone or iPad Safari, use Share, then Add to Home Screen. Desktop Chrome and Edge offer an install icon in the address bar when supported.</p><p class="notice">Installation requires the HTTPS online app. The downloaded HTML presentation is not an app-store package. Google Search discovery and Play/App Store listings are separate processes, with their own approval and account requirements.</p><a class="secondary" href="#library">Open revision topics</a></section>`;}
function soundSettings(){return `<section class="panel"><h2>Sound and reading</h2><p>Read an answer aloud only when you choose to. Headphones can help on a shared phone.</p><div class="field"><label for="guardian-volume">Volume</label><input id="guardian-volume" type="range" min="0" max="1" step=".05" value="${soundPreferences.volume}"></div><div class="field"><label for="guardian-rate">Reading speed</label><input id="guardian-rate" type="range" min=".6" max="1.5" step=".1" value="${soundPreferences.rate}"></div><button class="secondary" id="preview-reading">Preview reading voice</button><button class="secondary" id="stop-settings-reading">Stop</button><p class="notice">Voice availability depends on your browser/device. This setting is separate from the paid dictation feature.</p></section>`;}
function readGuardianText(text){if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined'){toast('Reading aloud is unavailable in this browser.');return;}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.slice(0,14000));u.volume=Math.max(0,Math.min(1,Number(soundPreferences.volume)||0));u.rate=Math.max(.6,Math.min(1.5,Number(soundPreferences.rate)||1));window.speechSynthesis.speak(u);}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
document.addEventListener('change',e=>{if(e.target.id==='guardian-volume'||e.target.id==='guardian-rate'){soundPreferences[e.target.id==='guardian-volume'?'volume':'rate']=Number(e.target.value);try{localStorage.setItem('guardian-sound',JSON.stringify(soundPreferences));}catch{}}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;try{if(b.dataset.cancelSubscription){b.disabled=true;const data=await servicePost('/api/billing/cancel',{feature:b.dataset.cancelSubscription});document.querySelector('#plan-status-'+b.dataset.cancelSubscription).textContent='Renewal cancelled. Current access remains until '+new Date(data.periodEnd).toLocaleDateString()+'.';}if(b.id==='refresh-membership')mountMembership();if(b.id==='install-guardian'){const status=document.querySelector('#install-status');if(installPrompt){await installPrompt.prompt();const result=await installPrompt.userChoice;status.textContent=result.outcome==='accepted'?'Installation requested. Your browser will confirm when it is ready.':'You can install later from the browser menu.';installPrompt=null;}else status.textContent=location.protocol==='file:'?'Open the HTTPS online app to install it.':'Use your browser’s Install app or Add to Home Screen option if it is available.';}if(b.id==='preview-reading')readGuardianText('Achievers Guardian. Clear ideas, thoughtful practice, steady progress.');if(b.id==='stop-settings-reading')window.speechSynthesis?.cancel();}catch(error){toast(error.message);b.disabled=false;}});

// Inline dictation has its own lifetime. It must not replace the lab's access
// watcher or navigate away from an unsaved response when a check fails.
const dictationFields = {
  question: 'question',
  'scenario-response': 'scenario response',
  'lesson-response': 'lesson response',
  'lab-note': 'observation',
  'report-results': 'report results',
  'report-conclusion': 'report conclusion',

};
let inlineVoice = null;

function mountInlineVoice() {
  if (inlineVoice && !inlineVoice.field.isConnected) stopInlineVoice();
  for (const field of document.querySelectorAll('#main textarea[id]')) {
    if (!Object.hasOwn(dictationFields, field.id) || field.dataset.dictation || field.readOnly || field.disabled) continue;
    field.dataset.dictation = 'ready';
    const controls = document.createElement('details');
    controls.className = 'inline-voice';
    controls.innerHTML = `<summary aria-label="Dictate ${dictationFields[field.id]}"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6"/></svg> Dictate</summary>
      <p class="notice">Your browser may send speech online. Guardian does not store audio. Avoid private details. Review and edit your text before sending or saving. <a href="#privacy">Privacy</a> · <a href="#membership">Dictation access</a></p>
      <div class="actions"><button type="button" class="small-button" data-dictate>Start dictation</button>
      <button type="button" class="small-button" data-stop-dictation disabled>Stop</button></div>
      <p class="notice" role="status"></p>`;
    field.after(controls);
    const start = controls.querySelector('[data-dictate]');
    const stop = controls.querySelector('[data-stop-dictation]');
    const status = controls.querySelector('[role="status"]');
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) {
      start.disabled = true;
      status.textContent = 'Speech recognition is unavailable in this browser. Type or use your keyboard microphone.';
    } else {
      status.textContent = 'Microphone off. Start only when you are ready.';
    }
    start.onclick = () => requestInlineVoice({ field, start, stop, status });
    stop.onclick = () => {
      const session = inlineVoice;
      if (session?.field !== field) return;
      // An explicit stop may produce one last completed phrase. Switching
      // pages, hiding the tab, or losing access must abort immediately.
      if (typeof finishVoiceInput !== 'function') return stopInlineVoice();
      stop.disabled = true;
      status.textContent = 'Finishing dictation…';
      session.finishing = setTimeout(() => { if (inlineVoice === session) stopInlineVoice(); }, 2500);
      if (!finishVoiceInput()) stopInlineVoice();
    };
    controls.ontoggle = () => { if (!controls.open && inlineVoice?.field === field) stopInlineVoice(); };
  }
}

async function inlineVoiceAccess() {
  let session = await getGuardianSession(true);
  if (!session.signedIn || !session.entitlements?.dictation) return 0;
  if (typeof startVoice !== 'function') {
    await premiumScript('voice.js');
    session = await getGuardianSession(true);
    if (!session.signedIn || !session.entitlements?.dictation) return 0;
  }
  if (session.paidEntitlements?.dictation) return Infinity;
  const remaining = session.trial?.endsAt - session.serverNow;
  return session.trial?.active && Number.isFinite(remaining) && remaining > 0 ? Date.now() + remaining : 0;
}

function stopInlineVoice(message = 'Microphone off. Review your words above.') {
  if (!inlineVoice) return;
  const { timer, deadline, finishing, status, start, stop } = inlineVoice;
  inlineVoice = null;
  clearTimeout(timer);
  clearTimeout(deadline);
  clearTimeout(finishing);
  if (typeof stopVoice === 'function') stopVoice();
  start.disabled = false;
  stop.disabled = true;
  status.textContent = message;
}

async function requestInlineVoice(session, recheck = false) {
  if (!recheck) {
    stopInlineVoice();
    inlineVoice = session;
    session.start.disabled = true;
    session.stop.disabled = false;
    session.status.textContent = 'Checking dictation access…';
  }
  try {
    const expires = await inlineVoiceAccess();
    if (inlineVoice !== session) return;
    if (document.hidden || !session.field.isConnected) return stopInlineVoice();
    if (!expires || expires <= Date.now()) {
      return stopInlineVoice('Dictation needs verified access. Connect and check Membership or continue typing.');
    }
    clearTimeout(session.deadline);
    if (Number.isFinite(expires)) {
      session.deadline = setTimeout(() => {
        if (inlineVoice === session) stopInlineVoice('Your trial has ended. You can still edit and type.');
      }, expires - Date.now());
    }
    session.timer = setTimeout(() => requestInlineVoice(session, true), 60000);
    if (!recheck) startVoice({
      field: session.field,
      status: session.status,
      finish: message => { if (inlineVoice === session) stopInlineVoice(message); },
    });
  } catch {
    if (inlineVoice === session) stopInlineVoice('Could not load dictation. Check your connection or keep typing.');
  }
}

document.addEventListener('visibilitychange', () => { if (document.hidden) stopInlineVoice(); });
window.addEventListener('pagehide', () => stopInlineVoice());
document.addEventListener('submit', () => stopInlineVoice(), true);
