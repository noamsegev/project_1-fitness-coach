/* ---------- Google Calendar ----------
   Talks to Google Calendar straight from the phone. There is no server: Google's sign-in library
   ("Google Identity Services") gives the app a short-lived pass (an access token, about 1 hour) after
   you approve it. The pass stays on this phone. Your Google password never reaches the app.

   What the app may do (the "scopes" you approve):
   - see your calendar list and read your events, to find free time. Event names in any language are fine.
   - create its own "Training" calendar and add, move or delete events in it.
   It can't change or delete anything in your other calendars, and it only ever touches events it made
   itself (marked with a hidden "coach" tag).

   The pure helpers (freeSlot, diffEvents) have no Google calls, so they can be tested on their own. */
(function () {
  const API = 'https://www.googleapis.com/calendar/v3';
  const SCOPES = [
    'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
    'https://www.googleapis.com/auth/calendar.events.readonly',
    'https://www.googleapis.com/auth/calendar.app.created',
  ].join(' ');
  const TOKEN_KEY = 'coach.gtoken';
  let token = null, tokenClient = null, gisLoading = null;

  try { const t = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null'); if (t && t.exp > Date.now() + 60e3) token = t; } catch (_) {}

  function loadGIS() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    if (gisLoading) return gisLoading;
    gisLoading = new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = () => ok(); s.onerror = () => { gisLoading = null; fail(new Error('Couldn\'t reach Google. Check the internet connection.')); };
      document.head.appendChild(s);
    });
    return gisLoading;
  }

  const connected = () => !!(token && token.exp > Date.now() + 60e3);

  // Ask Google for a pass. `interactive` must come from a tap the first time (Safari blocks pop-ups otherwise).
  async function signIn(clientId, interactive) {
    if (!clientId) throw new Error('Add your Google Client ID first.');
    await loadGIS();
    return new Promise((ok, fail) => {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId, scope: SCOPES,
        callback: r => {
          if (r.error) return fail(new Error(r.error === 'access_denied' ? 'Google access wasn\'t allowed.' : 'Google sign-in failed: ' + r.error));
          if (!google.accounts.oauth2.hasGrantedAllScopes(r, ...SCOPES.split(' '))) return fail(new Error('Please tick every box on Google\'s screen, so the app can read free time and write workouts.'));
          token = { v: r.access_token, exp: Date.now() + (r.expires_in || 3600) * 1000 };
          try { localStorage.setItem(TOKEN_KEY, JSON.stringify(token)); } catch (_) {}
          ok();
        },
        error_callback: e => fail(new Error(e && e.type === 'popup_closed' ? 'The Google window was closed before finishing.' : 'Google sign-in didn\'t open. Allow pop-ups for this site and try again.')),
      });
      tokenClient.requestAccessToken({ prompt: interactive ? 'consent' : '' });
    });
  }

  function signOut() {
    if (token && window.google && google.accounts) try { google.accounts.oauth2.revoke(token.v, () => {}); } catch (_) {}
    token = null; try { localStorage.removeItem(TOKEN_KEY); } catch (_) {}
  }

  async function api(path, opts = {}) {
    if (!connected()) { const e = new Error('Google sign-in has expired. Tap Connect again.'); e.code = 'auth'; throw e; }
    const r = await fetch(API + path, { ...opts, headers: { Authorization: 'Bearer ' + token.v, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
    if (r.status === 401) { signOut(); const e = new Error('Google sign-in has expired. Tap Connect again.'); e.code = 'auth'; throw e; }
    if (r.status === 204) return null;
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error('Google Calendar: ' + ((j && j.error && j.error.message) || r.status));
    return j;
  }

  async function calendars() {
    const j = await api('/users/me/calendarList?minAccessRole=reader&maxResults=250');
    return (j.items || []).map(c => ({ id: c.id, name: c.summaryOverride || c.summary, primary: !!c.primary, mine: c.accessRole === 'owner', color: c.backgroundColor }));
  }

  // The app's own calendar. Found by name among calendars the app can write to; made if missing.
  async function trainingCalendar(name, knownId) {
    if (knownId) { try { await api('/calendars/' + encodeURIComponent(knownId)); return knownId; } catch (_) {} }
    const c = await api('/calendars', { method: 'POST', body: JSON.stringify({ summary: name || 'Training', description: 'Workouts planned by the Coach app. Move them freely: the app reads the new time.', timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }) });
    return c.id;
  }

  // Events in [fromIso, toIso) dates (YYYY-MM-DD), local time. Returns {start,end} as "YYYY-MM-DDTHH:MM" strings.
  async function events(calId, fromIso, toIso, onlyMine) {
    const q = new URLSearchParams({ singleEvents: 'true', orderBy: 'startTime', maxResults: '250',
      timeMin: new Date(fromIso + 'T00:00').toISOString(), timeMax: new Date(toIso + 'T00:00').toISOString() });
    if (onlyMine) q.set('privateExtendedProperty', 'coach=1');
    const j = await api('/calendars/' + encodeURIComponent(calId) + '/events?' + q);
    return (j.items || []).filter(e => e.status !== 'cancelled').map(e => ({
      id: e.id, title: e.summary || '(busy)', allDay: !!(e.start && e.start.date),
      start: local(e.start), end: local(e.end), free: e.transparency === 'transparent',
      key: e.extendedProperties && e.extendedProperties.private && e.extendedProperties.private.coachKey || null,
    }));
  }
  function local(t) { if (!t) return ''; if (t.date) return t.date + 'T00:00'; const d = new Date(t.dateTime); const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }

  const toMin = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const toHHMM = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  /* Find a free slot on one day. busy: [{start,end}] as "YYYY-MM-DDTHH:MM" (other days are ignored).
     win: {start:'06:00', end:'21:30', gap:30, prefer:'07:00'|null, notBefore:'HH:MM'|null}.
     Picks the free slot closest to `prefer` (or the earliest). Returns 'HH:MM' or null. */
  function freeSlot(day, minutes, busy, win) {
    const gap = win.gap || 0, lo = Math.max(toMin(win.start), win.notBefore ? toMin(win.notBefore) : 0), hi = toMin(win.end);
    const blocks = busy.filter(b => !b.allDay && !b.free && b.start.slice(0, 10) <= day && b.end.slice(0, 10) >= day)
      .map(b => [b.start.slice(0, 10) < day ? 0 : toMin(b.start.slice(11)) - gap, b.end.slice(0, 10) > day ? 1440 : toMin(b.end.slice(11)) + gap])
      .sort((a, b) => a[0] - b[0]);
    const free = []; let t = lo;
    for (const [s, e] of blocks) { if (s > t) free.push([t, Math.min(s, hi)]); t = Math.max(t, e); if (t >= hi) break; }
    if (t < hi) free.push([t, hi]);
    const fits = free.filter(([s, e]) => e - s >= minutes);
    if (!fits.length) return null;
    const want = win.prefer ? toMin(win.prefer) : lo;
    let best = null, bestD = Infinity, bestS = 0, bestE = 0;
    for (const [s, e] of fits) { const at = Math.min(Math.max(want, s), e - minutes), d = Math.abs(at - want); if (d < bestD) { bestD = d; best = at; bestS = s; bestE = e; } }
    const up = Math.ceil(best / 5) * 5, down = Math.floor(best / 5) * 5; // tidy times, still inside the free gap
    best = up + minutes <= bestE ? up : down >= bestS ? down : best;
    return toHHMM(best);
  }

  /* Compare what the plan wants with what is in the Training calendar.
     want: [{key, date, start, end, title, desc}], have: events() with onlyMine.
     Returns {create, update, remove, moved}. `moved` lists events you dragged to a new time in Google
     Calendar: the app keeps your time instead of moving them back. */
  function diffEvents(want, have, known) {
    const byKey = new Map(have.filter(e => e.key).map(e => [e.key, e]));
    const create = [], update = [], moved = [];
    for (const w of want) {
      const h = byKey.get(w.key); byKey.delete(w.key);
      if (!h) { create.push(w); continue; }
      const k = known && known[w.key];
      if (k && (h.start !== k.start || h.end !== k.end)) { moved.push({ key: w.key, start: h.start, end: h.end }); continue; }
      if (h.start !== w.date + 'T' + w.start || h.end !== w.date + 'T' + w.end || h.title !== w.title) update.push({ ...w, id: h.id });
    }
    return { create, update, remove: [...byKey.values()], moved };
  }

  function body(w) {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return JSON.stringify({ summary: w.title, description: w.desc || '', start: { dateTime: w.date + 'T' + w.start + ':00', timeZone: tz }, end: { dateTime: w.date + 'T' + w.end + ':00', timeZone: tz },
      reminders: { useDefault: false, overrides: w.remind ? [{ method: 'popup', minutes: w.remind }] : [] },
      extendedProperties: { private: { coach: '1', coachKey: w.key } } });
  }
  async function apply(calId, d) {
    const p = '/calendars/' + encodeURIComponent(calId) + '/events';
    for (const w of d.create) await api(p, { method: 'POST', body: body(w) });
    for (const w of d.update) await api(p + '/' + encodeURIComponent(w.id), { method: 'PUT', body: body(w) });
    for (const e of d.remove) await api(p + '/' + encodeURIComponent(e.id), { method: 'DELETE' });
  }

  // "Move it": opens Google Calendar on that day.
  const dayUrl = iso => { const [y, m, d] = iso.split('-').map(Number); return `https://calendar.google.com/calendar/r/day/${y}/${m}/${d}`; };

  window.GCal = { signIn, signOut, connected, calendars, trainingCalendar, events, freeSlot, diffEvents, apply, dayUrl, toMin, toHHMM };
})();
