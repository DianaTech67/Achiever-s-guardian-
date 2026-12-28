// Only elapsed time and timer settings are kept locally. Audio is always opt-in.
const focusStore = 'guardian-focus-v1';
let focusState = { active: null, last: null, total: 0 },
  focusWritable = true;
let focusTicker = null;
function readFocusState() {
  if (!focusWritable) return;
  try {
    const saved = JSON.parse(localStorage.getItem(focusStore) || 'null');
    const s = saved?.active;
    if (
      saved &&
      (!s ||
        (Number.isInteger(s.duration) &&
          s.duration >= 60000 &&
          s.duration <= 14400000 &&
          Number.isFinite(s.remaining) &&
          s.remaining > 0 &&
          s.remaining <= s.duration &&
          (s.until === null || Number.isFinite(s.until))))
    ) {
      focusState = saved;
    } else focusState = { active: null, last: null, total: 0 };
  } catch {
    focusWritable = false;
  }
}
readFocusState();
function saveFocusState() {
  try {
    localStorage.setItem(focusStore, JSON.stringify(focusState));
  } catch {
    focusWritable = false;
    toast('Storage unavailable. Keep this tab open for your session.');
  }
}
function focusDuration(hours, minutes) {
  if (!/^\d+$/.test(hours) || !/^\d+$/.test(minutes) || Number(minutes) > 59) return 0;
  const total = Number(hours) * 60 + Number(minutes);
  return total >= 1 && total <= 240 ? total * 60000 : 0;
}
function timeLeft(s, now = Date.now()) {
  return s.until === null ? s.remaining : Math.min(s.remaining, Math.max(0, s.until - now));
}
function focusTime(ms) {
  const n = Math.ceil(ms / 1000),
    hours = Math.floor(n / 3600),
    pad = (x) => String(x).padStart(2, '0');
  return (hours ? hours + ':' : '') + pad(Math.floor(n / 60) % 60) + ':' + pad(n % 60);
}
function studyDuration(ms) {
  const n = Math.floor(ms / 1000);
  return Math.floor(n / 60) + ' min ' + (n % 60) + ' sec';
}
function stopFocusDisplay() {
  if (focusTicker !== null) clearInterval(focusTicker);
  focusTicker = null;
}
function resetStudySession() {
  stopFocusDisplay();
  stopStudyAudio();
  studyAudio.focus = freshAudio();
  studyAudio.room = freshAudio();
  focusState = { active: null, last: null, total: 0 };
  try {
    localStorage.removeItem(focusStore);
  } catch {
    saveFocusState();
  }
  document.querySelector('#focus-indicator')?.remove?.();
}
function finishFocus() {
  const s = focusState.active;
  if (!s) return;
  const left = timeLeft(s),
    elapsed = s.duration - left;
  focusState.last = { elapsed, completed: left === 0 };
  focusState.total += elapsed;
  focusState.active = null;
  stopFocusDisplay();
  stopStudyAudio('focus');
  saveFocusState();
}
function focusRecap() {
  const last = focusState.last;
  if (!last) return '';
  return `<p class="focus-recap"><strong>${last.completed ? 'Session complete' : 'Ended early'}</strong> · ${studyDuration(last.elapsed)} studied<br>Total focus time · ${studyDuration(focusState.total)}</p>`;
}
function focusSetup() {
  const s = focusState.active;
  return `<section class="panel focus-setup"><h2>Focus Session</h2>
    ${
      s
        ? `<p>${s.until === null ? 'Paused' : 'In progress'} · <span data-focus-time>${focusTime(timeLeft(s))}</span></p>
      <a class="primary" href="#focus">Return to session</a>`
        : `
    <form id="focus-form" novalidate>
      <fieldset><legend>Duration</legend><div class="focus-presets">
        ${[20, 30, 60, 120].map((m) => `<button type="button" data-focus-minutes="${m}" aria-pressed="${m === 20}">${m} min</button>`).join('')}
      </div><div class="focus-inputs">
        <label>Hours<input type="number" inputmode="numeric" id="focus-hours" required min="0" max="4" value="0"></label>
        <label>Minutes<input type="number" inputmode="numeric" id="focus-minutes" required min="0" max="59" value="20"></label>
      </div></fieldset>
      ${soundMenu('focus', 'silent')}
      <label class="review-check" id="focus-break-option" hidden><input type="checkbox" id="focus-breaks">Remind me to pause every 30 minutes</label>
      <p id="focus-validation" role="alert"></p>
      <button id="focus-start" class="primary" type="submit">Start session</button>
    </form>${focusRecap()}`
    }
  </section>`;
}

function focusRoom() {
  const s = focusState.active;
  if (!s) {
    return focusState.last
      ? `<section class="panel focus-summary">
      <h1>${focusState.last.completed ? 'Session complete' : 'Ended early'}</h1>
      <p>Study time</p><strong>${studyDuration(focusState.last.elapsed)}</strong>
      <p>Total focus time · ${studyDuration(focusState.total)}</p>
      <a href="#plan" class="primary">New session</a></section>`
      : focusSetup();
  }
  return `<section class="focus-room">
    <header><h1>Focus Session</h1><div class="actions">
      <a id="focus-minimise" href="#plan" class="small-button">Minimise</a>
      ${document.fullscreenEnabled ? '<button id="focus-fullscreen" class="small-button">Fullscreen</button>' : ''}
    </div></header>
    <div class="focus-orbit">
      <div class="focus-face">
        <span id="focus-state">${s.until === null ? 'Paused' : 'Remaining'}</span>
        <strong id="focus-clock" role="timer" data-focus-time>${focusTime(timeLeft(s))}</strong>
        <span id="focus-percent"></span>
      </div>
    </div>
    <div class="actions focus-actions">
      <button class="primary" id="focus-toggle">${s.until === null ? 'Resume' : 'Pause'}</button>
      <button class="secondary" id="focus-end">End session</button>
    </div>
    ${soundControls('focus')}
    <p id="focus-prompt" role="status"></p>
  </section>`;
}
function paintSession() {
  const s = focusState.active;
  if (!s) return;
  const left = timeLeft(s);
  if (!left) {
    finishFocus();
    if (['#focus', '#plan'].includes(location.hash.split('?')[0])) render();
    else {
      document.querySelector('#focus-indicator')?.remove?.();
      toast('Session complete · ' + studyDuration(s.duration) + ' studied');
    }
    return;
  }
  const elapsed = s.duration - left,
    percent = (elapsed * 100) / s.duration;
  document.querySelectorAll('[data-focus-time]').forEach((node) => (node.textContent = focusTime(left)));
  const ring = document.querySelector('.focus-orbit');
  ring?.style?.setProperty?.('--progress', percent + '%');
  const progress = document.querySelector('#focus-percent');
  if (progress) progress.textContent = Math.floor(percent) + '% complete';
  const breaks = Math.floor(elapsed / 1800000);
  if (s.breaks && breaks > s.reminded) {
    s.reminded = breaks;
    saveFocusState();
    toast('Time for a break? Pause when you are ready.');
  }
}
function mountFocus() {
  stopFocusDisplay();
  document.querySelector('#focus-indicator')?.remove?.();
  const s = focusState.active;
  if (!s) return;
  if (location.hash.split('?')[0] !== '#focus') {
    document.querySelector('#main')?.insertAdjacentHTML?.(
      'beforebegin',
      `
      <a href="#focus" id="focus-indicator" aria-label="Return to focus session">
        <span>${s.until === null ? 'Paused' : 'Focus'}</span><strong data-focus-time>${focusTime(timeLeft(s))}</strong>
        <span aria-hidden="true">↗</span></a>`,
    );
  }
  paintSession();
  if (focusState.active?.until) focusTicker = setInterval(paintSession, 1000);
}
function startFocusSession(duration, sound, breaks) {
  readFocusState();
  if (focusState.active && timeLeft(focusState.active) === 0) finishFocus();
  if (!focusState.active) {
    if (!Number.isInteger(duration) || duration < 60000 || duration > 14400000) return;
    studyAudio.focus = freshAudio();
    focusState.active = { duration, remaining: duration, until: Date.now() + duration, breaks, reminded: 0 };
    saveFocusState();
    chooseSound('focus', sound);
  }
  if (location.hash === '#focus') render();
  else location.hash = '#focus';
}
function toggleFocus() {
  const s = focusState.active;
  if (!s) return;
  if (!timeLeft(s)) {
    paintSession();
    return;
  }
  if (s.until !== null) {
    s.remaining = Math.max(1, timeLeft(s));
    s.until = null;
    stopStudyAudio('focus');
  } else s.until = Date.now() + s.remaining;
  saveFocusState();
  document.querySelector('#focus-toggle').textContent = s.until === null ? 'Resume' : 'Pause';
  document.querySelector('#focus-state').textContent = s.until === null ? 'Paused' : 'Remaining';
  mountFocus();
  syncSoundControls('focus');
}
function setDurationPreset(total) {
  const hours = document.querySelector('#focus-hours'),
    minutes = document.querySelector('#focus-minutes');
  if (total !== undefined) {
    hours.value = Math.floor(total / 60);
    minutes.value = total % 60;
  }
  const duration = focusDuration(hours.value, minutes.value);
  document
    .querySelectorAll('[data-focus-minutes]')
    .forEach((b) =>
      b.setAttribute('aria-pressed', String(Number(b.dataset.focusMinutes) * 60000 === duration)),
    );
  document.querySelector('#focus-validation').textContent = '';
  document.querySelector('#focus-break-option').hidden = duration <= 1800000;
}
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'focus-form') return;
  e.preventDefault();
  const duration = focusDuration(
    document.querySelector('#focus-hours').value,
    document.querySelector('#focus-minutes').value,
  );
  if (!duration) {
    document.querySelector('#focus-validation').textContent =
      'Choose 1 minute to 4 hours. Enter whole minutes from 0 to 59.';
    return;
  }
  startFocusSession(
    duration,
    document.querySelector('#focus-sound')?.value || 'silent',
    duration > 1800000 && document.querySelector('#focus-breaks').checked,
  );
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.focusMinutes) setDurationPreset(Number(b.dataset.focusMinutes));
  if (b.id === 'focus-toggle') toggleFocus();
  if (b.id === 'focus-end') {
    finishFocus();
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    render();
  }
  if (b.id === 'focus-fullscreen') {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.querySelector('.focus-room').requestFullscreen();
    } catch {
      toast('Fullscreen unavailable.');
    }
  }
});
document.addEventListener('fullscreenchange', () => {
  const button = document.querySelector('#focus-fullscreen');
  if (button) button.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'focus-minutes' || e.target.id === 'focus-hours') setDurationPreset();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) paintSession();
});
window.addEventListener('storage', (e) => {
  if (e.key !== focusStore && e.key !== null) return;
  readFocusState();
  stopStudyAudio('focus');
  if (['#focus', '#plan'].includes(location.hash.split('?')[0])) render();
  else mountFocus();
});
window.addEventListener('pagehide', () => {
  stopFocusDisplay();
  stopStudyAudio();
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    readFocusState();
    if (['#focus', '#plan'].includes(location.hash.split('?')[0])) render();
    else mountFocus();
  }
});

// Original synthesis for Achievers Guardian. No samples, recordings, library
// tracks, third-party scores or streaming licences. Only one mono loop is
// allocated at a time. The room's audio is local and never sent to peers.
const soundTitles = {
  silent: 'Silence',
  rain: 'Gentle rain',
  nature: 'Nature ambience',
  brown: 'Brown noise',
  lofi: 'Lo-fi instrumentals',
  piano: 'Soft piano',
};
const freshAudio = () => ({ sound: 'silent', volume: 25, muted: false, message: '' });
const studyAudio = { focus: freshAudio(), room: freshAudio() };
if (Object.hasOwn(soundTitles, focusState.active?.sound)) studyAudio.focus.sound = focusState.active.sound;
let playing = null;
function makeStudyLoop(context, sound) {
  const rate = 22050,
    seconds = 16,
    buffer = context.createBuffer(1, rate * seconds, rate),
    samples = buffer.getChannelData(0);
  const wave = Math.sin,
    cycle = Math.PI * 2;
  let seed = 73;
  const noise = () => (seed = (seed * 16807) % 2147483647) / 1073741824 - 1;
  if (['rain', 'brown', 'nature'].includes(sound)) {
    let brown = 0,
      soft = 0;
    for (let i = 0; i < samples.length; i++) {
      const white = noise();
      brown = 0.992 * brown + 0.026 * white;
      soft = 0.75 * soft + 0.25 * white;
      samples[i] =
        sound === 'brown'
          ? brown
          : sound === 'rain'
            ? 0.21 * soft + 0.04 * white
            : 0.26 * brown + 0.07 * soft;
    }
    const rain = sound === 'rain';
    // Water droplets or short rising bird calls over continuous filtered noise.
    for (let i = 0; i < (rain ? 440 : 8); i++) {
      const start = rain
        ? Math.floor(((noise() + 1) * samples.length) / 2)
        : Math.floor((2 * i + 0.6 + 0.4 * noise()) * rate);
      const pitch = rain ? 680 + 400 * noise() : 1550 + 310 * noise();
      for (let j = 0; j < rate * (rain ? 0.07 : 0.45); j++) {
        const t = j / rate;
        samples[(start + j) % samples.length] +=
          (rain ? 0.07 : 0.045) *
          wave(cycle * (pitch * t + (rain ? -900 : 720) * t * t)) *
          (1 - Math.exp(-t * 250)) *
          Math.exp(-t * (rain ? 68 : 9));
      }
    }
    // Crossfade the wrap point to avoid a click every sixteen seconds.
    for (let i = 0; i < 512; i++)
      samples[i] = (samples[i] * i) / 512 + samples[samples.length - 1] * (1 - i / 512);
  } else {
    const beat = sound === 'lofi';
    const chordNotes = [
      [48, 55, 64, 71],
      [45, 52, 60, 67],
      [41, 48, 57, 64],
      [43, 50, 59, 62],
    ];
    function note(offset, midi, level, length) {
      const frequency = 440 * 2 ** ((midi - 69) / 12);
      for (let i = 0; i < rate * length; i++) {
        const t = i / rate,
          phase = cycle * frequency * t;
        const envelope =
          (1 - Math.exp(-t * (beat ? 38 : 150))) *
          Math.exp((-4 * t) / length) *
          Math.min(1, (length - t) * 6);
        samples[(Math.floor(offset * rate) + i) % samples.length] +=
          level *
          envelope *
          (wave(phase) + 0.28 * wave(2.001 * phase) + 0.12 * wave(3.002 * phase) * Math.exp(-4 * t));
      }
    }
    chordNotes.forEach((chord, k) => {
      chord.forEach((midi, i) => note(4 * k + i * (beat ? 0.03 : 0.5), midi, 0.13, 3.7));
      note(4 * k + 2.5, chord[2] + 12, 0.08, 2.4);
      note(4 * k + 3.25, chord[1] + 12, 0.07, 1.9);
    });
    if (beat)
      for (let step = 0; step < 32; step++) {
        for (let i = 0; i < rate * 0.19; i++) {
          const t = i / rate;
          samples[(step * rate) / 2 + i] +=
            step % 4 === 0
              ? 0.23 * wave(cycle * (90 * t - 135 * t * t)) * Math.exp(-23 * t)
              : noise() * (step % 2 ? 0.03 : 0.065) * Math.exp(-t * (step % 2 ? 68 : 31));
        }
      }
  }
  return buffer;
}
function stopStudyAudio(owner) {
  if (!playing || (owner && playing.owner !== owner)) return;
  const { context, source, gain } = playing;
  playing = null;
  if (source) {
    try {
      source.stop();
    } catch {}
    source.disconnect();
  }
  gain?.disconnect();
  context.onstatechange = null;
  context.close().catch(() => {});
}
function stopRoomSound() {
  stopStudyAudio('room');
  studyAudio.room = freshAudio();
}
function soundMenu(owner, value) {
  if (!window.AudioContext && !window.webkitAudioContext)
    return '<p class="notice">Sound unavailable in this browser.</p>';
  return `<label class="sound-choice" for="${owner}-sound">Sound
    <select id="${owner}-sound" data-sound-owner="${owner}">
      ${Object.entries(soundTitles)
        .map(([id, name]) => `<option value="${id}" ${value === id ? 'selected' : ''}>${name}</option>`)
        .join('')}
    </select></label>`;
}
function soundControls(owner) {
  const audio = studyAudio[owner],
    on = playing?.owner === owner && playing.context.state === 'running';
  const menu = soundMenu(owner, audio.sound);
  if (!window.AudioContext && !window.webkitAudioContext) return menu;
  return `<div class="study-sounds" id="${owner}-sounds">
    ${menu}
    <label>Volume<input id="${owner}-volume" data-volume-owner="${owner}" type="range" min="0" max="100" value="${audio.volume}" ${audio.sound === 'silent' ? 'disabled' : ''}></label>
    <button type="button" class="small-button" id="${owner}-mute" data-mute-owner="${owner}" aria-pressed="${audio.muted}" ${audio.sound === 'silent' ? 'disabled' : ''}>${audio.muted ? 'Unmute' : 'Mute'}</button>
    <button type="button" class="small-button" data-play-owner="${owner}" id="${owner}-play" ${on || audio.sound === 'silent' ? 'hidden' : ''}>Play sound</button>
    <p role="status" class="notice" id="${owner}-audio-status">${audio.message}</p>
  </div>`;
}
function roomSoundControls() {
  return soundControls('room');
}
function syncSoundControls(owner) {
  const audio = studyAudio[owner],
    silent = audio.sound === 'silent';
  const play = document.querySelector('#' + owner + '-play'),
    mute = document.querySelector('#' + owner + '-mute');
  if (!play || !mute) return;
  play.hidden = silent || (playing?.owner === owner && playing.context.state === 'running');
  mute.disabled = silent;
  mute.textContent = audio.muted ? 'Unmute' : 'Mute';
  mute.setAttribute('aria-pressed', String(audio.muted));
  document.querySelector('#' + owner + '-volume').disabled = silent;
  document.querySelector('#' + owner + '-audio-status').textContent = audio.message;
}
function setSoundLevel(owner) {
  if (playing?.owner !== owner || !playing.gain) return;
  const audio = studyAudio[owner];
  playing.gain.gain.setTargetAtTime(audio.muted ? 0 : audio.volume / 100, playing.context.currentTime, 0.02);
}
async function chooseSound(owner, sound) {
  if (!Object.hasOwn(soundTitles, sound)) return;
  const audio = studyAudio[owner];
  audio.sound = sound;
  audio.message = '';
  if (owner === 'focus' && focusState.active) {
    focusState.active.sound = sound;
    saveFocusState();
  }
  if (sound === 'silent') {
    stopStudyAudio(owner);
    syncSoundControls(owner);
    return;
  }
  stopStudyAudio();
  let player;
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    const context = new Context();
    playing = player = { owner, context };
    context.onstatechange = () => {
      if (playing === player) syncSoundControls(owner);
    };
    const source = (player.source = context.createBufferSource()),
      gain = (player.gain = context.createGain());
    source.buffer = makeStudyLoop(context, sound);
    source.loop = true;
    source.connect(gain);
    gain.connect(context.destination);
    gain.gain.value = audio.muted ? 0 : audio.volume / 100;
    source.start();
    // Clock throttling in a hidden tab must not make a personal loop run
    // past its session while the audio engine itself continues playing.
    if (owner === 'focus' && focusState.active?.until) {
      source.stop(context.currentTime + timeLeft(focusState.active) / 1000);
    }
    if (context.state !== 'running') {
      audio.message = 'Tap Play sound if your browser blocks audio.';
      syncSoundControls(owner);
      await context.resume();
      if (playing === player) audio.message = '';
    }
    if (playing !== player) return;
    if (context.state !== 'running') throw Error('Playback blocked');
  } catch {
    if (player && playing !== player) return;
    stopStudyAudio(owner);
    audio.message = 'Sound unavailable. Try Play sound or use silence.';
  }
  syncSoundControls(owner);
}
document.addEventListener('input', (e) => {
  const owner = e.target.dataset?.volumeOwner;
  if (!owner) return;
  studyAudio[owner].volume = Number(e.target.value);
  setSoundLevel(owner);
});
document.addEventListener('change', (e) => {
  const owner = e.target.dataset?.soundOwner;
  if (owner && document.querySelector('#' + owner + '-sounds')) chooseSound(owner, e.target.value);
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { muteOwner, playOwner } = b.dataset;
  if (muteOwner) {
    const audio = studyAudio[muteOwner];
    audio.muted = !audio.muted;
    setSoundLevel(muteOwner);
    syncSoundControls(muteOwner);
  }
  if (playOwner) chooseSound(playOwner, studyAudio[playOwner].sound);
});
