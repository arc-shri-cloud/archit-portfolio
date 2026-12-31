/* 3 Characters Only — three character names from one Bollywood film appear one at a time: the first at
   second 1, the second at second 5 and the third at second 10. Then there are 20 more seconds to name the
   film, so a round is 30 seconds. The fewer names you needed, the more it's worth. Host mode (one screen,
   teams or players shout, the host taps who got it first) and solo mode (type the film, or say whether
   you had it). The films are in characters/films.js. */
{
  const app = document.getElementById('app');
  const TEAM_COLORS = ['#e45a5a', '#3d8fe0', '#e9a630', '#3fb77a', '#a66bd8', '#2bb3b3'];
  const DEFAULT_TEAMS = ['Masala', 'Tadka', 'Chutney', 'Achaar', 'Pakoda', 'Jalebi'];
  const MAX_TEAMS = 6;
  const ROUND = 10;               // score table after every 10 films in host mode
  const REVEAL = [1, 5, 10];      // the second each name appears
  const TOTAL = 30;               // seconds in a round: 20 more after the third name
  const POINTS = [20, 20, 10, 5]; // worth with 0, 1, 2 or 3 names showing

  /* ── helpers ── */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ── the film list ── */
  const films = (window.THREE_CHARS || []).filter(r => r && r[0] && Array.isArray(r[1]) && r[1].length === 3)
    .map(([t, chars, alts]) => ({ id: 'tc:' + t, t, chars, alts: alts || [] }));

  // Shuffled deck: nothing comes back until every film has been played on this device.
  // When the deck runs out, a new round of it starts; the newer half of the last round stays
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
  const pickFilms = n => deckOrder(films, 'tc-played', n === 'all' ? films.length : Math.min(n, films.length));
  function markPlayed(id) {
    const p = store.get('tc-played', []);
    if (!p.includes(id)) { p.push(id); store.set('tc-played', p); }
  }

  // Forgiving match for typed titles (same as the other games): Hindi spelled in English varies a lot.
  function simplify(t) {
    return String(t).toLowerCase().normalize('NFKD').replace(/^\s*the\s+/, '').replace(/[^a-z0-9]/g, '')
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
  const raw = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
  function titleMatch(guess, answer) {
    const g = simplify(guess), a = simplify(answer);
    if (raw(guess) === raw(answer)) return true;          // short titles like PK typed exactly
    if (!g || g.length < 2) return false;
    if (g === a) return true;
    return distance(g, a) <= Math.max(1, Math.floor(a.length * 0.2));
  }
  // A guess counts when it is close to the title or one of its other names, and no other film in the
  // list is a closer match. That keeps Dhoom from passing for Don.
  function closeness(guess, f) {
    let best = Infinity;
    for (const t of [f.t, ...f.alts]) {
      if (raw(guess) === raw(t)) return -1;
      if (titleMatch(guess, t)) best = Math.min(best, distance(simplify(guess), simplify(t)));
    }
    return best;
  }
  function guessOK(guess, f) {
    if (!String(guess).trim()) return false;
    const mine = closeness(guess, f);
    if (mine === Infinity) return false;
    return !films.some(x => x.id !== f.id && closeness(guess, x) < mine);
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
  const saved = store.get('tc-setup', {});
  const S = {
    mode: ['host', 'solo'].includes(saved.mode) ? saved.mode : 'host',
    count: [10, 20, 30, 'all'].includes(saved.count) ? saved.count : 20,
    sound: saved.sound !== false,
    teams: Array.isArray(saved.teams) && saved.teams.length >= 2 ? saved.teams.slice(0, MAX_TEAMS) : DEFAULT_TEAMS.slice(0, 2)
  };
  const saveSettings = () => store.set('tc-setup', S);

  function renderSetup() {
    timer.stop(); G = null;
    show(`
      <div class="setup">
        <div>
          <h1>3 Characters Only</h1>
          <p class="lead muted" style="margin-top:10px">Three characters from one Bollywood film, shown one at a time. Name the film before anyone else. The fewer names you need, the more it's worth.</p>
          <div class="tc-sample" aria-hidden="true">
            <span class="tc-chip">Soorma Bhopali</span><span class="tc-chip">Thakur</span><span class="tc-chip">Gabbar Singh</span>
            <span class="tc-arrow">→ Sholay</span>
          </div>
        </div>
        <div>
          <span class="field-label">How are you playing?</span>
          <div class="modes two">
            <button type="button" class="mode" data-mode="host" aria-pressed="${S.mode === 'host'}"><span class="ic">📺</span><span class="txt"><b>Host a group</b><span>One screen. Everyone shouts, you tap who got it first.</span></span></button>
            <button type="button" class="mode" data-mode="solo" aria-pressed="${S.mode === 'solo'}"><span class="ic">🙋</span><span class="txt"><b>Solo</b><span>Play on your own. Type the film, or check yourself.</span></span></button>
          </div>
        </div>
        <div><span class="field-label">How many films</span>${chips('count', [[10, '10'], [20, '20'], [30, '30'], ['all', `All ${films.length}`]], S.count)}</div>
        <div id="teamsBox" ${S.mode === 'host' ? '' : 'hidden'}>
          <span class="field-label">Teams or players</span>
          <div class="teams" id="teams"></div>
        </div>
        <div>
          <span class="field-label">How a round goes</span>
          <ol class="tc-how">
            <li><b>0:01</b>First name<span>20 points</span></li>
            <li><b>0:05</b>Second name<span>10 points</span></li>
            <li><b>0:10</b>Third name<span>5 points</span></li>
            <li><b>0:30</b>Time's up<span>0 points</span></li>
          </ol>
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
    for (const k of ['count', 'sound']) app.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => {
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
    const fs = pickFilms(S.count);
    if (S.sound) beep(660, 1, 0.001);   // unlock sound on this tap (phones only allow it after a touch)
    G = { mode: S.mode, fs, i: 0, shown: 0, done: false, results: [], scores: S.teams.map(() => 0), score: 0, streak: 0, best: 0, tries: 0 };
    S.mode === 'solo' ? soloQuestion() : hostQuestion();
  }

  /* ── shared play pieces ── */
  let G = null;
  const cur = () => G.fs[G.i];
  const worth = () => POINTS[G.shown];
  const charBox = (f, all) => `
    <div class="tc-names" id="tcNames">
      ${f.chars.map((c, i) => `<div class="tc-card ${all ? 'on' : ''}" data-c="${i}">
        <span class="n">${i + 1}</span>
        <span class="nm">${esc(c)}</span>
        <span class="wait">at 0:${String(REVEAL[i]).padStart(2, '0')}</span>
      </div>`).join('')}
    </div>`;
  function paintShown() {
    document.querySelectorAll('[data-c]').forEach(el => el.classList.toggle('on', Number(el.dataset.c) < G.shown));
    paintWorth();
  }
  // Called by the timer: show every name whose time has come.
  function onTick(gone) {
    if (G.done) return;
    let n = 0; while (n < REVEAL.length && gone >= REVEAL[n]) n++;
    if (n > G.shown) { G.shown = n; paintShown(); beep(520, 60, 0.04); }
  }
  function prepareRound() {
    G.shown = 0; G.done = false; G.tries = 0; G.timeUp = false; G.selfCheck = false;
    markPlayed(cur().id);
  }
  const worthNote = () => `<p class="worth" id="worth">${G.shown ? `Worth <b>${worth()}</b> points` : 'Get ready…'}</p>`;
  function paintWorth() { const w = document.getElementById('worth'); if (w) w.innerHTML = G.shown ? `Worth <b>${worth()}</b> points` : 'Get ready…'; }
  const answerBox = f => `
    <div class="answer"><div class="title">${esc(f.t)}</div><div class="meta">${f.chars.map(esc).join(' · ')}</div></div>`;
  const namesText = () => `${G.shown} ${G.shown === 1 ? 'name' : 'names'} showing`;

  /* ── host mode ── */
  const dot = i => `<span class="team-dot" style="display:inline-block;background:${TEAM_COLORS[i]};margin-right:8px"></span>`;
  const scoreStrip = () => `<div class="scores">${S.teams.map((t, i) =>
    `<div class="s"><span>${dot(i)}${esc(t)}</span><b>${G.scores[i]}</b></div>`).join('')}</div>`;
  const qbar = () => `
    <div class="qbar">
      <span>Film ${G.i + 1} of ${G.fs.length} · <span class="cat">🎬 Bollywood film</span></span>
      <span class="timer" id="timer" hidden></span>
    </div>
    <div class="timebar" id="timebar" hidden><i></i></div>`;

  function hostQuestion() {
    prepareRound();
    const f = cur();
    show(`
      ${qbar()}
      ${charBox(f)}
      ${worthNote()}
      <div class="controls">
        <button class="btn primary" id="revealBtn">Someone has it: show the film</button>
      </div>
      ${scoreStrip()}
      <p class="keys"><kbd>Space</kbd> show the film · <kbd>F</kbd> full screen</p>`,
      e => { if (e.key === ' ' || e.key === 'Enter') { hostReveal(); return true; } });
    document.getElementById('revealBtn').onclick = () => hostReveal();
    timer.start(TOTAL, () => hostReveal(true), onTick);
  }
  function hostReveal(timeUp) {
    if (G.done) return;
    timer.stop();
    const pts = worth();   // what it was worth when they called it
    G.done = true; G.pts = pts;
    const f = cur();
    show(`
      ${qbar()}
      ${timeUp === true ? `<p class="feedback no">Time's up</p>` : ''}
      ${answerBox(f)}
      <p class="award-label">Who got it first?${timeUp === true ? '' : ` It was worth ${pts} with ${namesText()}.`}</p>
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
    const f = cur();
    if (t >= 0) G.scores[t] += G.pts;
    G.results.push({ id: f.id, ok: t >= 0, by: t });
    G.i++;
    if (G.i >= G.fs.length) return endScreen();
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
  const filmById = id => films.find(x => x.id === id);
  function missedHTML(ids, label) {
    if (!ids.length) return '';
    return `<details class="missed"><summary>${label} (${ids.length})</summary><ul>${ids.map(id => {
      const f = filmById(id); return f ? `<li><span class="q">${esc(f.t)}</span><span><small>${f.chars.map(esc).join(' · ')}</small></span></li>` : '';
    }).join('')}</ul></details>`;
  }
  const teamRows = () => S.teams.map((t, i) => ({ name: t, score: G.scores[i], i }));

  function between() {
    show(`
      <h2 class="screen-title">Scores so far</h2>
      <p class="lead muted">${G.i} of ${G.fs.length} done</p>
      ${boardHTML(teamRows())}
      <div class="controls"><button class="btn primary" id="next">Next ${Math.min(ROUND, G.fs.length - G.i)} films</button></div>`,
      e => { if (e.key === ' ' || e.key === 'Enter') { hostQuestion(); return true; } });
    document.getElementById('next').onclick = hostQuestion;
  }
  function endScreen() {
    timer.stop();
    let head, board, missed;
    if (G.mode === 'solo') {
      const right = G.results.filter(r => r.ok).length;
      const best = store.get('tc-best', 0), isBest = G.score > best;
      if (isBest) store.set('tc-best', G.score);
      head = `<div class="trophy">${right >= G.fs.length * 0.7 ? '🏆' : right >= G.fs.length * 0.4 ? '🎬' : '🍿'}</div>
        <h2 class="screen-title">${G.score} points</h2>
        <p class="lead muted">${right} of ${G.fs.length} right · longest streak ${G.best}${isBest ? ' · a new best on this phone!' : best ? ` · your best is ${best}` : ''}</p>`;
      board = '';
      missed = missedHTML(G.results.filter(r => !r.ok).map(r => r.id), 'Ones you missed');
    } else {
      head = `<div class="trophy">🏆</div><h2 class="screen-title">${winnerLine(teamRows())}</h2>`;
      board = boardHTML(teamRows());
      missed = missedHTML(G.results.filter(r => !r.ok).map(r => r.id), 'Films nobody got');
    }
    show(`${head}${board}${missed}
      <div class="controls">
        <button class="btn primary" id="again">Play again, new films</button>
        <button class="btn" id="setupBtn">Change setup</button>
      </div>`);
    document.getElementById('again').onclick = startGame;
    document.getElementById('setupBtn').onclick = renderSetup;
  }

  /* ── solo mode ── */
  const soloScore = () => `Score <b style="color:var(--text)">${G.score}</b>${G.streak > 1 ? ` · 🔥 ${G.streak}` : ''}`;
  function soloQuestion() {
    prepareRound();
    const f = cur();
    show(`
      <div class="qbar">
        <span>Film ${G.i + 1} of ${G.fs.length}</span>
        <span><span class="timer" id="timer" hidden></span> <span id="soloScore">${soloScore()}</span></span>
      </div>
      <div class="timebar" id="timebar" hidden><i></i></div>
      ${charBox(f)}
      <form class="tc-guess" id="guessForm" autocomplete="off">
        <input type="text" id="guess" placeholder="Type the film" aria-label="Your guess" autocapitalize="words" spellcheck="false"/>
        <button class="btn primary" type="submit">Check</button>
      </form>
      <p class="tc-try" id="tryNote" aria-live="polite"></p>
      ${worthNote()}
      <div class="controls" id="soloCtl">
        <button class="btn" id="revealBtn">I know it, show the film</button>
      </div>`);
    const inp = document.getElementById('guess');
    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) inp.focus();
    document.getElementById('guessForm').onsubmit = e => { e.preventDefault(); soloTyped(inp.value); };
    document.getElementById('revealBtn').onclick = soloSelfCheck;
    timer.start(TOTAL, () => { G.timeUp = true; soloFinish(false); }, onTick);
  }
  function soloTyped(guess) {
    if (G.done || !guess.trim()) return;
    const f = cur(), note = document.getElementById('tryNote');
    if (guessOK(guess, f)) return soloFinish(true);
    G.tries++;
    note.textContent = `Not "${guess.trim()}". Try again.`;
    note.classList.remove('shake'); void note.offsetWidth; note.classList.add('shake');
    document.getElementById('guess').select();
  }
  // Worked it out in their head: stop the clock, show the film and let them say whether they had it.
  function soloSelfCheck() {
    if (G.done) return;
    timer.stop();
    G.selfCheck = true; G.pts = worth();
    const f = cur();
    document.getElementById('guessForm').hidden = true;
    document.getElementById('tryNote').textContent = '';
    const w = document.getElementById('worth'); if (w) w.remove();
    document.getElementById('soloCtl').innerHTML = `
      <div style="width:100%;display:flex;flex-direction:column;gap:12px;align-items:center">
        ${answerBox(f)}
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
    const f = cur(), pts = ok ? (G.selfCheck ? G.pts : worth()) : 0;
    G.done = true; G.selfCheck = false;
    G.score += pts; G.streak = ok ? G.streak + 1 : 0; G.best = Math.max(G.best, G.streak);
    G.results.push({ id: f.id, ok });
    if (ok) beep(1320, 120, 0.05);
    document.querySelectorAll('[data-c]').forEach(el => el.classList.add('on'));
    const sc = document.getElementById('soloScore'); if (sc) sc.innerHTML = soloScore();
    const w = document.getElementById('worth'); if (w) w.remove();
    const form = document.getElementById('guessForm'); if (form) form.hidden = true;
    const note = document.getElementById('tryNote'); if (note) note.textContent = '';
    const last = G.i + 1 >= G.fs.length;
    document.getElementById('soloCtl').innerHTML = `
      <div style="width:100%;display:flex;flex-direction:column;gap:12px;align-items:center">
        <p class="feedback ${ok ? 'ok' : 'no'}">${ok ? `Right! +${pts}${G.streak > 2 ? ` · 🔥 ${G.streak} in a row` : ''}` : G.timeUp ? "Time's up" : 'Not this time'}</p>
        ${answerBox(f)}
        <button class="btn primary" id="nextBtn" style="min-width:200px">${last ? 'See your score' : 'Next film'}</button>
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

  window.TC = { films, guessOK, deckOrder, S, get G() { return G; }, timer, REVEAL, TOTAL, POINTS, worth: () => worth() };
  renderSetup();
}
