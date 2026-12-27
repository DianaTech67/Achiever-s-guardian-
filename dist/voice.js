let voiceDraft='',voiceRecognizer=null,voiceListening=false,voiceInterim='',pendingVoiceQuestion='';
function voicePage(){return `<header class="page-hero"><h1>Dictate a question</h1><p>Review the transcript before opening Ask Guardian.</p></header><section class="panel voice-studio"><div class="voice-status-row"><span class="pill">VOICE NOTE → WRITTEN QUESTION</span><span id="voice-status" role="status" aria-live="polite">Microphone off</span></div><h2>Your voice, in your own words.</h2><p id="voice-support" class="notice">Checking dictation support…</p><p class="notice">Dictation starts only when you tap Start and allow the microphone. Your browser’s speech provider may process audio online, so data may be needed. This app does not save audio. Avoid names or private details on shared phones.</p><div class="field"><label for="voice-language">Speech language</label><select id="voice-language"><option value="en-GB">English</option><option value="en-US">English (US)</option></select></div><div class="actions voice-actions"><button class="primary voice-start" id="voice-start"><span aria-hidden="true">◉</span> Start dictation</button><button class="secondary" id="voice-stop" disabled>Stop</button></div><p id="voice-interim" class="voice-interim" aria-live="polite"></p><div class="field"><label for="voice-transcript">Your words — check and edit before sending</label><textarea id="voice-transcript" rows="7" placeholder="For example: Our school garden plants are wilting. I need help connecting water movement to the situation…">${esc(voiceDraft)}</textarea></div><div class="actions"><button class="primary" id="voice-send">Use this in Ask Guardian</button><button class="secondary" id="voice-download">Download my words</button><button class="small-button" id="voice-clear">Clear text</button></div><p class="notice">Your transcript stays in memory during this visit. Download it to keep it; closing or refreshing the app can clear it. Dictation transcribes your voice; Ask Guardian uses included explanations and scenarios, and may not cover your exact question yet.</p><details><summary>Try talking through your practical</summary><p>Describe the situation, what you changed, what you measured and what surprised you. For example: “I increased the potential difference but kept the same resistor. How can I explain the pattern in my current readings?”</p></details></section><p class="notice voice-mic-credit"><a href="https://commons.wikimedia.org/wiki/File:Shure_SM58.jpg" target="_blank" rel="noopener">Microphone photograph</a>: Iain Fergusson, crop by Binksternet, unchanged here, <a href="https://creativecommons.org/licenses/by/2.5/" target="_blank" rel="noopener">CC BY 2.5</a>.</p>`;}
function voiceUI(message){const start=document.querySelector('#voice-start'),stop=document.querySelector('#voice-stop');if(start){start.disabled=voiceListening;start.textContent=voiceListening?'Listening…':'◉ Start dictation';}if(stop)stop.disabled=!voiceListening;const status=document.querySelector('#voice-status');if(status)status.textContent=message||(voiceListening?'Listening · microphone active':'Microphone off');const text=document.querySelector('#voice-interim');if(text)text.textContent=voiceInterim;const lang=document.querySelector('#voice-language');if(lang)lang.disabled=voiceListening;}
function mountVoice(){const supported=!!(window.SpeechRecognition||window.webkitSpeechRecognition);const support=document.querySelector('#voice-support');if(support)support.textContent=supported?'Ready when you are. Stop dictation before editing or sending.':'Live speech recognition is unavailable in this browser. Try the hosted app in Chrome or Edge, use your phone keyboard’s microphone, or type below.';if(!supported){const button=document.querySelector('#voice-start');if(button)button.disabled=true;}voiceUI();if(!supported)document.querySelector('#voice-start').disabled=true;}
function stopVoice(){
  if(voiceRecognizer){
    const old=voiceRecognizer;
    voiceRecognizer=null;
    old.onstart=old.onresult=old.onend=old.onerror=null;
    try{old.abort();}catch{}
  }
  voiceListening=false;
  voiceInterim='';
  voiceUI();
}

function finishVoiceInput(){
  if(!voiceRecognizer)return false;
  try{voiceRecognizer.stop();return true;}catch{return false;}
}

const speechFailures={
  'not-allowed':'Microphone permission was denied. Allow it in browser site settings or continue typing.',
  'service-not-allowed':'The browser speech service is unavailable. Use keyboard dictation or type instead.',
  'audio-capture':'No microphone is available. Check your device settings.',
  'network':'The speech service could not connect. Check data access or continue typing.',
  'no-speech':'No speech detected. Tap Start to try again.',
  'language-not-supported':'This speech language is unavailable on this device.'
};

// Both the legacy transcript and inline fields share one recognizer. Append
// only completed phrases, without overwriting edits or submitting any form.
function startVoice(inline){
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const field=inline?.field||document.querySelector('#voice-transcript');
  if(voiceListening||!Recognition||!field){
    inline?.finish('Dictation is unavailable. Please type instead.');
    return;
  }
  function update(message){
    if(inline)inline.status.textContent=message;
    else voiceUI(message);
  }
  function finish(message){
    if(inline)inline.finish(message);
    else {stopVoice();voiceUI(message);}
  }

  let recognizer;
  try{
    recognizer=new Recognition();
    voiceRecognizer=recognizer;
    recognizer.lang=document.querySelector('#voice-language')?.value||'en-GB';
    recognizer.continuous=true;
    recognizer.interimResults=true;
    recognizer.onstart=()=>{
      if(voiceRecognizer===recognizer)update('Listening · microphone active');
    };
    recognizer.onresult=e=>{
      if(voiceRecognizer!==recognizer)return;
      if(document.hidden||field.isConnected===false)return finish('Microphone off.');
      voiceInterim='';
      for(let i=e.resultIndex;i<e.results.length;i++){
        const text=e.results[i][0].transcript.trim();
        if(!text)continue;
        if(!e.results[i].isFinal){voiceInterim+=text;continue;}
        const next=field.value+(field.value&&!/\s$/.test(field.value)?' ':'')+text;
        if(field.maxLength>=0&&next.length>field.maxLength){
          finish('Text limit reached. The last phrase was not added. Shorten your text and retry.');
          return;
        }
        field.value=next;
        if(inline)field.dispatchEvent(new Event('input',{bubbles:true}));
        else voiceDraft=next;
      }
      update(inline?'Listening… '+voiceInterim:undefined);
    };
    recognizer.onerror=e=>{
      if(voiceRecognizer===recognizer)finish(speechFailures[e.error]||'Dictation stopped. Check your completed words.');
    };
    recognizer.onend=()=>{
      if(voiceRecognizer!==recognizer)return;
      voiceRecognizer=null;
      finish('Microphone off. Check your words.');
    };
    voiceListening=true;
    update('Connecting to microphone…');
    recognizer.start();
  }catch{
    finish('Could not start dictation. Try again or continue typing.');
  }
}
document.addEventListener('input',e=>{if(e.target.id==='voice-transcript'){voiceDraft=e.target.value;if(voiceListening)stopVoice();}});
document.addEventListener('click',e=>{const id=e.target.closest('button')?.id;if(id==='voice-start')startVoice();if(id==='voice-stop'&&!finishVoiceInput())stopVoice();if(id==='voice-send'){voiceDraft=document.querySelector('#voice-transcript').value;stopVoice();if(!voiceDraft.trim()){toast('Speak or type a question first.');return;}pendingVoiceQuestion=voiceDraft;location.hash='ask';}if(id==='voice-download'){voiceDraft=document.querySelector('#voice-transcript').value;if(voiceDraft.trim())downloadText('guardian-my-words.txt',voiceDraft);else toast('Add some words first.');}if(id==='voice-clear'){stopVoice();voiceDraft='';document.querySelector('#voice-transcript').value='';}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice();});window.addEventListener('pagehide',stopVoice);
