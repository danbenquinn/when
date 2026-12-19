/* Shared by the laptop (index.html) and phones (play.html): networking, sounds, small helpers.

   NETWORK. The laptop is the referee. It keeps the whole game and broadcasts a public "state"
   (which screen, who's in, who has submitted) over a Supabase Realtime broadcast channel named
   for the room code, re-sending it every 1.5 s so a phone that wakes up or reloads catches up.
   Phones send small messages (join, draft, submit, cmd) and resend until the state shows the
   laptop got them. Photos and their dates never leave the laptop.
   With ?mock=1 the same messages go over a BroadcastChannel instead, so laptop and "phones"
   can be browser tabs on one computer with no network at all. */
(function (root) {
  'use strict';
  const SUPABASE_URL = 'https://rdbacwwbeyeqdkswwvjt.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_IQNxMMynit0aWtOS3tjiRQ_h5sNo159';
  const params = new URLSearchParams(location.search);
  const MOCK = params.get('mock') === '1' || location.protocol === 'file:';

  function makeNet(room, onMsg, role) {
    const name = 'when-' + room;
    if (MOCK) {
      /* Test mode. Test phones are windows the laptop page opened, so the two talk directly
         (window.opener / postMessage), which works even for pages opened straight from a file.
         A BroadcastChannel runs alongside for test phones opened some other way. Repeats are harmless. */
      let bc = null;
      try { bc = new BroadcastChannel(name); bc.onmessage = e => onMsg(e.data); } catch (e) {}
      const kids = [];
      root.addEventListener('message', e => {
        const d = e.data; if (!d || d.__when !== name) return;
        if (role === 'host' && e.source && !kids.includes(e.source)) kids.push(e.source);
        onMsg(d.m);
      });
      const send = m => {
        if (bc) try { bc.postMessage(m); } catch (e) {}
        const env = { __when: name, m };
        if (role === 'host') kids.forEach(w => { try { w.postMessage(env, '*'); } catch (e) {} });
        else if (root.opener) try { root.opener.postMessage(env, '*'); } catch (e) {}
      };
      return { mock: true, send, ready: Promise.resolve() };
    }
    const sb = root.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    const ch = sb.channel(name, { config: { broadcast: { self: false } } });
    ch.on('broadcast', { event: 'm' }, ({ payload }) => onMsg(payload));
    let up = false, queue = [];
    const ready = new Promise(res => ch.subscribe(st => {
      if (st === 'SUBSCRIBED') { up = true; queue.forEach(m => ch.send({ type: 'broadcast', event: 'm', payload: m })); queue = []; res(); }
    }));
    return {
      mock: false, ready,
      send: m => { if (up) ch.send({ type: 'broadcast', event: 'm', payload: m }); else queue.push(m); }
    };
  }

  /* ---- Sounds, all made in the browser ---- */
  let ctx = null;
  function ac() {
    if (!ctx) { const C = root.AudioContext || root.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, t0, dur, vol, type) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, c.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol, c.currentTime + t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(g).connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05);
  }
  function noise(t0, dur, vol, hp) {
    const c = ac(); if (!c) return;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = hp ? 'highpass' : 'bandpass'; f.frequency.value = hp || 900;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + t0);
  }
  const SFX = {
    unlock: () => ac(),
    bells() { [0, 0.07, 0.14, 0.21].forEach((t, i) => tone(2093 + (i % 2) * 300, t, 0.25, 0.04, 'triangle')); },
    join()  { tone(784, 0, 0.18, 0.08); tone(1175, 0.09, 0.3, 0.07); SFX.bells(); },
    tick()  { tone(1400, 0, 0.05, 0.05, 'square'); },
    beep()  { tone(660, 0, 0.15, 0.08); },
    go()    { tone(988, 0, 0.35, 0.1); },
    whoosh(){ noise(0, 0.35, 0.05, 2500); },
    plop()  { tone(520, 0, 0.12, 0.06); tone(390, 0.04, 0.12, 0.05); },
    chime() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, i * 0.06, 0.8, 0.06, 'triangle')); },
    drumroll(sec) {
      const n = Math.floor(sec * 22);
      for (let i = 0; i < n; i++) { const p = i / n; noise(i / 22, 0.08, 0.05 + 0.15 * p, 0); }
    },
    cymbal() { noise(0, 1.6, 0.25, 5000); tone(130, 0, 0.5, 0.25, 'sine'); }
  };

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const YEAR_MIN = 1980, YEAR_MAX = 2026;
  function uid() { return Math.random().toString(36).slice(2, 10); }
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }

  root.WHEN = { makeNet, SFX, MONTHS, YEAR_MIN, YEAR_MAX, uid, esc, MOCK, params };
})(window);
