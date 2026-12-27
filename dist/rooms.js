// Only the tab's short-lived credential is restored. Room details and roles always come from the server.
const roomSessionKey = 'guardian-active-room';
const inStudyRooms = () => location.hash.split('?')[0] === '#meetings';
let roomClock,
  roomRequest,
  roomNotice = '';
function keepRoom(room) {
  try {
    if (!room) sessionStorage.removeItem(roomSessionKey);
    else
      sessionStorage.setItem(
        roomSessionKey,
        JSON.stringify({ code: room.code, memberToken: room.memberToken }),
      );
  } catch {} // Storage can be unavailable on shared devices.
}
function savedRoom() {
  try {
    const room = JSON.parse(sessionStorage.getItem(roomSessionKey));
    if (/^[a-f0-9]{32}$/.test(room?.code) && /^[a-f0-9]{64}$/.test(room.memberToken))
      return { code: room.code, memberToken: room.memberToken };
  } catch {}
  return null;
}
function meetingsPage() {
  const invite = queryValue('room');
  const topic = selectedStudyTopic();
  const pending = meetingState || savedRoom();
  if (pending)
    return `<section id="meeting-workspace"><div class="panel">
    <h1>Study Rooms</h1><p role="status">Reconnecting…</p>
    <button id="forget-room" class="secondary">Disconnect on this device</button></div></section>
    <p id="meeting-error" role="status"></p>`;
  const join = `<section class="panel"><h2>Join room</h2>
    <form id="meeting-join">
      <div class="field"><label for="meeting-code">Invite code or link</label>
        <input id="meeting-code" name="code" maxlength="1000" required autocomplete="off" spellcheck="false" value="${esc(invite)}" placeholder="Paste your invitation"></div>
      <div class="field"><label for="join-nickname">Nickname (optional)</label>
        <input id="join-nickname" name="nickname" minlength="2" maxlength="32" placeholder="Use a nickname" autocomplete="off"></div>
      <button class="secondary" type="submit">Join room</button>
    </form></section>`;
  const create = `<section class="panel"><h2>Create room</h2>
    <form id="meeting-create">
      <fieldset class="room-modes"><legend>Room mode</legend>
        <label><input type="radio" name="mode" value="silent" ${topic ? '' : 'checked'}>Silent Study</label>
        <label><input type="radio" name="mode" value="discussion" ${topic ? 'checked' : ''}>Discussion</label>
      </fieldset>
      <div class="field"><label for="room-duration">Duration in minutes (1–120) <span id="duration-optional">${topic ? '(optional)' : ''}</span></label>
        <input id="room-duration" name="minutes" type="number" min="1" max="120" step="1" ${topic ? 'placeholder="Optional"' : 'required value="30"'}></div>
      <div class="field"><label for="meeting-topic">Topic (optional)</label>
        <input id="meeting-topic" name="topic" maxlength="160" placeholder="What are you studying?"></div>
      <div class="field"><label for="meeting-nickname">Nickname (optional)</label>
        <input id="meeting-nickname" name="nickname" maxlength="32" minlength="2" placeholder="Use a nickname" autocomplete="off"></div>
      <button class="primary" type="submit">Create room</button>
    </form></section>`;
  return `<section id="meeting-workspace"><h1>Study Rooms</h1>
    <p>Invite up to 11 friends to a private study room. Rooms close when the timer ends or after two hours.</p>
    <p id="meetings-service-status" class="notice" role="status">Checking availability…</p>
    <p id="meeting-error" role="alert">${esc(roomNotice)}</p>
    <div class="two-col">${invite ? join + create : create + join}</div>
    <p class="notice">Keep invitations private. Avoid full names and contact details. Leave before sharing this device.</p>
    </section>`;
}
function meetingRoomHtml(room) {
  const silent = room.mode === 'silent';
  const differentInvite = queryValue('room') && queryValue('room') !== room.code;
  return `<section class="panel active-room">
    <div class="section-head"><div><p class="overline">${silent ? 'Silent Study' : 'Discussion'} · ${room.host ? 'Host' : 'Participant'}</p>
      <h1>${esc(room.topic)}</h1></div>
      <button class="secondary" id="leave-meeting">${room.host ? 'End room' : 'Leave room'}</button></div>
    ${differentInvite ? '<p class="notice">Leave your current room to use the other invitation.</p>' : ''}
    ${
      room.durationMinutes
        ? `<div class="shared-countdown">
      <span role="timer" aria-label="Room time remaining" id="room-remaining"></span>
      <span>${room.durationMinutes} min · shared timer</span>
      <progress aria-label="Session elapsed" id="room-progress" max="${room.durationMinutes * 60000}" value="0"></progress>
    </div>`
        : `<p>Closes at ${esc(new Date(room.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))}</p>`
    }
    <div class="room-invite"><label for="room-code">Invite code</label>
      <input id="room-code" readonly value="${esc(room.code)}" autocomplete="off">
      <button class="small-button" id="copy-meeting-invite">Copy invite link</button></div>
    <p class="notice">Share only with invited friends. This tab remembers your access until you leave or the room ends.</p>
    <h2 id="room-count">Participants</h2><div id="meeting-people" class="tag-list"></div>
    ${
      silent
        ? `<div class="private-audio"><h2>Sound</h2><p>Only you hear your sound.</p>${roomSoundControls()}</div>`
        : `<div id="meeting-messages" class="meeting-messages" role="log" aria-live="polite" aria-label="Study-room messages"></div>
      <form id="meeting-message"><label for="meeting-text">Message</label>
        <textarea id="meeting-text" name="text" rows="3" maxlength="1200" required placeholder="Share a question or explain your reasoning"></textarea>
        <button class="primary" type="submit">Send</button></form>
      ${room.host ? '<button class="secondary" id="room-reports">Review reports</button><div id="room-report-list" role="status"></div>' : ''}
      <details><summary>Optional voice or video</summary>
        <p>Jitsi is separate. The first moderator must sign in. Camera and microphone use are optional. Ending this room does not close Jitsi.</p>
        <a class="secondary" href="https://meet.jit.si/Guardian-${esc(room.externalId)}" target="_blank" rel="noopener noreferrer">Open Jitsi</a>
      </details>`
    }
    <p class="notice">Keep personal details private. ${silent ? 'Hosts can remove participants.' : 'Report messages to the host. Reports may be retained for a day.'} Leave and tell a trusted adult if you feel unsafe.</p>
  </section>`;
}
function cancelRoomUpdates() {
  clearTimeout(meetingTimer);
  clearTimeout(roomClock);
  meetingTimer = roomClock = null;
  roomRequest?.abort();
  roomRequest = null;
}
function stopMeetingPolling() {
  cancelRoomUpdates();
  if (meetingState?.mode === 'silent') stopRoomSound();
}
function resetRoom(notice) {
  stopMeetingPolling();
  meetingState = null;
  meetingMessages = [];
  meetingCursor = 0;
  keepRoom(null);
  roomNotice = notice;
  if (inStudyRooms()) render();
}
function roomError(message, focus = false) {
  const target = document.querySelector('#meeting-error');
  if (target) {
    target.textContent = message;
    if (focus) target.scrollIntoView({ block: 'nearest' });
  }
}
async function mountMeetings() {
  meetingState ||= savedRoom();
  if (meetingState) return pollMeeting();
  const topic = selectedStudyTopic();
  if (topic) document.querySelector('#meeting-topic').value = ('Discuss ' + topic.title).slice(0, 160);
  return checkRoomAvailability();
}
async function checkRoomAvailability() {
  const status = document.querySelector('#meetings-service-status');
  const session = await getGuardianSession(true);
  if (!status || !status.isConnected) return;
  status.textContent = session.meetingsReady ? '' : 'Rooms need the connected online app.';
  status.hidden = !!session.meetingsReady;
  for (const b of document.querySelectorAll('#meeting-workspace button[type="submit"]'))
    b.disabled = !session.meetingsReady;
}
function tickRoom() {
  clearTimeout(roomClock);
  const room = meetingState;
  if (!room?.expiresAt || !inStudyRooms()) return;
  const left = room.expiresAt - (Date.now() + room.clockOffset);
  if (left <= 0) return resetRoom('Room ended.');
  const counter = document.querySelector('#room-remaining');
  if (counter) {
    const seconds = Math.ceil(left / 1000);
    counter.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    document.querySelector('#room-progress').value = room.durationMinutes * 60000 - left;
  }
  roomClock = setTimeout(tickRoom, counter && !document.hidden ? Math.min(1000, left) : left);
}
function drawParticipants(data) {
  const count = document.querySelector('#room-count');
  count.textContent = 'Participants (' + data.people.length + '/12)';
  const people = document.querySelector('#meeting-people');
  const html = data.people
    .map(
      (p) => `<span class="chip">${esc(p.nickname)}${p.host ? ' · host' : ''}${p.own ? ' · you' : ''}
    ${data.host && !p.own ? `<button class="text-button" aria-label="Remove ${esc(p.nickname)}" data-remove-member="${esc(p.id)}">Remove</button>` : ''}</span>`,
    )
    .join('');
  if (people.lastRoster !== html) {
    people.innerHTML = html;
    people.lastRoster = html;
  }
}
function drawMessages(data) {
  const log = document.querySelector('#meeting-messages');
  if (!log) return;
  const hidden = new Set(data.hiddenIds);
  const changed = data.messages.length || meetingMessages.some((m) => !m.hidden && hidden.has(m.id));
  if (log.childElementCount && !changed) return;
  meetingMessages = meetingMessages.map((m) => (hidden.has(m.id) ? { ...m, hidden: 1, body: null } : m));
  for (const m of data.messages) {
    if (m.id > meetingCursor) meetingMessages.push(m);
    meetingCursor = Math.max(meetingCursor, m.id);
  }
  meetingMessages = meetingMessages.slice(-120);
  const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
  log.innerHTML =
    meetingMessages
      .map(
        (m) => `<article class="meeting-message">
    <b>${esc(m.nickname)}${m.own ? ' · you' : ''}</b><p>${m.hidden ? 'Message hidden by host.' : esc(m.body || '')}</p>
    <div class="actions"><button class="text-button" data-report-message="${m.id}">Report</button>
    ${data.host && !m.hidden ? `<button class="text-button" data-hide-message="${m.id}">Hide</button>` : ''}</div>
    </article>`,
      )
      .join('') || '<p>What would you like to work through?</p>';
  if (atEnd) log.scrollTop = log.scrollHeight;
}
async function pollMeeting() {
  if (!meetingState || document.hidden || !inStudyRooms()) return;
  clearTimeout(meetingTimer);
  roomRequest?.abort();
  const current = meetingState;
  const controller = (roomRequest = new AbortController());
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const r = await fetch('/api/rooms/' + current.code + '?after=' + meetingCursor, {
      headers: { Authorization: 'Bearer ' + current.memberToken },
      cache: 'no-store',
      signal: controller.signal,
    });
    const data = await r.json();
    if (roomRequest !== controller || meetingState !== current || !inStudyRooms()) return;
    if ([401, 403, 404].includes(r.status)) return resetRoom(data.error || 'Room unavailable.');
    if (!r.ok || !['discussion', 'silent'].includes(data.mode)) throw Error();
    const first = !document.querySelector('.active-room');
    Object.assign(current, {
      topic: data.topic,
      mode: data.mode,
      host: data.host,
      externalId: data.externalId,
      startedAt: data.startedAt,
      expiresAt: data.expiresAt,
      durationMinutes: data.durationMinutes,
      clockOffset: data.serverNow - Date.now(),
    });
    if (first) document.querySelector('#meeting-workspace').innerHTML = meetingRoomHtml(current);
    drawParticipants(data);
    drawMessages(data);
    roomError('');
    tickRoom();
  } catch {
    if (roomRequest === controller) roomError('Connection lost. Retrying…');
  } finally {
    clearTimeout(timeout);
    if (roomRequest === controller) {
      roomRequest = null;
      if (!document.hidden && inStudyRooms() && current === meetingState)
        meetingTimer = setTimeout(pollMeeting, current.mode === 'silent' ? 6000 : 3500);
    }
  }
}
window.addEventListener('online', () => {
  if (inStudyRooms()) meetingState ? pollMeeting() : checkRoomAvailability();
});
document.addEventListener('visibilitychange', () => {
  if (!inStudyRooms() || !meetingState) return;
  if (document.hidden) {
    cancelRoomUpdates();
    tickRoom();
  } else pollMeeting();
});
document.addEventListener('change', (e) => {
  if (e.target.name !== 'mode' || e.target.form?.id !== 'meeting-create') return;
  const duration = document.querySelector('#room-duration');
  duration.required = e.target.value === 'silent';
  duration.placeholder = duration.required ? '' : 'Optional';
  document.querySelector('#duration-optional').textContent = duration.required ? '' : '(optional)';
  if (duration.required && !duration.value) duration.value = '30';
});
function invitationCode(raw) {
  const input = raw.trim();
  const code = input.match(/#meetings\?room=([a-f0-9]{32})$/i)?.[1] || input;
  if (!/^[a-f0-9]{32}$/i.test(code)) throw Error('Enter a valid room invite.');
  return code.toLowerCase();
}
document.addEventListener('submit', async (e) => {
  const form = e.target;
  if (!['meeting-create', 'meeting-join', 'meeting-message'].includes(form.id)) return;
  e.preventDefault();
  if (meetingBusy) return;
  const button = form.querySelector('button[type=submit]'),
    fd = new FormData(form);
  meetingBusy = button.disabled = true;
  roomError('');
  try {
    if (form.id === 'meeting-message') {
      const current = meetingState;
      await servicePost(
        '/api/rooms/' + current.code + '/messages',
        { text: fd.get('text') },
        current.memberToken,
      );
      if (meetingState !== current) return;
      form.reset();
      await pollMeeting();
    } else {
      const nickname = fd.get('nickname');
      const room =
        form.id === 'meeting-create'
          ? await servicePost('/api/rooms', {
              topic: fd.get('topic'),
              subject: selectedStudyTopic()?.subject || '',
              nickname,
              mode: fd.get('mode'),
              durationMinutes: fd.get('minutes') ? Number(fd.get('minutes')) : null,
            })
          : await servicePost('/api/rooms/' + invitationCode(fd.get('code')) + '/join', { nickname });
      meetingState = room;
      meetingMessages = [];
      meetingCursor = 0;
      roomNotice = '';
      keepRoom(room);
      if (inStudyRooms()) render();
    }
  } catch (error) {
    roomError(error.message, true);
  } finally {
    button.disabled = false;
    meetingBusy = false;
  }
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'),
    room = meetingState;
  if (!b || !room || !inStudyRooms()) return;
  const base = '/api/rooms/' + room.code + '/';
  const post = (action, data = {}) => servicePost(base + action, data, room.memberToken);
  try {
    if (b.id === 'forget-room')
      return resetRoom('Access removed from this tab. The room will expire automatically.');
    if (b.id === 'copy-meeting-invite') {
      try {
        await navigator.clipboard.writeText(location.origin + '/#meetings?room=' + room.code);
        toast('Invite link copied.');
      } catch {
        document.querySelector('#room-code')?.select();
        toast('Copy the selected code.');
      }
    }
    if (b.id === 'leave-meeting') {
      b.disabled = true;
      try {
        await post(room.host ? 'end' : 'leave');
      } catch {
        if (meetingState === room)
          return resetRoom('Disconnected locally. The server could not confirm your exit.');
      }
      if (meetingState === room) resetRoom(room.host ? 'Room ended.' : 'You left the room.');
    }
    if (b.dataset.reportMessage) {
      await post('report', {
        messageId: Number(b.dataset.reportMessage),
        reason: 'Student reported a problem',
      });
      toast('Report sent to the host.');
    }
    if (b.dataset.hideMessage) {
      await post('hide', { messageId: Number(b.dataset.hideMessage) });
      if (meetingState === room) await pollMeeting();
    }
    if (b.dataset.removeMember) {
      await post('remove', { memberId: b.dataset.removeMember });
      if (meetingState === room) await pollMeeting();
    }
    if (b.id === 'room-reports') {
      const r = await fetch(base + 'reports', {
        headers: { Authorization: 'Bearer ' + room.memberToken },
        cache: 'no-store',
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      if (meetingState !== room || !inStudyRooms()) return;
      document.querySelector('#room-report-list').innerHTML =
        data.reports.map((x) => `<p>Message ${Number(x.message_id)} · ${esc(x.reason)}</p>`).join('') ||
        '<p>No reports.</p>';
    }
  } catch (error) {
    toast(error.message);
    b.disabled = false;
  }
});
