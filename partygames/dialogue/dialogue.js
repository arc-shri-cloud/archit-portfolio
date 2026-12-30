/* Guess the Dialogue — a famous Bollywood dialogue starts as one blank per word. As the clock runs,
   the words fill in one at a time, in a random order, spread across the round by the dialogue's length:
   the first word at second 1 and the last just before time runs out. The sooner you get the line, the
   more it's worth. Host mode (one screen, teams or players shout, host taps who got it first) and
   solo mode (type the line, or say whether you had it). Dialogues are in dialogue/dialogues.js. */
{
  const app = document.getElementById('app');
  const TEAM_COLORS = ['#e45a5a', '#3d8fe0', '#e9a630', '#3fb77a', '#a66bd8', '#2bb3b3'];
  const DEFAULT_TEAMS = ['Masala', 'Tadka', 'Chutney', 'Achaar', 'Pakoda', 'Jalebi'];
  const MAX_TEAMS = 6;
  const ROUND = 10;               // score table after every 10 dialogues in host mode
  const BASE = 20;                // worth 20 with no words showing, down to 5 as they fill in; the film hint halves it
  const FIRST_AT = 1;             // the first word shows at second 1
  const LAST_BEFORE_END = 2;      // and the last one 2 seconds before time is up

  /* ── helpers ── */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ── the dialogue list ── */
  const lines = (window.DIALOGUES || []).map(([q, film], i) => ({
    id: 'dl:' + i + ':' + q.toLowerCase().replace(/[^a-z]/g, '').slice(0, 24), q, film, words: q.split(/\s+/).filter(Boolean)
  })).filter(d => d.words.length >= 2 && d.words.length < 10);
  const letterCount = w => w.replace(/[^\p{L}\p{N}]/gu, '').length || 1;

  // When each word appears: first at second 1, last just before time is up, the rest evenly between.
  // 30 seconds and 8 words gives about 1, 5, 9, 13, 16, 20, 24, 28.
  function schedule(n, total) {
    const last = Math.max(FIRST_AT, total - LAST_BEFORE_END);
    if (n === 1) return [FIRST_AT];
    return Array.from({ length: n }, (_, k) => FIRST_AT + k * (last - FIRST_AT) / (n - 1));
  }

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
  // Pick n dialogues for this game from the deck.
  function pickLines(n) {
    return deckOrder(lines, 'dl-played', n === 'all' ? lines.length : Math.min(n, lines.length));
  }
  function markPlayed(id) {
    const p = store.get('dl-played', []);
    if (!p.includes(id)) { p.push(id); store.set('dl-played', p); }
  }

  // Forgiving match for a typed line: Hindi spelled in English varies a lot (Mujhe / Mujhey, Hai / Hain).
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
  function guessOK(guess, d) {
    const g = simplify(guess), a = simplify(d.q);
    if (!g || g.length < 3) return false;
    if (g === a) return true;
    // Most of the words have to be there: a guess that is much shorter than the line doesn't count.
    if (guess.trim().split(/\s+/).length < Math.ceil(d.words.length * 0.6)) return false;
    return distance(g, a) <= Math.max(2, Math.floor(a.length * 0.2));
  }

  /* ── sound ── */
  let audio = null;
  function beep(freq, ms, vol) {
    if (!S.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = freq; o.type = 'square';
      g.gain.value = vol || 0.06;
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + ms / 1000);
    } catch (e) {}
  }

  /* ── timer (one at a time; beeps in the last 5 seconds; onTick gets the seconds gone) ── */
  const timer = {
    id: null, start0: 0, end: 0, total: 0, onEnd: null, onTick: null, lastBeep: -1,
    start(sec, onEnd, onTick) {
      this.stop();
      this.total = sec; this.start0 = Date.now(); this.end = this.start0 + sec * 1000; this.onEnd = onEnd; this.onTick = onTick; this.lastBeep = -1;
      this.id = setInterval(() => this.tick(), 100); this.paint();
    },
    left() { return Math.max(0, Math.ceil((this.end - Date.now()) / 1000)); },
    gone() { return (Date.now() - this.start0) / 1000; },
    tick() {
      this.paint();
      if (this.onTick) this.onTick(this.gone());
      const l = this.left();
      if (l <= 5 && l > 0 && l !== this.lastBeep) { this.lastBeep = l; beep(880, 90); }
      if (Date.now() >= this.end) { const f = this.onEnd; this.stop(); beep(220, 600, 0.08); f && f(); }
    },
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
    try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) {}
  }
  function show(html, keys) {
    keyHandler = keys || null;
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function chips(name, items, value) {
    return `<div class="chips" role="group">${items.map(([v, l]) =>
      `<button type="button" class="chip" data-${name}="${v}" aria-pressed="${String(v) === String(value)}">${l}</button>`).join('')}</div>`;
  }

  /* ── settings ── */
  const saved = store.get('dl-setup', {});
  const S = {
    mode: ['host', 'solo'].includes(saved.mode) ? saved.mode : 'host',
    count: [10, 20, 30, 'all'].includes(saved.count) ? saved.count : 10,
    timer: [30, 45, 60].includes(saved.timer) ? saved.timer : 30,
    sound: saved.sound !== false,
    teams: Array.isArray(saved.teams) && saved.teams.length >= 2 ? saved.teams.slice(0, MAX_TEAMS) : DEFAULT_TEAMS.slice(0, 2)
  };
  const saveSettings = () => store.set('dl-setup', S);

  const sampleBlanks = () => ['Mogambo', 'khush', 'hua'].map((w, i) =>
    `<span class="dl-w ${i === 0 ? 'on' : ''}" style="--l:${letterCount(w)}"><span class="t">${esc(w)}</span></span>`).join('');

  function renderSetup() {
    timer.stop(); G = null;
    show(`
      <div class="setup">
        <div>
          <h1>Guess the Dialogue</h1>
          <p class="lead muted" style="margin-top:10px">A famous Bollywood dialogue starts as blanks. The words fill in one at a time as the clock runs. Shout the full line before anyone else. The sooner you get it, the more it's worth.</p>
          <div class="dl-sample" aria-hidden="true">${sampleBlanks()}</div>
        </div>
        <div>
          <span class="field-label">How are you playing?</span>
          <div class="modes two">
            <button type="button" class="mode" data-mode="host" aria-pressed="${S.mode === 'host'}"><span class="ic">📺</span><span class="txt"><b>Host a group</b><span>One screen. Everyone shouts, you tap who got it first.</span></span></button>
            <button type="button" class="mode" data-mode="solo" aria-pressed="${S.mode === 'solo'}"><span class="ic">🙋</span><span class="txt"><b>Solo</b><span>Play on your own. Type the line, or check yourself.</span></span></button>
          </div>
        </div>
        <div><span class="field-label">How many dialogues</span>${chips('count', [[10, '10'], [20, '20'], [30, '30'], ['all', `All ${lines.length}`]], S.count)}</div>
        <div id="teamsBox" ${S.mode === 'host' ? '' : 'hidden'}>
          <span class="field-label">Teams or players</span>
          <div class="teams" id="teams"></div>
        </div>
        <div>
          <span class="field-label">Time for each dialogue</span>
          ${chips('timer', [[30, '30 seconds'], [45, '45 seconds'], [60, '60 seconds']], S.timer)}
          <p class="field-note">The words are spread across the whole time, so a longer timer fills them in more slowly.</p>
        </div>
        <div><span class="field-label">Sound</span>${chips('sound', [['true', 'Beeps on'], ['false', 'Silent']], S.sound)}</div>
        <button class="btn primary block" id="start" style="min-height:56px;font-size:18px">Start game</button>
      </div>`);
    renderTeams();
    app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
      S.mode = b.dataset.mode; saveSettings();
      app.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b));
      document.getElementById('teamsBox').hidden = S.mode !== 'host';
    });
    for (const k of ['count', 'timer', 'sound']) app.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => {
      const v = b.dataset[k];
      S[k] = k === 'sound' ? v === 'true' : v === 'all' ? v : Number(v);
      saveSettings();
      app.querySelectorAll(`[data-${k}]`).forEach(x => x.setAttribute('aria-pressed', x === b));
    });
    document.getElementById('start').onclick = startGame;
  }
  function renderTeams() {
    const box = document.getElementById('teams');
    box.innerHTML = S.teams.map((t, i) => `
      <div class="team-row">
        <span class="team-dot" style="background:${TEAM_COLORS[i]}"></span>
        <input type="text" id="team${i}" value="${esc(t)}" maxlength="18" aria-label="Team or player ${i + 1}"/>
        ${S.teams.length > 2 ? `<button type="button" class="icon-btn" data-rm="${i}" aria-label="Remove ${esc(t)}">✕</button>` : ''}
      </div>`).join('') + (S.teams.length < MAX_TEAMS ? `<button type="button" class="link-btn" id="addTeam">+ Add a team or player</button>` : '');
    box.querySelectorAll('input').forEach((inp, i) => inp.oninput = () => { S.teams[i] = inp.value; saveSettings(); });
    box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { S.teams.splice(+b.dataset.rm, 1); saveSettings(); renderTeams(); });
    const add = document.getElementById('addTeam');
    if (add) add.onclick = () => { S.teams.push(DEFAULT_TEAMS.find(n => !S.teams.includes(n)) || `Team ${S.teams.length + 1}`); saveSettings(); renderTeams(); };
  }

  function startGame() {
    S.teams = S.teams.map((t, i) => t.trim() || `Team ${i + 1}`); saveSettings();
    const ds = pickLines(S.count);
    if (S.sound) beep(660, 1, 0.001);   // unlock sound on this tap (phones only allow it after a touch)
    G = { mode: S.mode, ds, i: 0, film: false, done: false, shown: 0, order: [], times: [], results: [], scores: S.teams.map(() => 0), score: 0, streak: 0, best: 0, tries: 0 };
    S.mode === 'solo' ? soloQuestion() : hostQuestion();
  }

  /* ── shared play pieces ── */
  let G = null;
  const cur = () => G.ds[G.i];
  // 20 with no words showing, falling in steps of 5 as words fill in (never below 5); the film hint halves it.
  function worth() {
    const d = cur(), hidden = d.words.length - G.shown;
    const base = Math.max(5, Math.round(BASE * hidden / d.words.length / 5) * 5);
    return G.film ? Math.ceil(base / 2) : base;
  }
  const lineBox = (d, extra) => `
    <div class="dl-line ${extra || ''}" id="dlLine" style="--n:${Math.max(10, d.q.length * 0.55)}" aria-label="The dialogue, ${d.words.length} words">
      ${d.words.map((w, i) => `<span class="dl-w" data-w="${i}" style="--l:${letterCount(w)}"><span class="t">${esc(w)}</span></span>`).join('')}
    </div>
    <p class="dl-count" id="dlCount">${d.words.length} words</p>`;
  function paintShown() {
    const set = new Set(G.order.slice(0, G.shown));
    document.querySelectorAll('[data-w]').forEach(el => el.classList.toggle('on', set.has(Number(el.dataset.w))));
    const c = document.getElementById('dlCount');
    if (c) c.textContent = `${G.shown} of ${cur().words.length} words showing`;
  }
  function showAll() { G.shown = cur().words.length; paintShown(); document.querySelectorAll('[data-w]').forEach(el => el.classList.add('on')); }
  // Called by the timer: show every word whose time has come.
  function onTick(gone) {
    if (G.done) return;
    let n = 0; while (n < G.times.length && gone >= G.times[n]) n++;
    if (n > G.shown) { G.shown = n; paintShown(); paintWorth(); beep(520, 40, 0.03); }
  }
  function prepareRound() {
    const d = cur(); G.film = false; G.done = false; G.shown = 0; G.tries = 0; G.timeUp = false;
    G.order = shuffle(d.words.map((_, i) => i));
    G.times = schedule(d.words.length, S.timer);
    markPlayed(d.id);
  }
  const helpButton = () => `<button class="btn" id="filmBtn" ${G.film ? 'disabled' : ''}>🎬 Show the film <small class="cost">halves points</small></button>`;
  const worthNote = () => `<p class="worth" id="worth">Worth <b>${worth()}</b> points</p>`;
  function paintWorth() { const w = document.getElementById('worth'); if (w) w.innerHTML = `Worth <b>${worth()}</b> points`; }
  function showFilm() {
    if (G.film || G.done) return; G.film = true;
    const f = document.getElementById('dlFilm'); if (f) f.textContent = `From the film ${cur().film}`;
    const b = document.getElementById('filmBtn'); if (b) b.disabled = true;
    paintWorth();
  }
  const answerBox = d => `
    <div class="answer"><div class="title">“${esc(d.q)}”</div><div class="meta">${esc(d.film)}</div></div>`;

  /* ── host mode ── */
  const dot = i => `<span class="team-dot" style="display:inline-block;background:${TEAM_COLORS[i]};margin-right:8px"></span>`;
  const scoreStrip = () => `<div class="scores">${S.teams.map((t, i) =>
    `<div class="s"><span>${dot(i)}${esc(t)}</span><b>${G.scores[i]}</b></div>`).join('')}</div>`;
  const qbar = () => `
    <div class="qbar">
      <span>Dialogue ${G.i + 1} of ${G.ds.length}</span>
      <span class="timer" id="timer" hidden></span>
    </div>
    <div class="timebar" id="timebar" hidden><i></i></div>`;

  function hostQuestion() {
    prepareRound();
    const d = cur();
    show(`
      ${qbar()}
      ${lineBox(d)}
      <p class="dl-film" id="dlFilm"></p>
      ${worthNote()}
      <div class="controls">${helpButton()}
        <button class="btn primary" id="revealBtn">Someone has it: show the line</button>
      </div>
      ${scoreStrip()}
      <p class="keys"><kbd>H</kbd> show the film · <kbd>Space</kbd> show the line · <kbd>F</kbd> full screen</p>`,
      e => {
        if (e.key === 'h' || e.key === 'H') { showFilm(); return true; }
        if (e.key === ' ' || e.key === 'Enter') { hostReveal(); return true; }
      });
    document.getElementById('filmBtn').onclick = showFilm;
    document.getElementById('revealBtn').onclick = () => hostReveal();
    timer.start(S.timer, () => hostReveal(true), onTick);
  }
  function hostReveal(timeUp) {
    if (G.done) return;
    timer.stop();
    const pts = worth();   // what it was worth when they called it
    G.done = true; G.pts = pts;
    const d = cur();
    show(`
      ${qbar()}
      ${timeUp === true ? `<p class="feedback no">Time's up</p>` : ''}
      ${answerBox(d)}
      <p class="award-label">Who got it first?${timeUp === true ? '' : ` It was worth ${pts} with ${G.shown} of ${d.words.length} words showing${G.film ? ' and the film shown' : ''}.`}</p>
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
    const d = cur();
    if (t >= 0) G.scores[t] += G.pts;
    G.results.push({ id: d.id, ok: t >= 0, by: t });
    G.i++;
    if (G.i >= G.ds.length) return endScreen();
    if (G.i % ROUND === 0) return between();
    hostQuestion();
  }

  /* ── scores ── */
  function boardHTML(rows) {
    const max = Math.max(1, ...rows.map(r => r.score));
    const sorted = rows.slice().sort((a, b) => b.score - a.score);
    return `<div class="board">${sorted.map((r, i) => `
      <div class="row ${i === 0 && r.score > 0 ? 'top' : ''}">
        <span class="rank">${i + 1}</span>
        <span class="name"><span>${dot(r.i)}${esc(r.name)}</span><i class="bar" style="width:${r.score / max * 100}%"></i></span>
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
  const lineById = id => lines.find(x => x.id === id);
  function missedHTML(ids, label) {
    if (!ids.length) return '';
    return `<details class="missed"><summary>${label} (${ids.length})</summary><ul>${ids.map(id => {
      const d = lineById(id); return d ? `<li><span><span class="q">“${esc(d.q)}”</span><small>${esc(d.film)}</small></span></li>` : '';
    }).join('')}</ul></details>`;
  }
  const teamRows = () => S.teams.map((t, i) => ({ name: t, score: G.scores[i], i }));

  function between() {
    show(`
      <h2 class="screen-title">Scores so far</h2>
      <p class="lead muted">${G.i} of ${G.ds.length} done</p>
      ${boardHTML(teamRows())}
      <div class="controls"><button class="btn primary" id="next">Next ${Math.min(ROUND, G.ds.length - G.i)} dialogues</button></div>`,
      e => { if (e.key === ' ' || e.key === 'Enter') { hostQuestion(); return true; } });
    document.getElementById('next').onclick = hostQuestion;
  }
  function endScreen() {
    timer.stop();
    let head, board, missed;
    if (G.mode === 'solo') {
      const right = G.results.filter(r => r.ok).length;
      const best = store.get('dl-best', 0), isBest = G.score > best;
      if (isBest) store.set('dl-best', G.score);
      head = `<div class="trophy">${right >= G.ds.length * 0.7 ? '🏆' : right >= G.ds.length * 0.4 ? '🎬' : '🍿'}</div>
        <h2 class="screen-title">${G.score} points</h2>
        <p class="lead muted">${right} of ${G.ds.length} right · longest streak ${G.best}${isBest ? ' · a new best on this phone!' : best ? ` · your best is ${best}` : ''}</p>`;
      board = '';
      missed = missedHTML(G.results.filter(r => !r.ok).map(r => r.id), 'Ones you missed');
    } else {
      head = `<div class="trophy">🏆</div><h2 class="screen-title">${winnerLine(teamRows())}</h2>`;
      board = boardHTML(teamRows());
      missed = missedHTML(G.results.filter(r => !r.ok).map(r => r.id), 'Dialogues nobody got');
    }
    show(`${head}${board}${missed}
      <div class="controls">
        <button class="btn primary" id="again">Play again</button>
        <button class="btn" id="setupBtn">Change setup</button>
      </div>`);
    document.getElementById('again').onclick = startGame;
    document.getElementById('setupBtn').onclick = renderSetup;
  }

  /* ── solo mode ── */
  const soloScore = () => `Score <b style="color:var(--text)">${G.score}</b>${G.streak > 1 ? ` · 🔥 ${G.streak}` : ''}`;
  function soloQuestion() {
    prepareRound();
    const d = cur();
    show(`
      <div class="qbar">
        <span>Dialogue ${G.i + 1} of ${G.ds.length}</span>
        <span><span class="timer" id="timer" hidden></span> <span id="soloScore">${soloScore()}</span></span>
      </div>
      <div class="timebar" id="timebar" hidden><i></i></div>
      ${lineBox(d, 'small')}
      <p class="dl-film" id="dlFilm"></p>
      <form class="dl-guess" id="guessForm" autocomplete="off">
        <input type="text" id="guess" placeholder="Type the dialogue" aria-label="Your guess" spellcheck="false"/>
        <button class="btn primary" type="submit">Check</button>
      </form>
      <p class="dl-try" id="tryNote" aria-live="polite"></p>
      ${worthNote()}
      <div class="controls" id="soloCtl">${helpButton()}
        <button class="btn" id="revealBtn">I know it, show the line</button>
      </div>`,
      e => { if (e.key === 'h' || e.key === 'H') { showFilm(); return true; } });
    const inp = document.getElementById('guess');
    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) inp.focus();
    document.getElementById('guessForm').onsubmit = e => { e.preventDefault(); soloTyped(inp.value); };
    document.getElementById('filmBtn').onclick = showFilm;
    document.getElementById('revealBtn').onclick = soloSelfCheck;
    timer.start(S.timer, () => { G.timeUp = true; soloFinish(false); }, onTick);
  }
  function soloTyped(guess) {
    if (G.done || !guess.trim()) return;
    const d = cur(), note = document.getElementById('tryNote');
    if (guessOK(guess, d)) return soloFinish(true);
    G.tries++;
    note.textContent = `Not quite. Try again${G.tries >= 2 && !G.film ? ', or show the film' : ''}.`;
    note.classList.remove('shake'); void note.offsetWidth; note.classList.add('shake');
    document.getElementById('guess').select();
  }
  // Worked it out in their head: stop the clock, show the line and let them say whether they had it.
  function soloSelfCheck() {
    if (G.done) return;
    timer.stop();
    G.pts = worth(); G.selfCheck = true;
    const d = cur();
    document.getElementById('guessForm').hidden = true;
    document.getElementById('tryNote').textContent = '';
    document.getElementById('soloCtl').innerHTML = `
      <div style="width:100%;display:flex;flex-direction:column;gap:12px;align-items:center">
        ${answerBox(d)}
        <p class="muted">Did you get it? It's worth ${G.pts}.</p>
        <div class="controls"><button class="btn primary" id="gotIt">Yes, I got it</button><button class="btn" id="missed">No</button></div>
      </div>`;
    document.getElementById('gotIt').onclick = () => soloFinish(true);
    document.getElementById('missed').onclick = () => soloFinish(false);
    keyHandler = e => { const k = e.key.toLowerCase(); if (k === 'y') { soloFinish(true); return true; } if (k === 'n') { soloFinish(false); return true; } };
  }
  function soloFinish(ok) {
    if (G.done) return;
    timer.stop();
    const d = cur(), pts = ok ? (G.selfCheck ? G.pts : worth()) : 0;
    G.done = true; G.selfCheck = false;
    G.score += pts; G.streak = ok ? G.streak + 1 : 0; G.best = Math.max(G.best, G.streak);
    G.results.push({ id: d.id, ok });
    if (ok) beep(1320, 120, 0.05);
    showAll();
    const sc = document.getElementById('soloScore'); if (sc) sc.innerHTML = soloScore();
    const w = document.getElementById('worth'); if (w) w.remove();
    const form = document.getElementById('guessForm'); if (form) form.hidden = true;
    const note = document.getElementById('tryNote'); if (note) note.textContent = '';
    const last = G.i + 1 >= G.ds.length;
    document.getElementById('soloCtl').innerHTML = `
      <div style="width:100%;display:flex;flex-direction:column;gap:12px;align-items:center">
        <p class="feedback ${ok ? 'ok' : 'no'}">${ok ? `Right! +${pts}${G.streak > 2 ? ` · 🔥 ${G.streak} in a row` : ''}` : G.timeUp ? "Time's up" : 'Not this time'}</p>
        ${answerBox(d)}
        <button class="btn primary" id="nextBtn" style="min-width:200px">${last ? 'See your score' : 'Next dialogue'}</button>
      </div>`;
    const next = () => { G.i++; last ? endScreen() : soloQuestion(); };
    document.getElementById('nextBtn').onclick = next;
    document.getElementById('nextBtn').focus();
    keyHandler = e => { if (e.key === ' ' || e.key === 'Enter') { next(); return true; } };
  }

  /* ── page chrome ── */
  document.getElementById('themeToggle').addEventListener('click', () => {
    const light = document.documentElement.classList.toggle('light');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
  });
  document.getElementById('fsBtn').addEventListener('click', toggleFullscreen);

  window.DL = { lines, schedule, guessOK, S, get G() { return G; }, timer, worth: () => worth(), BASE };
  renderSetup();
}
