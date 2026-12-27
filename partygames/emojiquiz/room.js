/* Bollywood Emoji Quiz — game room.
   The big screen (host) shows a 4-letter code; players join on their phones and tap one of four titles.
   Live sync uses Firebase Realtime Database. Its web settings come from /api/party-config,
   which reads them from the site's Vercel environment variables (see partygames/README.md).
   For testing without Firebase, add ?backend=local to the address: rooms then work only
   between tabs of the same browser. */
window.EQRoom = (() => {
  const ROOT = 'emojiQuizRooms';
  const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';           // no I or O, easy to read out
  const SPEED_BONUS = [5, 3, 1];                         // first three correct answers
  const FIREBASE = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const QR_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
  const E = () => window.EQ;
  let db = null, subs = [];

  const off = () => { subs.forEach(f => { try { f(); } catch (e) {} }); subs = []; };
  const loadScript = src => new Promise((ok, fail) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.appendChild(s);
  });

  /* ── storage backends ── */
  function localBackend() {
    const KEY = 'eq-local-db', ch = 'BroadcastChannel' in window ? new BroadcastChannel('eq-local-db') : null;
    const listeners = new Set();
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
    const at = (tree, path) => path.split('/').reduce((o, k) => (o == null ? undefined : o[k]), tree);
    const write = (path, fn) => {
      const tree = read(), keys = path.split('/'); let o = tree;
      keys.slice(0, -1).forEach(k => { if (typeof o[k] !== 'object' || o[k] === null) o[k] = {}; o = o[k]; });
      fn(o, keys[keys.length - 1]);
      localStorage.setItem(KEY, JSON.stringify(tree));
      ch && ch.postMessage(1); fire();
    };
    const fire = () => { const t = read(); listeners.forEach(l => l.cb(at(t, l.path) ?? null)); };
    ch && (ch.onmessage = fire);
    window.addEventListener('storage', e => { if (e.key === KEY) fire(); });
    return {
      on(path, cb) { const l = { path, cb }; listeners.add(l); cb(at(read(), path) ?? null); return () => listeners.delete(l); },
      async get(path) { return at(read(), path) ?? null; },
      async set(path, v) { write(path, (o, k) => { if (v === null) delete o[k]; else o[k] = JSON.parse(JSON.stringify(v)); }); },
      async update(path, obj) { for (const [k, v] of Object.entries(obj)) await this.set(path + '/' + k, v); }
    };
  }
  async function firebaseBackend() {
    const r = await fetch('/api/party-config', { cache: 'no-store' });
    const cfg = r.ok ? await r.json() : null;
    if (!cfg || !cfg.apiKey || !cfg.databaseURL) throw new Error('not-configured');
    await loadScript(FIREBASE + 'firebase-app-compat.js');
    await loadScript(FIREBASE + 'firebase-database-compat.js');
    const app = window.firebase.apps.length ? window.firebase.app() : window.firebase.initializeApp(cfg);
    const fdb = window.firebase.database(app);
    return {
      on(path, cb) { const ref = fdb.ref(path), h = s => cb(s.val()); ref.on('value', h); return () => ref.off('value', h); },
      async get(path) { return (await fdb.ref(path).get()).val(); },
      set: (path, v) => fdb.ref(path).set(v),
      update: (path, obj) => fdb.ref(path).update(obj)
    };
  }
  async function backend() {
    if (db) return db;
    if (window.EQRoomBackend) return (db = window.EQRoomBackend);   // used by automated tests
    db = new URLSearchParams(location.search).get('backend') === 'local' ? localBackend() : await firebaseBackend();
    return db;
  }
  function notReady(err) {
    const E_ = E();
    E_.show(`
      <div class="phone-wrap"><div class="big-msg">
        <div class="em">🔌</div>
        <h2>The game room isn't switched on yet</h2>
        <p class="muted">${err && err.message === 'not-configured'
          ? 'This site still needs its live database connected. Host mode and Solo work now.'
          : "Couldn't reach the game room service. Check the internet connection and try again."}</p>
        <a class="btn primary" href="/partygames/emojiquiz/">Back to the quiz</a>
      </div></div>`);
  }

  /* ════════ Big screen (host) ════════ */
  let H = null;
  async function host(settings, qs) {
    off();
    try { await backend(); } catch (e) { return notReady(e); }
    let code = '';
    for (let tries = 0; tries < 8; tries++) {
      code = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
      const existing = await db.get(`${ROOT}/${code}/createdAt`);
      if (!existing) break;
    }
    H = { code, settings, qs, i: 0, players: {}, answers: {}, arrivals: [], hint: false, opts: [], revealed: false, missed: [] };
    await db.set(`${ROOT}/${code}`, {
      createdAt: Date.now(),
      settings: { cat: settings.cat, timer: settings.timer, total: qs.length },
      state: { phase: 'lobby', i: 0, total: qs.length }
    });
    subs.push(db.on(`${ROOT}/${code}/players`, p => { H.players = p || {}; paintPlayers(); }));
    lobby();
  }
  const path = p => `${ROOT}/${H.code}/${p}`;
  const playerCount = () => Object.keys(H.players).length;
  const joinURL = () => `${location.origin}${location.pathname}?join=${H.code}`;

  function lobby() {
    const E_ = E();
    E_.show(`
      <h2 class="screen-title">Join the game room</h2>
      <div class="lobby">
        <div class="joinbox">
          <p class="muted">On your phone, open</p>
          <p class="joinurl">${E_.esc(location.host.replace(/^www\./, '') + '/partygames')}</p>
          <p class="muted">tap Join and type the code</p>
          <div class="code" aria-label="Room code">${H.code}</div>
          <div id="qr" hidden></div>
          <p class="small">or scan to join</p>
        </div>
        <div class="players">
          <span class="field-label" id="pCount">Players</span>
          <div class="plist" id="plist"></div>
          <button class="btn primary block" id="startBtn" disabled style="min-height:56px;font-size:18px;margin-top:8px">Start the game</button>
          <p class="small">${H.qs.length} questions · ${H.settings.cat === 'mixed' ? 'films and songs' : H.settings.cat === 'movie' ? 'films' : 'songs'}${H.settings.timer ? ` · ${H.settings.timer} seconds each` : ''}. Players type the title, or open four options for half the points. Fastest right answers earn a bonus.</p>
        </div>
      </div>`, e => { if ((e.key === ' ' || e.key === 'Enter') && playerCount()) { question(0); return true; } });
    document.getElementById('startBtn').onclick = () => question(0);
    paintPlayers();
    loadScript(QR_LIB).then(() => {
      const box = document.getElementById('qr'); if (!box || !window.QRCode) return;
      new window.QRCode(box, { text: joinURL(), width: 200, height: 200, correctLevel: window.QRCode.CorrectLevel.M });
      box.hidden = false;
    }).catch(() => {});
  }
  function paintPlayers() {
    const list = document.getElementById('plist'), E_ = E();
    const names = Object.values(H.players).map(p => p.name);
    if (list) list.innerHTML = names.length ? names.map(n => `<span>${E_.esc(n)}</span>`).join('') : '<span class="empty">Waiting for players…</span>';
    const c = document.getElementById('pCount'); if (c) c.textContent = names.length ? `Players (${names.length})` : 'Players';
    const b = document.getElementById('startBtn'); if (b) b.disabled = !names.length;
    paintAnswered();
  }

  async function question(i) {
    const E_ = E(), q = H.qs[i];
    H.i = i; H.hint = false; H.revealed = false; H.arrivals = []; H.opts = E_.optionsFor(q);
    E_.markPlayed(q.id);
    await db.set(path('state'), { phase: 'question', i, total: H.qs.length, qid: q.id, opts: H.opts, hint: false, cat: q.cat });
    E_.show(`
      <div class="qbar">
        <span>Question ${i + 1} of ${H.qs.length} · <span class="cat">${E_.catLabel(q)}</span> · code <b>${H.code}</b></span>
        <span class="timer" id="timer" hidden></span>
      </div>
      <div class="timebar" id="timebar" hidden><i></i></div>
      <div class="clue">${E_.clueHTML(q.clue)}</div>
      <div id="hintArea"></div>
      <p class="answered">Type the title on your phone, or tap Show options there for half the points.</p>
      <p class="answered" id="answered"></p>
      <div class="controls">
        <button class="btn" id="hintBtn">💡 Hint <small class="cost">halves points</small></button>
        <button class="btn primary" id="revealBtn">Show answer</button>
      </div>
      <p class="keys"><kbd>H</kbd> hint · <kbd>Space</kbd> show answer · <kbd>F</kbd> full screen</p>`,
      e => {
        if (e.key === 'h' || e.key === 'H') { hint(); return true; }
        if (e.key === ' ' || e.key === 'Enter') { reveal(); return true; }
      });
    document.getElementById('hintBtn').onclick = hint;
    document.getElementById('revealBtn').onclick = reveal;
    off(); // keep players listener, re-add below
    subs.push(db.on(path('players'), p => { H.players = p || {}; paintAnswered(); }));
    subs.push(db.on(path(`answers/${i}`), a => onAnswers(a || {})));
    E_.timer.start(H.settings.timer, reveal);
  }
  function onAnswers(a) {
    if (H.revealed) return;
    for (const [pid, v] of Object.entries(a)) {
      if (H.arrivals.some(x => x.pid === pid) || !v) continue;
      if (Number.isInteger(v.c) || (typeof v.t === 'string' && v.t.trim())) H.arrivals.push({ pid, c: Number.isInteger(v.c) ? v.c : null, t: v.t || '', o: !!v.o, hint: H.hint });
    }
    paintAnswered();
    if (playerCount() && H.arrivals.length >= playerCount()) setTimeout(() => { if (!H.revealed) reveal(); }, 900);
  }
  function paintAnswered() {
    const el = document.getElementById('answered');
    if (el && H) el.innerHTML = `<b>${H.arrivals.length}</b> of ${playerCount()} answered`;
  }
  async function hint() {
    if (H.hint || H.revealed) return;
    H.hint = true;
    const q = H.qs[H.i], E_ = E();
    document.getElementById('hintArea').innerHTML = `<div class="hintbox">💡 ${E_.esc(q.hint)}${q.cat === 'song' ? ` · <b>${E_.esc(q.film)}</b> (${q.year})` : ` · <b>${q.year}</b>`}</div>`;
    document.getElementById('hintBtn').disabled = true;
    await db.update(path('state'), { hint: true });
  }
  async function reveal() {
    if (H.revealed) return;
    H.revealed = true;
    const E_ = E(), q = H.qs[H.i], right = H.opts.indexOf(q.answer);
    const isRight = a => a.c != null ? a.c === right : E_.titleMatch(a.t, q.answer);
    E_.timer.stop();
    // Score: 20 for right, halved if the hint was showing and halved again if that player opened the options,
    // plus a bonus for the first three right answers.
    let rank = 0; const got = [], upd = {};
    for (const a of H.arrivals) {
      const p = H.players[a.pid]; if (!p) continue;
      const ok = isRight(a);
      const pts = ok ? E_.worth(a.hint, a.o) + (SPEED_BONUS[rank] || 0) : 0;
      if (ok) { rank++; got.push({ name: p.name, pts }); }
      upd[`players/${a.pid}/score`] = (p.score || 0) + pts;
      upd[`players/${a.pid}/last`] = { i: H.i, ok, pts };
    }
    if (!got.length) H.missed.push(q.id);
    upd.state = { phase: 'reveal', i: H.i, total: H.qs.length, qid: q.id, opts: H.opts, right, answer: q.answer, meta: E_.metaText(q), cat: q.cat };
    await db.update(`${ROOT}/${H.code}`, upd);
    const last = H.i + 1 >= H.qs.length;
    E_.show(`
      <div class="qbar"><span>Question ${H.i + 1} of ${H.qs.length} · <span class="cat">${E_.catLabel(q)}</span> · code <b>${H.code}</b></span></div>
      <div class="clue" style="flex:none;min-height:0">${E_.clueHTML(q.clue)}</div>
      <div class="answer"><div class="title">${E_.esc(q.answer)}</div><div class="meta">${E_.esc(E_.metaText(q))}</div></div>
      <div class="got">${got.length ? got.map(g => `<span>${E_.esc(g.name)} +${g.pts}</span>`).join('') : '<span class="none">Nobody got this one</span>'}</div>
      <div class="controls"><button class="btn primary" id="nextBtn">${last ? 'Final scores' : (H.i + 1) % E_.ROUND === 0 ? 'Scores so far' : 'Next question'}</button></div>
      <p class="keys"><kbd>Space</kbd> next</p>`,
      e => { if (e.key === ' ' || e.key === 'Enter') { next(); return true; } });
    document.getElementById('nextBtn').onclick = next;
  }
  function next() {
    const n = H.i + 1;
    if (n >= H.qs.length) return finish();
    if (n % E().ROUND === 0) return board(n);
    question(n);
  }
  const rows = () => Object.values(H.players).map(p => ({ name: p.name, score: p.score || 0 }));
  async function board(n) {
    const E_ = E();
    await db.update(path('state'), { phase: 'board' });
    E_.show(`
      <h2 class="screen-title">Scores so far</h2>
      <p class="lead muted">${n} of ${H.qs.length} done · code <b>${H.code}</b></p>
      ${E_.boardHTML(rows())}
      <div class="controls"><button class="btn primary" id="go">Next ${Math.min(E_.ROUND, H.qs.length - n)} questions</button></div>`,
      e => { if (e.key === ' ' || e.key === 'Enter') { question(n); return true; } });
    document.getElementById('go').onclick = () => question(n);
  }
  async function finish() {
    const E_ = E();
    off();
    await db.update(path('state'), { phase: 'end' });
    E_.show(`
      <div class="trophy">🏆</div>
      <h2 class="screen-title">${E_.winnerLine(rows())}</h2>
      ${E_.boardHTML(rows())}
      ${E_.missedHTML(H.missed)}
      <div class="controls"><a class="btn primary" href="/partygames/emojiquiz/">New game</a></div>`);
  }

  /* ════════ Player phone ════════ */
  let P = null;
  function join(prefill) {
    off();
    const E_ = E(), name = E_.store.get('eq-name', '');
    E_.show(`
      <div class="phone-wrap">
        <div><h1 style="font-size:40px">Join a game room</h1><p class="muted" style="margin-top:8px">Type the code on the big screen and the name you want to show.</p></div>
        <form id="joinForm" autocomplete="off" style="display:flex;flex-direction:column;gap:14px">
          <label><span class="field-label">Room code</span><input type="text" id="jCode" maxlength="4" value="${E_.esc(/^[A-Z]{4}$/.test(prefill) ? prefill : '')}" placeholder="ABCD" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:6px;font-weight:700;font-size:24px;text-align:center"/></label>
          <label><span class="field-label">Your name</span><input type="text" id="jName" maxlength="16" value="${E_.esc(name)}" placeholder="Name"/></label>
          <p class="notice" id="jErr" hidden></p>
          <button class="btn primary block" type="submit" style="min-height:56px;font-size:18px">Join</button>
        </form>
        <p class="small">Want to host instead? <a href="/partygames/emojiquiz/" style="color:var(--gold2);font-weight:600">Start a game</a></p>
      </div>`);
    const c = document.getElementById('jCode'), n = document.getElementById('jName'), err = document.getElementById('jErr');
    c.addEventListener('input', () => { c.value = c.value.toUpperCase().replace(/[^A-Z]/g, ''); });
    (c.value ? n : c).focus();
    document.getElementById('joinForm').onsubmit = async e => {
      e.preventDefault();
      const code = c.value.trim(), nm = n.value.trim().slice(0, 16);
      const fail = m => { err.textContent = m; err.hidden = false; };
      if (code.length !== 4) return fail('The code has 4 letters.');
      if (!nm) return fail('Add a name so the others know who you are.');
      try { await backend(); } catch (x) { return notReady(x); }
      const state = await db.get(`${ROOT}/${code}/state`);
      if (!state) return fail(`No game room with the code ${code}. Check the big screen.`);
      if (state.phase === 'end') return fail('That game has finished.');
      E_.store.set('eq-name', nm);
      const ids = E_.store.get('eq-pid', {}); const pid = ids[code] || Math.random().toString(36).slice(2, 10);
      ids[code] = pid; E_.store.set('eq-pid', ids);
      const existing = await db.get(`${ROOT}/${code}/players/${pid}`);
      await db.set(`${ROOT}/${code}/players/${pid}`, { name: nm, score: existing ? existing.score || 0 : 0, joinedAt: Date.now() });
      try { history.replaceState(null, '', `${location.pathname}?join=${code}${location.search.includes('backend=local') ? '&backend=local' : ''}`); } catch (x) {}
      play(code, pid, nm);
    };
  }
  function play(code, pid, name) {
    P = { code, pid, name, state: null, players: {}, picked: {}, optsOpen: {}, draft: {}, painted: null };
    const base = `${ROOT}/${code}`;
    subs.push(db.on(`${base}/state`, s => { P.state = s; paintPlayer(); }));
    subs.push(db.on(`${base}/players`, p => { P.players = p || {}; if (P.state && P.state.phase !== 'question') paintPlayer(); }));
  }
  function standing() {
    const all = Object.entries(P.players).map(([id, p]) => ({ id, score: p.score || 0 }));
    all.sort((a, b) => b.score - a.score);
    const me = P.players[P.pid] || {};
    const rank = all.findIndex(x => x.id === P.pid) + 1;
    return { score: me.score || 0, rank, of: all.length, last: me.last };
  }
  const youBar = st => `<div class="you"><span><b>${E().esc(P.name)}</b> · room ${P.code}</span><span>${st.score} pts${st.rank && st.score > 0 ? ` · ${ordinal(st.rank)} of ${st.of}` : ''}</span></div>`;
  const ordinal = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');

  function paintPlayer() {
    const E_ = E(), s = P.state, st = standing();
    if (!s) return E_.show(`<div class="phone-wrap"><div class="big-msg"><div class="em">🚪</div><h2>This game room has closed</h2><a class="btn primary" href="/partygames/emojiquiz/">Back to the quiz</a></div></div>`);
    if (s.phase === 'lobby') return E_.show(`<div class="phone-wrap">${youBar(st)}<div class="big-msg"><div class="em">🍿</div><h2>You're in, ${E_.esc(P.name)}!</h2><p class="muted">Watch the big screen. The game starts soon.</p></div></div>`);
    if (s.phase === 'question') return paintQuestion(s, st);
    if (s.phase === 'reveal') {
      const last = st.last && st.last.i === s.i ? st.last : null;
      const ok = last && last.ok;
      return E_.show(`
        <div class="phone-wrap">
          ${youBar(st)}
          <div class="big-msg">
            <div class="em">${ok ? '🎉' : last ? '😅' : '⏱️'}</div>
            <h2 class="${ok ? '' : ''}">${ok ? `Right! +${last.pts}` : last ? 'Not this time' : 'No answer this time'}</h2>
            <p class="muted">It was <b style="color:var(--gold2)">${E_.esc(s.answer)}</b><br>${E_.esc(s.meta || '')}</p>
          </div>
        </div>`);
    }
    if (s.phase === 'board') return E_.show(`<div class="phone-wrap">${youBar(st)}<div class="big-msg"><div class="em">📊</div><h2>You're ${ordinal(st.rank || st.of)} with ${st.score}</h2><p class="muted">Scores are on the big screen. More questions coming up.</p></div></div>`);
    if (s.phase === 'end') { off(); return E_.show(`<div class="phone-wrap">${youBar(st)}<div class="big-msg"><div class="em">${st.rank === 1 ? '🏆' : '🎬'}</div><h2>${st.rank === 1 ? 'You won!' : `You finished ${ordinal(st.rank)}`}</h2><p class="muted">${st.score} points. Thanks for playing!</p><a class="btn primary" href="/partygames/emojiquiz/">Play another game</a></div></div>`); }
  }
  // Phone question screen. Repaints only when the question changes, so typing isn't wiped.
  function paintQuestion(s, st) {
    const E_ = E(), q = E_.byId(s.qid);
    const mine = P.picked[s.i], open = !!P.optsOpen[s.i];
    const worth = E_.worth(!!s.hint, open);
    const hintHTML = s.hint && q ? `<div class="hintbox" style="font-size:16px">💡 ${E_.esc(q.hint)}</div>` : '';
    const key = `${s.i}|${open}|${mine ? 1 : 0}`;
    if (P.painted === key && document.getElementById('pq')) {
      document.getElementById('pHint').innerHTML = hintHTML;
      const w = document.getElementById('pWorth'); if (w) w.innerHTML = `Worth <b>${worth}</b> points`;
      return;
    }
    P.painted = key;
    let body;
    if (mine) {
      body = `<p class="feedback" style="color:var(--text2);font-size:18px">Locked in: <b style="color:var(--text)">${E_.esc(mine.text)}</b><br>Watch the big screen.</p>`;
    } else if (open) {
      body = `<p class="worth" id="pWorth">Worth <b>${worth}</b> points</p>
        <div class="opts">${s.opts.map((o, k) => `<button class="opt" data-k="${k}"><span class="k">${'ABCD'[k]}</span>${E_.esc(o)}</button>`).join('')}</div>`;
    } else {
      body = `<p class="worth" id="pWorth">Worth <b>${worth}</b> points</p>
        <form id="guessForm" autocomplete="off" style="display:flex;flex-direction:column;gap:10px">
          <input type="text" id="pGuess" maxlength="60" placeholder="Type the ${s.cat === 'song' ? 'song' : 'film'} title" aria-label="Your answer" value="${E_.esc(P.draft[s.i] || '')}"/>
          <button class="btn primary block" type="submit">Lock in my answer</button>
        </form>
        <button class="btn block" id="pOpts">🔤 Show options <small class="cost">halves your points</small></button>`;
    }
    E_.show(`
      <div class="phone-wrap" id="pq">
        ${youBar(st)}
        <div class="qbar"><span>Question ${s.i + 1} of ${s.total}</span><span class="cat">${s.cat === 'song' ? 'Song' : 'Film'}</span></div>
        <div class="clue small">${q ? E_.clueHTML(q.clue) : ''}</div>
        <div id="pHint">${hintHTML}</div>
        ${body}
      </div>`);
    const g = document.getElementById('pGuess');
    if (g) g.addEventListener('input', () => { P.draft[s.i] = g.value; });
    const f = document.getElementById('guessForm');
    if (f) f.onsubmit = e => { e.preventDefault(); const t = g.value.trim(); if (t) send(s.i, { t }, t); else g.focus(); };
    const ob = document.getElementById('pOpts');
    if (ob) ob.onclick = () => { P.optsOpen[s.i] = true; paintPlayer(); };
  }
  async function send(i, ans, text) {
    if (P.picked[i]) return;
    P.picked[i] = { text }; paintPlayer();
    try { await db.set(`${ROOT}/${P.code}/answers/${i}/${P.pid}`, { ...ans, o: !!P.optsOpen[i] }); }
    catch (x) { delete P.picked[i]; P.painted = null; paintPlayer(); }
  }
  // Option taps (delegated, so repaints keep working)
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-k]');
    if (!b || !P || !P.state || P.state.phase !== 'question') return;
    const k = Number(b.dataset.k);
    send(P.state.i, { c: k }, P.state.opts[k]);
  });

  return { host, join, leave: off };
})();
