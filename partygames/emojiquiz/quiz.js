/* Bollywood Emoji Quiz — setup, host mode and solo mode.
   The game room (players on their phones) lives in room.js and uses the helpers below. */
{
  const QUESTIONS = window.EMOJI_QUIZ || [];
  const app = document.getElementById('app');
  const TEAM_COLORS = ['#e45a5a', '#3d8fe0', '#e9a630', '#3fb77a'];
  const DEFAULT_TEAMS = ['Masala', 'Tadka', 'Chutney', 'Achaar'];
  const ROUND = 10;               // score table after every 10 questions
  const OPS = new Set(['+', '=', '×', 'x', '&', ',', '-']);

  /* ── helpers ── */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const byId = id => QUESTIONS.find(q => q.id === id);
  const clueHTML = clue => clue.split(/\s+/).filter(Boolean).map(t =>
    OPS.has(t) ? `<span class="op">${esc(t === 'x' ? '×' : t)}</span>`
    : /^\{.+\}$/.test(t) ? `<span class="tx">${esc(t.slice(1, -1))}</span>`
    : `<span class="em">${esc(t)}</span>`).join('');
  const catLabel = q => q.cat === 'song' ? 'Song' : 'Film';
  const metaText = q => q.cat === 'song' ? `Song · ${q.film} (${q.year})` : `Film · ${q.year}`;

  // Shuffled deck: nothing comes back until everything in this pool has been played on this device.
  // When the pool runs out, a new round of the deck starts; the newer half of the last round stays
  // marked as played so it comes at the end of the new round, never straight after itself.
  function deckOrder(pool, key, want) {
    const played = store.get(key, []);
    const seen = new Set(played), inPool = new Set(pool.map(x => x.id));
    let order = shuffle(pool.filter(x => !seen.has(x.id)));
    if (order.length < want) {
      const pos = new Map(played.map((id, i) => [id, i]));
      const old = pool.filter(x => seen.has(x.id)).sort((a, b) => pos.get(a.id) - pos.get(b.id));
      const cut = Math.ceil(old.length / 2), older = shuffle(old.slice(0, cut)), newer = shuffle(old.slice(cut));
      order = order.concat(older, newer);
      const taking = new Set(order.slice(0, want).map(x => x.id));
      store.set(key, played.filter(id => !inPool.has(id)).concat(newer.filter(x => !taking.has(x.id)).map(x => x.id)));
    }
    return order.slice(0, want);
  }
  // Pick n questions for this game from the deck.
  function pickQuestions(cat, n) {
    const pool = QUESTIONS.filter(q => cat === 'mixed' || q.cat === cat);
    return deckOrder(pool, 'eq-played', n === 'all' ? pool.length : Math.min(n, pool.length));
  }
  function markPlayed(id) {
    const p = store.get('eq-played', []);
    if (!p.includes(id)) { p.push(id); store.set('eq-played', p); }
  }
  // Forgiving match for typed titles: Hindi spelled in English varies a lot
  // (Kaho Na / Kaho Naa, Nahin / Nahi), so compare simplified spellings and allow small slips.
  function simplify(t) {
    return String(t).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '')
      .replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/w/g, 'v').replace(/z/g, 'j').replace(/ph/g, 'f')
      .replace(/([bcdfgjkpt])h/g, '$1').replace(/(.)\1+/g, '$1').replace(/n(?=[^aeiou]|$)/g, '').replace(/[aeiou]+/g, 'a');
  }
  function distance(a, b) {
    const d = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prev = d[0]; d[0] = i;
      for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; }
    }
    return d[b.length];
  }
  function titleMatch(guess, answer) {
    const g = simplify(guess), a = simplify(answer);
    if (!g || g.length < 2) return false;
    if (g === a) return true;
    return distance(g, a) <= Math.max(1, Math.floor(a.length * 0.2));
  }
  // Four titles: the answer plus three others from the same category.
  function optionsFor(q) {
    const others = shuffle(QUESTIONS.filter(x => x.cat === q.cat && x.id !== q.id)).slice(0, 3);
    return shuffle([q, ...others]).map(x => x.answer);
  }

  /* ── timer (one at a time) ── */
  const timer = {
    id: null, end: 0, total: 0, onEnd: null,
    start(sec, onEnd) {
      this.stop(); if (!sec) { this.paint(); return; }
      this.total = sec; this.end = Date.now() + sec * 1000; this.onEnd = onEnd;
      this.id = setInterval(() => this.tick(), 250); this.paint();
    },
    left() { return Math.max(0, Math.ceil((this.end - Date.now()) / 1000)); },
    tick() { this.paint(); if (Date.now() >= this.end) { const f = this.onEnd; this.stop(); f && f(); } },
    stop() { clearInterval(this.id); this.id = null; },
    paint() {
      const t = document.getElementById('timer'), b = document.getElementById('timebar');
      if (!t) return;
      if (!this.id) { t.hidden = true; if (b) b.hidden = true; return; }
      const left = this.left(), low = left <= 5;
      t.hidden = false; t.textContent = `0:${String(left).padStart(2, '0')}`; t.classList.toggle('low', low);
      if (b) { b.hidden = false; b.classList.toggle('low', low); b.firstElementChild.style.width = Math.max(0, (this.end - Date.now()) / (this.total * 1000) * 100) + '%'; }
    }
  };

  /* ── keyboard: each screen sets its own handler ── */
  let keyHandler = null;
  document.addEventListener('keydown', e => {
    if (e.target && e.target.matches && e.target.matches('input, textarea')) return;
    if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); return; }
    if (keyHandler && keyHandler(e)) e.preventDefault();
  });
  function toggleFullscreen() {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
    } catch (e) {}
  }
  function show(html, keys) {
    keyHandler = keys || null;
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  /* ── settings ── */
  const saved = store.get('eq-setup', {});
  const S = {
    mode: ['host', 'room', 'solo'].includes(saved.mode) ? saved.mode : 'host',
    cat: saved.cat || 'mixed',
    count: saved.count || 20,
    timer: saved.timer ?? 30,
    teams: Array.isArray(saved.teams) && saved.teams.length >= 2 ? saved.teams.slice(0, 4) : DEFAULT_TEAMS.slice(0, 2)
  };
  const saveSettings = () => store.set('eq-setup', S);

  function chips(name, items, value) {
    return `<div class="chips" role="group">${items.map(([v, l]) =>
      `<button type="button" class="chip" data-${name}="${v}" aria-pressed="${String(v) === String(value)}">${l}</button>`).join('')}</div>`;
  }

  function renderSetup() {
    timer.stop();
    const counts = [[10, '10'], [20, '20'], [30, '30'], ['all', 'All']];
    show(`
      <div class="setup">
        <div>
          <h1>Bollywood Emoji Quiz</h1>
          <p class="lead muted" style="margin-top:10px">Guess the Hindi film or song from the emoji. Read them out loud in Hindi: 2️⃣ + 🧀 = 👌👌 is "Tu Cheez Badi Hai Mast Mast".</p>
        </div>
        <div>
          <span class="field-label">How are you playing?</span>
          <div class="modes">
            <button type="button" class="mode" data-mode="host" aria-pressed="${S.mode === 'host'}"><span class="ic">📺</span><span class="txt"><b>Host a group</b><span>One screen. Teams shout answers, you tap who got it.</span></span></button>
            <button type="button" class="mode" data-mode="room" aria-pressed="${S.mode === 'room'}"><span class="ic">📲</span><span class="txt"><b>Game room</b><span>Show a code. Everyone joins and answers on their phone.</span></span></button>
            <button type="button" class="mode" data-mode="solo" aria-pressed="${S.mode === 'solo'}"><span class="ic">🙋</span><span class="txt"><b>Solo</b><span>Play on your own. Show four titles if you're stuck.</span></span></button>
          </div>
        </div>
        <div><span class="field-label">Category</span>${chips('cat', [['mixed', 'Mixed'], ['movie', 'Films'], ['song', 'Songs']], S.cat)}</div>
        <div><span class="field-label">Questions</span>${chips('count', counts, S.count)}</div>
        <div id="teamsBox" ${S.mode === 'host' ? '' : 'hidden'}>
          <span class="field-label">Teams</span>
          <div class="teams" id="teams"></div>
        </div>
        <div><span class="field-label">Timer for each question</span>${chips('timer', [[0, 'Off'], [30, '30 seconds'], [60, '60 seconds']], S.timer)}
          <p class="field-note" id="timerNote"></p></div>
        <button class="btn primary block" id="start" style="min-height:56px;font-size:18px">Start game</button>
        <p class="small" style="text-align:center">Joining someone else's game room? <a href="?join" style="color:var(--gold2);font-weight:600">Enter the code</a></p>
      </div>`);
    renderTeams();
    timerNote();
    app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
      S.mode = b.dataset.mode; saveSettings();
      app.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b));
      document.getElementById('teamsBox').hidden = S.mode !== 'host';
      timerNote();
    });
    for (const k of ['cat', 'count', 'timer']) app.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => {
      const v = b.dataset[k]; S[k] = (k === 'cat' || v === 'all') ? v : Number(v); saveSettings();
      app.querySelectorAll(`[data-${k}]`).forEach(x => x.setAttribute('aria-pressed', x === b));
      timerNote();
    });
    document.getElementById('start').onclick = startGame;
  }
  function timerNote() {
    const n = document.getElementById('timerNote');
    if (n) n.textContent = S.mode === 'room' ? 'In a game room the answer shows as soon as everyone has answered, or when time runs out.' : '';
  }
  function renderTeams() {
    const box = document.getElementById('teams');
    box.innerHTML = S.teams.map((t, i) => `
      <div class="team-row">
        <span class="team-dot" style="background:${TEAM_COLORS[i]}"></span>
        <input type="text" id="team${i}" value="${esc(t)}" maxlength="18" aria-label="Team ${i + 1} name"/>
        ${S.teams.length > 2 ? `<button type="button" class="icon-btn" data-rm="${i}" aria-label="Remove team ${i + 1}">✕</button>` : ''}
      </div>`).join('') + (S.teams.length < 4 ? `<button type="button" class="link-btn" id="addTeam">+ Add a team</button>` : '');
    box.querySelectorAll('input').forEach((inp, i) => inp.oninput = () => { S.teams[i] = inp.value; saveSettings(); });
    box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { S.teams.splice(+b.dataset.rm, 1); saveSettings(); renderTeams(); });
    const add = document.getElementById('addTeam');
    if (add) add.onclick = () => { S.teams.push(DEFAULT_TEAMS.find(n => !S.teams.includes(n)) || `Team ${S.teams.length + 1}`); saveSettings(); renderTeams(); };
  }

  function startGame() {
    S.teams = S.teams.map((t, i) => t.trim() || `Team ${i + 1}`); saveSettings();
    const qs = pickQuestions(S.cat, S.count);
    if (S.mode === 'room') return window.EQRoom.host({ ...S }, qs);
    G = { mode: S.mode, qs, i: 0, hint: false, done: false, results: [], scores: S.teams.map(() => 0), score: 0, streak: 0, best: 0 };
    S.mode === 'solo' ? soloQuestion() : hostQuestion();
  }

  /* ── host mode ── */
  let G = null;
  const cur = () => G.qs[G.i];
  const qbar = q => `
    <div class="qbar">
      <span>Question ${G.i + 1} of ${G.qs.length} · <span class="cat">${catLabel(q)}</span></span>
      <span class="timer" id="timer" hidden></span>
    </div>
    <div class="timebar" id="timebar" hidden><i></i></div>`;
  const scoreStrip = () => `<div class="scores">${S.teams.map((t, i) =>
    `<div class="s"><span><span class="team-dot" style="display:inline-block;background:${TEAM_COLORS[i]};margin-right:8px"></span>${esc(t)}</span><b>${G.scores[i]}</b></div>`).join('')}</div>`;

  // Points: 20 for a right answer, halved for each help used (hint, options): 20, 10 or 5.
  const BASE = 20;
  const worth = (hint, opts) => BASE / (hint ? 2 : 1) / (opts ? 2 : 1);
  const helpButtons = () => `
        <button class="btn" id="hintBtn">💡 Hint <small class="cost">halves points</small></button>
        <button class="btn" id="optsBtn">🔤 Show options <small class="cost">halves points</small></button>`;
  const worthNote = () => `<p class="worth" id="worth">Worth <b>${worth(G.hint, G.optsShown)}</b> points</p>`;
  function paintWorth() { const w = document.getElementById('worth'); if (w) w.innerHTML = `Worth <b>${worth(G.hint, G.optsShown)}</b> points`; }
  function showOptions(clickable) {
    if (G.optsShown) return; G.optsShown = true;
    const box = document.getElementById('optsArea');
    box.innerHTML = `<div class="opts">${G.opts.map((o, i) => clickable
      ? `<button class="opt" data-o="${i}"><span class="k">${'ABCD'[i]}</span>${esc(o)}</button>`
      : `<div class="opt" style="cursor:default"><span class="k">${'ABCD'[i]}</span>${esc(o)}</div>`).join('')}</div>`;
    if (clickable) {
      box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => soloAnswer(Number(b.dataset.o)));
      const r = document.getElementById('revealBtn'); if (r) r.remove();   // with options open, pick one
    }
    const b = document.getElementById('optsBtn'); if (b) b.disabled = true;
    paintWorth();
  }

  function hostQuestion() {
    const q = cur(); G.hint = false; G.optsShown = false; G.opts = optionsFor(q); markPlayed(q.id);
    show(`
      ${qbar(q)}
      <div class="clue">${clueHTML(q.clue)}</div>
      <div id="hintArea"></div>
      <div id="optsArea"></div>
      ${worthNote()}
      <div class="controls">${helpButtons()}
        <button class="btn primary" id="revealBtn">Reveal answer</button>
      </div>
      ${scoreStrip()}
      <p class="keys"><kbd>H</kbd> hint · <kbd>O</kbd> options · <kbd>Space</kbd> reveal · <kbd>F</kbd> full screen</p>`,
      e => {
        if (e.key === 'h' || e.key === 'H') { showHint(); return true; }
        if (e.key === 'o' || e.key === 'O') { showOptions(false); return true; }
        if (e.key === ' ' || e.key === 'Enter') { hostReveal(); return true; }
      });
    document.getElementById('hintBtn').onclick = showHint;
    document.getElementById('optsBtn').onclick = () => showOptions(false);
    document.getElementById('revealBtn').onclick = hostReveal;
    timer.start(S.timer, hostReveal);
  }
  function showHint() {
    if (G.hint) return; G.hint = true;
    const q = cur();
    document.getElementById('hintArea').innerHTML = `<div class="hintbox">💡 ${esc(q.hint)}${q.cat === 'song' ? ` · <b>${esc(q.film)}</b> (${q.year})` : ` · <b>${q.year}</b>`}</div>`;
    const b = document.getElementById('hintBtn'); if (b) b.disabled = true;
    paintWorth();
  }
  function usedText() {
    const u = [G.hint && 'the hint', G.optsShown && 'the options'].filter(Boolean);
    return u.length ? ` ${u.join(' and ')} ${u.length > 1 ? 'were' : 'was'} used, so it's worth ${worth(G.hint, G.optsShown)}.` : '';
  }
  function hostReveal() {
    timer.stop();
    const q = cur(), pts = worth(G.hint, G.optsShown);
    show(`
      ${qbar(q)}
      <div class="clue" style="flex:none;min-height:0">${clueHTML(q.clue)}</div>
      <div class="answer"><div class="title">${esc(q.answer)}</div><div class="meta">${esc(metaText(q))}</div></div>
      <p class="award-label">Who got it?${usedText().replace(/^ (.)/, (m, c) => ' ' + c.toUpperCase())}</p>
      <div class="award">
        ${S.teams.map((t, i) => `<button class="btn" data-team="${i}" style="border-color:${TEAM_COLORS[i]}">${esc(t)}<small>+${pts}</small></button>`).join('')}
        <button class="btn ghost" data-team="-1">Nobody</button>
      </div>
      ${scoreStrip()}
      <p class="keys"><kbd>1</kbd>–<kbd>${S.teams.length}</kbd> give points · <kbd>0</kbd> nobody</p>`,
      e => {
        const n = Number(e.key);
        if (e.key === '0') { award(-1); return true; }
        if (n >= 1 && n <= S.teams.length) { award(n - 1); return true; }
      });
    app.querySelectorAll('[data-team]').forEach(b => b.onclick = () => award(Number(b.dataset.team)));
  }
  function award(t) {
    const q = cur();
    if (t >= 0) G.scores[t] += worth(G.hint, G.optsShown);
    G.results.push({ id: q.id, ok: t >= 0, by: t });
    G.i++;
    if (G.i >= G.qs.length) return endScreen();
    if (G.i % ROUND === 0) return between();
    hostQuestion();
  }

  /* ── scoreboard pieces (also used by room.js) ── */
  function boardHTML(rows) {
    const max = Math.max(1, ...rows.map(r => r.score));
    const sorted = rows.slice().sort((a, b) => b.score - a.score);
    return `<div class="board">${sorted.map((r, i) => `
      <div class="row ${i === 0 && r.score > 0 ? 'top' : ''}">
        <span class="rank">${i + 1}</span>
        <span class="name"><span>${r.color ? `<span class="team-dot" style="display:inline-block;background:${r.color};margin-right:8px"></span>` : ''}${esc(r.name)}</span><i class="bar" style="width:${r.score / max * 100}%"></i></span>
        <span class="pts">${r.score}</span>
      </div>`).join('')}</div>`;
  }
  function winnerLine(rows) {
    const top = Math.max(...rows.map(r => r.score));
    const winners = rows.filter(r => r.score === top);
    if (top === 0) return 'Nobody scored this time';
    if (winners.length > 1) return `It's a tie: ${winners.map(w => esc(w.name)).join(' and ')}`;
    return `${esc(winners[0].name)} wins!`;
  }
  function missedHTML(ids) {
    if (!ids.length) return '';
    return `<details class="missed"><summary>Answers nobody got (${ids.length})</summary><ul>${ids.map(id => {
      const q = byId(id); return q ? `<li><span class="em">${esc(q.clue)}</span><span><b>${esc(q.answer)}</b><small>${esc(metaText(q))}</small></span></li>` : '';
    }).join('')}</ul></details>`;
  }
  const teamRows = () => S.teams.map((t, i) => ({ name: t, score: G.scores[i], color: TEAM_COLORS[i] }));

  function between() {
    show(`
      <h2 class="screen-title">Scores so far</h2>
      <p class="lead muted">${G.i} of ${G.qs.length} done</p>
      ${boardHTML(teamRows())}
      <div class="controls"><button class="btn primary" id="next">Next ${Math.min(ROUND, G.qs.length - G.i)} questions</button></div>`,
      e => { if (e.key === ' ' || e.key === 'Enter') { hostQuestion(); return true; } });
    document.getElementById('next').onclick = hostQuestion;
  }
  function endScreen() {
    timer.stop();
    let head, board, missed;
    if (G.mode === 'solo') {
      const right = G.results.filter(r => r.ok).length;
      const bestKey = 'eq-best-' + S.cat, best = store.get(bestKey, 0), isBest = G.score > best;
      if (isBest) store.set(bestKey, G.score);
      head = `<div class="trophy">${right >= G.qs.length * 0.7 ? '🏆' : right >= G.qs.length * 0.4 ? '🎬' : '🍿'}</div>
        <h2 class="screen-title">${G.score} points</h2>
        <p class="lead muted">${right} of ${G.qs.length} right · longest streak ${G.best}${isBest ? ' · a new best on this phone!' : best ? ` · your best is ${best}` : ''}</p>`;
      board = '';
      missed = missedHTML(G.results.filter(r => !r.ok).map(r => r.id)).replace('Answers nobody got', 'Ones you missed');
    } else {
      head = `<div class="trophy">🏆</div><h2 class="screen-title">${winnerLine(teamRows())}</h2>`;
      board = boardHTML(teamRows());
      missed = missedHTML(G.results.filter(r => !r.ok).map(r => r.id));
    }
    show(`${head}${board}${missed}
      <div class="controls">
        <button class="btn primary" id="again">Play again, new questions</button>
        <button class="btn" id="setupBtn">Change setup</button>
      </div>`);
    document.getElementById('again').onclick = startGame;
    document.getElementById('setupBtn').onclick = renderSetup;
  }

  /* ── solo mode ── */
  function soloQuestion() {
    const q = cur(); G.hint = false; G.optsShown = false; G.opts = optionsFor(q); markPlayed(q.id);
    show(`
      <div class="qbar">
        <span>Question ${G.i + 1} of ${G.qs.length} · <span class="cat">${catLabel(q)}</span></span>
        <span id="soloScore">Score <b style="color:var(--text)">${G.score}</b>${G.streak > 1 ? ` · 🔥 ${G.streak}` : ''}</span>
      </div>
      <div class="timebar" id="timebar" hidden><i></i></div>
      <div class="clue small">${clueHTML(q.clue)}</div>
      <div id="hintArea"></div>
      <div id="optsArea"></div>
      ${worthNote()}
      <div class="controls" id="soloCtl">${helpButtons()}
        <button class="btn primary" id="revealBtn">I know it, show answer</button>
        <span class="timer" id="timer" hidden></span>
      </div>`,
      e => {
        const k = e.key.toLowerCase();
        if (G.optsShown && 'abcd'.includes(k) && k.length === 1) { soloAnswer('abcd'.indexOf(k)); return true; }
        if (k === 'h') { showHint(); return true; }
        if (k === 'o') { showOptions(true); return true; }
      });
    document.getElementById('hintBtn').onclick = showHint;
    document.getElementById('optsBtn').onclick = () => showOptions(true);
    document.getElementById('revealBtn').onclick = soloSelfCheck;
    G.timeUp = false;
    timer.start(S.timer, () => { G.timeUp = true; G.optsShown ? soloAnswer(-1) : soloFinish(false, -1); });
  }
  // Answered in their head: show the answer and let them say whether they had it.
  function soloSelfCheck() {
    if (G.done) return;
    timer.stop();
    const q = cur();
    document.getElementById('optsArea').innerHTML = '';
    document.getElementById('soloCtl').innerHTML = `
      <div style="width:100%;display:flex;flex-direction:column;gap:12px;align-items:center">
        <div class="answer"><div class="title" style="font-size:clamp(28px,7vw,48px)">${esc(q.answer)}</div><div class="meta">${esc(metaText(q))}</div></div>
        <p class="muted">Did you get it?</p>
        <div class="controls"><button class="btn primary" id="gotIt">Yes, I got it</button><button class="btn" id="missed">No</button></div>
      </div>`;
    document.getElementById('gotIt').onclick = () => soloFinish(true, -1);
    document.getElementById('missed').onclick = () => soloFinish(false, -1);
    keyHandler = e => { const k = e.key.toLowerCase(); if (k === 'y') { soloFinish(true, -1); return true; } if (k === 'n') { soloFinish(false, -1); return true; } };
  }
  function soloAnswer(i) {
    if (G.done) return;
    timer.stop();
    const q = cur(), ok = i >= 0 && G.opts[i] === q.answer;
    if (G.optsShown) app.querySelectorAll('[data-o]').forEach((b, k) => {
      b.disabled = true;
      if (G.opts[k] === q.answer) b.classList.add('right');
      else if (k === i) b.classList.add('wrong');
      else b.classList.add('dim');
    });
    soloFinish(ok, i);
  }
  function soloFinish(ok, i) {
    const q = cur(), pts = ok ? worth(G.hint, G.optsShown) : 0;
    G.done = true;
    G.score += pts; G.streak = ok ? G.streak + 1 : 0; G.best = Math.max(G.best, G.streak);
    G.results.push({ id: q.id, ok });
    const sc = document.getElementById('soloScore');
    if (sc) sc.innerHTML = `Score <b style="color:var(--text)">${G.score}</b>${G.streak > 1 ? ` · 🔥 ${G.streak}` : ''}`;
    const w = document.getElementById('worth'); if (w) w.remove();
    const last = G.i + 1 >= G.qs.length;
    document.getElementById('soloCtl').innerHTML = `
      <div style="width:100%;display:flex;flex-direction:column;gap:12px;align-items:center">
        <p class="feedback ${ok ? 'ok' : 'no'}">${ok ? `Right! +${pts}${G.streak > 2 ? ` · 🔥 ${G.streak} in a row` : ''}` : G.timeUp ? "Time's up" : 'Not this time'}</p>
        <p class="muted">${esc(q.answer)} · ${esc(metaText(q))}</p>
        <button class="btn primary" id="nextBtn" style="min-width:200px">${last ? 'See your score' : 'Next question'}</button>
      </div>`;
    const next = () => { G.done = false; G.i++; last ? endScreen() : soloQuestion(); };
    document.getElementById('nextBtn').onclick = next;
    keyHandler = e => { if (e.key === ' ' || e.key === 'Enter') { next(); return true; } };
  }

  /* ── page chrome ── */
  document.getElementById('themeToggle').addEventListener('click', () => {
    const light = document.documentElement.classList.toggle('light');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
  });
  document.getElementById('fsBtn').addEventListener('click', toggleFullscreen);

  // Shared with room.js
  window.EQ = { BASE, worth, titleMatch, QUESTIONS, byId, esc, clueHTML, metaText, catLabel, optionsFor, markPlayed, timer, show, boardHTML, winnerLine, missedHTML, renderSetup, store, ROUND, setKeys: h => { keyHandler = h; } };

  /* ── start ── */
  const params = new URLSearchParams(location.search);
  if (params.has('join') && window.EQRoom) window.EQRoom.join((params.get('join') || '').toUpperCase());
  else renderSetup();
}
