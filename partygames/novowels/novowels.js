/* Movies Without Vowels — guess the film from its name with the vowels and spaces taken out.
   DLCHHTH is Dil Chahta Hai. Host mode (one screen, teams or players shout, host taps who got it first)
   and solo mode (type the title, or say whether you had it). Titles come from the Dumb Charades list
   (charades/titles.js) and the emoji quiz's film answers. */
{
  const T = window.CHARADES_TITLES || { ADULT_FILMS: [], HOLLYWOOD_FILMS: [] };
  const app = document.getElementById('app');
  const TEAM_COLORS = ['#e45a5a', '#3d8fe0', '#e9a630', '#3fb77a', '#a66bd8', '#2bb3b3'];
  const DEFAULT_TEAMS = ['Masala', 'Tadka', 'Chutney', 'Achaar', 'Pakoda', 'Jalebi'];
  const MAX_TEAMS = 6;
  const ROUND = 10;               // score table after every 10 films in host mode
  const BASE = 20;                // 20 for a right answer, halved for each help used: 20, 10 or 5
  const KIND = { film: 'Bollywood film', hfilm: 'Hollywood film' };
  const KIND_EMOJI = { film: '🎬', hfilm: '🎥' };

  /* ── helpers ── */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const plain = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

  // One word without its vowels: "Chahta" → "CHHT". Y stays (Gully Boy → GLLYBY), numbers stay.
  const squeezeWord = w => plain(w).replace(/[^A-Z0-9]/g, '').replace(/[AEIOU]/g, '');
  // The clue: every word squeezed and joined with no spaces, except that a number keeps a space
  // on each side so 3 Idiots reads "3 DTS", as in the game this is based on.
  function clueOf(title) {
    const parts = String(title).split(/[\s\-]+/).map(squeezeWord).filter(Boolean);
    let out = '';
    parts.forEach((p, i) => {
      const prev = parts[i - 1];
      const gap = i > 0 && (/^\d/.test(p) || /\d$/.test(prev));
      out += (gap ? ' ' : '') + p;
    });
    return out.replace(/(\d)([A-Z])/g, '$1 $2').replace(/([A-Z])(\d)/g, '$1 $2');
  }
  // The "show the gaps" hint: the same letters, one block for each word.
  const gapsOf = title => String(title).split(/[\s\-]+/).map(squeezeWord).filter(Boolean).join(' ');

  /* ── the film list ── */
  const films = [];
  const byClue = new Map();
  const addFilm = (t, kind, level) => {
    const clue = clueOf(t);
    // Leave out titles that squeeze down to one letter (Up → P, Uri → R): nobody could guess them.
    if (clue.replace(/[^A-Z]/g, '').length < 2) return;
    const k = kind + ':' + clue;
    if (byClue.has(k)) { const f = byClue.get(k); if (t !== f.t && !f.alts.includes(t)) f.alts.push(t); return; }
    const f = { id: 'nv:' + k, t, kind, level, clue, alts: [] };
    byClue.set(k, f); films.push(f);
  };
  T.ADULT_FILMS.forEach(([t, l]) => addFilm(t, 'film', l));
  (T.HOLLYWOOD_FILMS || []).forEach(([t, l]) => addFilm(t, 'hfilm', l));
  (window.EMOJI_QUIZ || []).filter(q => q.cat === 'movie').forEach(q => addFilm(q.answer, 'film', 2));

  function pool() {
    return films.filter(x =>
      (S.cat === 'both' || x.kind === S.cat) &&
      (S.level === 'all' || (S.level === 'easy' ? x.level === 1 : x.level >= 2)));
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
  // Pick n films for this game from the deck.
  function pickFilms(n) {
    const p = pool();
    return deckOrder(p, 'nv-played', n === 'all' ? p.length : Math.min(n, p.length));
  }
  function markPlayed(id) {
    const p = store.get('nv-played', []);
    if (!p.includes(id)) { p.push(id); store.set('nv-played', p); }
  }
  // Four titles: the answer plus three of the same kind with a clue of about the same length.
  function optionsFor(f) {
    const same = films.filter(x => x.kind === f.kind && x.id !== f.id);
    const close = shuffle(same.filter(x => Math.abs(x.clue.length - f.clue.length) <= 3));
    const others = close.concat(shuffle(same.filter(x => !close.includes(x)))).slice(0, 3);
    return shuffle([f, ...others]).map(x => x.t);
  }

  // Forgiving match for typed titles (same as the emoji quiz): Hindi spelled in English varies a lot.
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
  // A guess counts when it is close to the title (spelling is forgiving) and its consonants are
  // the clue's, give or take one slip in a long title. That keeps Don from passing for Dhoom.
  // Typing the clue back (no vowels) doesn't count, unless the title itself has no vowels (PK, RRR).
  const letters = s => plain(s).replace(/[^A-Z0-9]/g, '');
  function guessOK(guess, f) {
    const g = letters(guess);
    if (/[AEIOU]/.test(plain(f.t)) && !/[AEIOU]/.test(g)) return false;
    return [f.t, ...f.alts].some(t => {
      if (g === letters(t)) return true;
      const want = letters(t).replace(/[AEIOU]/g, ''), got = g.replace(/[AEIOU]/g, '');
      return titleMatch(guess, t) && distance(got, want) <= Math.floor(want.length / 6);
    });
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

  /* ── timer (one at a time; beeps in the last 5 seconds) ── */
  const timer = {
    id: null, end: 0, total: 0, onEnd: null, lastBeep: -1,
    start(sec, onEnd) {
      this.stop(); if (!sec) { this.paint(); return; }
      this.total = sec; this.end = Date.now() + sec * 1000; this.onEnd = onEnd; this.lastBeep = -1;
      this.id = setInterval(() => this.tick(), 250); this.paint();
    },
    left() { return Math.max(0, Math.ceil((this.end - Date.now()) / 1000)); },
    tick() {
      this.paint();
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
  const saved = store.get('nv-setup', {});
  const S = {
    mode: ['host', 'solo'].includes(saved.mode) ? saved.mode : 'host',
    cat: ['both', 'film', 'hfilm'].includes(saved.cat) ? saved.cat : 'film',
    level: ['easy', 'all', 'tough'].includes(saved.level) ? saved.level : 'all',
    count: [10, 20, 30, 'all'].includes(saved.count) ? saved.count : 20,
    timer: [0, 30, 60].includes(saved.timer) ? saved.timer : 30,
    sound: saved.sound !== false,
    teams: Array.isArray(saved.teams) && saved.teams.length >= 2 ? saved.teams.slice(0, MAX_TEAMS) : DEFAULT_TEAMS.slice(0, 2)
  };
  const saveSettings = () => store.set('nv-setup', S);

  function renderSetup() {
    timer.stop(); G = null;
    show(`
      <div class="setup">
        <div>
          <h1>Movies Without Vowels</h1>
          <p class="lead muted" style="margin-top:10px">The vowels and the spaces are gone. Whoever works out the film first wins the points.</p>
          <div class="nv-sample" aria-hidden="true"><span class="nv-sq">DLCHHTH</span><span class="nv-arrow">→</span><span>Dil Chahta Hai</span></div>
        </div>
        <div>
          <span class="field-label">How are you playing?</span>
          <div class="modes two">
            <button type="button" class="mode" data-mode="host" aria-pressed="${S.mode === 'host'}"><span class="ic">📺</span><span class="txt"><b>Host a group</b><span>One screen. Everyone shouts, you tap who got it first.</span></span></button>
            <button type="button" class="mode" data-mode="solo" aria-pressed="${S.mode === 'solo'}"><span class="ic">🙋</span><span class="txt"><b>Solo</b><span>Play on your own. Type the film, or show four titles if you're stuck.</span></span></button>
          </div>
        </div>
        <div>
          <span class="field-label">Films</span>
          ${chips('cat', [['film', 'Bollywood'], ['hfilm', 'Hollywood'], ['both', 'Both']], S.cat)}
          <div style="height:10px"></div>
          ${chips('level', [['easy', 'Easy'], ['all', 'Mixed'], ['tough', 'Tough and classics']], S.level)}
          <p class="field-note" id="poolNote"></p>
        </div>
        <div><span class="field-label">How many films</span>${chips('count', [[10, '10'], [20, '20'], [30, '30'], ['all', 'All']], S.count)}</div>
        <div id="teamsBox" ${S.mode === 'host' ? '' : 'hidden'}>
          <span class="field-label">Teams or players</span>
          <div class="teams" id="teams"></div>
        </div>
        <div><span class="field-label">Timer for each film</span>${chips('timer', [[0, 'Off'], [30, '30 seconds'], [60, '60 seconds']], S.timer)}</div>
        <div><span class="field-label">Sound</span>${chips('sound', [['true', 'Beep at the end'], ['false', 'Silent']], S.sound)}</div>
        <button class="btn primary block" id="start" style="min-height:56px;font-size:18px">Start game</button>
      </div>`);
    renderTeams(); poolNote();
    app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
      S.mode = b.dataset.mode; saveSettings();
      app.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b));
      document.getElementById('teamsBox').hidden = S.mode !== 'host';
    });
    for (const k of ['cat', 'level', 'count', 'timer', 'sound']) app.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => {
      const v = b.dataset[k];
      S[k] = k === 'sound' ? v === 'true' : (k === 'cat' || k === 'level' || v === 'all') ? v : Number(v);
      saveSettings();
      app.querySelectorAll(`[data-${k}]`).forEach(x => x.setAttribute('aria-pressed', x === b));
      poolNote();
    });
    document.getElementById('start').onclick = startGame;
  }
  function poolNote() {
    const n = document.getElementById('poolNote');
    if (n) n.textContent = `${pool().length} films to guess.`;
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
    if (!pool().length) { S.level = 'all'; S.cat = 'both'; saveSettings(); }
    const fs = pickFilms(S.count);
    if (S.sound) beep(660, 1, 0.001);   // unlock sound on this tap (phones only allow it after a touch)
    G = { mode: S.mode, fs, i: 0, gaps: false, optsShown: false, done: false, results: [], scores: S.teams.map(() => 0), score: 0, streak: 0, best: 0, tries: 0 };
    S.mode === 'solo' ? soloQuestion() : hostQuestion();
  }

  /* ── shared play pieces ── */
  let G = null;
  const cur = () => G.fs[G.i];
  const worth = (gaps, opts) => BASE / (gaps ? 2 : 1) / (opts ? 2 : 1);
  const kindChip = f => `<span class="cat">${KIND_EMOJI[f.kind]} ${KIND[f.kind]}</span>`;
  // The clue gets smaller as it gets longer so it stays on one line where it can.
  const clueBox = (f, extra) => `
    <div class="nv-clue ${extra || ''}" style="--n:${Math.max(4, f.clue.length)}">
      <span class="nv-letters" id="nvLetters" aria-label="${esc(f.clue.split('').join(' '))}">${esc(G.gaps ? gapsOf(f.t) : f.clue)}</span>
    </div>`;
  const helpButtons = () => `
        <button class="btn" id="gapsBtn" ${G.gaps ? 'disabled' : ''}>␣ Show the gaps <small class="cost">halves points</small></button>
        <button class="btn" id="optsBtn" ${G.optsShown ? 'disabled' : ''}>🔤 Show options <small class="cost">halves points</small></button>`;
  const worthNote = () => `<p class="worth" id="worth">Worth <b>${worth(G.gaps, G.optsShown)}</b> points</p>`;
  function paintWorth() { const w = document.getElementById('worth'); if (w) w.innerHTML = `Worth <b>${worth(G.gaps, G.optsShown)}</b> points`; }
  function showGaps() {
    if (G.gaps || G.done) return; G.gaps = true;
    const l = document.getElementById('nvLetters'); if (l) l.textContent = gapsOf(cur().t);
    const b = document.getElementById('gapsBtn'); if (b) b.disabled = true;
    paintWorth();
  }
  function showOptions(clickable) {
    if (G.optsShown || G.done) return; G.optsShown = true;
    const box = document.getElementById('optsArea');
    box.innerHTML = `<div class="opts">${G.opts.map((o, i) => clickable
      ? `<button class="opt" data-o="${i}"><span class="k">${'ABCD'[i]}</span>${esc(o)}</button>`
      : `<div class="opt" style="cursor:default"><span class="k">${'ABCD'[i]}</span>${esc(o)}</div>`).join('')}</div>`;
    if (clickable) box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => soloPick(Number(b.dataset.o)));
    const b = document.getElementById('optsBtn'); if (b) b.disabled = true;
    paintWorth();
  }
  function usedText() {
    const u = [G.gaps && 'the gaps', G.optsShown && 'the options'].filter(Boolean);
    return u.length ? ` ${u.join(' and ')} ${u.length > 1 ? 'were' : 'was'} shown, so it's worth ${worth(G.gaps, G.optsShown)}.` : '';
  }
  // The full name, shown once the answer is revealed.
  const answerBox = f => `
    <div class="answer"><div class="title">${esc(f.t)}</div><div class="meta">${KIND[f.kind]}</div></div>`;

  /* ── host mode ── */
  const dot = i => `<span class="team-dot" style="display:inline-block;background:${TEAM_COLORS[i]};margin-right:8px"></span>`;
  const scoreStrip = () => `<div class="scores">${S.teams.map((t, i) =>
    `<div class="s"><span>${dot(i)}${esc(t)}</span><b>${G.scores[i]}</b></div>`).join('')}</div>`;
  const qbar = f => `
    <div class="qbar">
      <span>Film ${G.i + 1} of ${G.fs.length} · ${kindChip(f)}</span>
      <span class="timer" id="timer" hidden></span>
    </div>
    <div class="timebar" id="timebar" hidden><i></i></div>`;

  function hostQuestion() {
    const f = cur(); G.gaps = false; G.optsShown = false; G.done = false; G.opts = optionsFor(f); markPlayed(f.id);
    show(`
      ${qbar(f)}
      ${clueBox(f)}
      <div id="optsArea"></div>
      ${worthNote()}
      <div class="controls">${helpButtons()}
        <button class="btn primary" id="revealBtn">Reveal the film</button>
      </div>
      ${scoreStrip()}
      <p class="keys"><kbd>G</kbd> gaps · <kbd>O</kbd> options · <kbd>Space</kbd> reveal · <kbd>F</kbd> full screen</p>`,
      e => {
        if (e.key === 'g' || e.key === 'G') { showGaps(); return true; }
        if (e.key === 'o' || e.key === 'O') { showOptions(false); return true; }
        if (e.key === ' ' || e.key === 'Enter') { hostReveal(); return true; }
      });
    document.getElementById('gapsBtn').onclick = showGaps;
    document.getElementById('optsBtn').onclick = () => showOptions(false);
    document.getElementById('revealBtn').onclick = hostReveal;
    timer.start(S.timer, () => hostReveal(true));
  }
  function hostReveal(timeUp) {
    timer.stop(); G.done = true;
    const f = cur(), pts = worth(G.gaps, G.optsShown);
    show(`
      ${qbar(f)}
      ${clueBox(f, 'small')}
      ${timeUp === true ? `<p class="feedback no">Time's up</p>` : ''}
      ${answerBox(f)}
      <p class="award-label">Who got it first?${usedText().replace(/^ (.)/, (m, c) => ' ' + c.toUpperCase())}</p>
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
    if (t >= 0) G.scores[t] += worth(G.gaps, G.optsShown);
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
      const f = filmById(id); return f ? `<li><span class="nv-sq">${esc(f.clue)}</span><span><b>${esc(f.t)}</b><small>${KIND[f.kind]}</small></span></li>` : '';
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
      const bestKey = 'nv-best-' + S.cat, best = store.get(bestKey, 0), isBest = G.score > best;
      if (isBest) store.set(bestKey, G.score);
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
    const f = cur(); G.gaps = false; G.optsShown = false; G.done = false; G.tries = 0; G.timeUp = false; G.opts = optionsFor(f); markPlayed(f.id);
    show(`
      <div class="qbar">
        <span>Film ${G.i + 1} of ${G.fs.length} · ${kindChip(f)}</span>
        <span><span class="timer" id="timer" hidden></span> <span id="soloScore">${soloScore()}</span></span>
      </div>
      <div class="timebar" id="timebar" hidden><i></i></div>
      ${clueBox(f, 'small')}
      <form class="nv-guess" id="guessForm" autocomplete="off">
        <input type="text" id="guess" placeholder="Type the film" aria-label="Your guess" autocapitalize="words" spellcheck="false"/>
        <button class="btn primary" type="submit">Check</button>
      </form>
      <p class="nv-try" id="tryNote" aria-live="polite"></p>
      <div id="optsArea"></div>
      ${worthNote()}
      <div class="controls" id="soloCtl">${helpButtons()}
        <button class="btn" id="revealBtn">I know it, show the film</button>
      </div>`,
      e => {
        const k = e.key.toLowerCase();
        if (G.optsShown && 'abcd'.includes(k) && k.length === 1) { soloPick('abcd'.indexOf(k)); return true; }
        if (k === 'g') { showGaps(); return true; }
        if (k === 'o') { showOptions(true); return true; }
      });
    const inp = document.getElementById('guess');
    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) inp.focus();
    document.getElementById('guessForm').onsubmit = e => { e.preventDefault(); soloTyped(inp.value); };
    document.getElementById('gapsBtn').onclick = showGaps;
    document.getElementById('optsBtn').onclick = () => showOptions(true);
    document.getElementById('revealBtn').onclick = soloSelfCheck;
    timer.start(S.timer, () => { G.timeUp = true; soloFinish(false); });
  }
  function soloTyped(guess) {
    if (G.done || !guess.trim()) return;
    const f = cur(), note = document.getElementById('tryNote');
    if (guessOK(guess, f)) return soloFinish(true);
    G.tries++;
    const noVowels = /[AEIOU]/.test(plain(f.t)) && !/[AEIOU]/.test(plain(guess).replace(/[^A-Z]/g, ''));
    note.textContent = noVowels ? 'Type the full name, with the vowels.' : `Not "${guess.trim()}". Try again${G.tries >= 2 && !G.gaps ? ', or show the gaps' : ''}.`;
    note.classList.remove('shake'); void note.offsetWidth; note.classList.add('shake');
    const inp = document.getElementById('guess'); inp.select();
  }
  // Worked it out in their head: show the film and let them say whether they had it.
  function soloSelfCheck() {
    if (G.done) return;
    timer.stop();
    const f = cur();
    document.getElementById('optsArea').innerHTML = '';
    document.getElementById('guessForm').hidden = true;
    document.getElementById('tryNote').textContent = '';
    document.getElementById('soloCtl').innerHTML = `
      <div style="width:100%;display:flex;flex-direction:column;gap:12px;align-items:center">
        ${answerBox(f)}
        <p class="muted">Did you get it?</p>
        <div class="controls"><button class="btn primary" id="gotIt">Yes, I got it</button><button class="btn" id="missed">No</button></div>
      </div>`;
    document.getElementById('gotIt').onclick = () => soloFinish(true);
    document.getElementById('missed').onclick = () => soloFinish(false);
    keyHandler = e => { const k = e.key.toLowerCase(); if (k === 'y') { soloFinish(true); return true; } if (k === 'n') { soloFinish(false); return true; } };
  }
  function soloPick(i) {
    if (G.done) return;
    const f = cur(), ok = G.opts[i] === f.t;
    app.querySelectorAll('[data-o]').forEach((b, k) => {
      b.disabled = true;
      if (G.opts[k] === f.t) b.classList.add('right');
      else if (k === i) b.classList.add('wrong');
      else b.classList.add('dim');
    });
    soloFinish(ok);
  }
  function soloFinish(ok) {
    if (G.done) return;
    timer.stop();
    const f = cur(), pts = ok ? worth(G.gaps, G.optsShown) : 0;
    G.done = true;
    G.score += pts; G.streak = ok ? G.streak + 1 : 0; G.best = Math.max(G.best, G.streak);
    G.results.push({ id: f.id, ok });
    if (ok) beep(1320, 120, 0.05);
    const sc = document.getElementById('soloScore'); if (sc) sc.innerHTML = soloScore();
    const w = document.getElementById('worth'); if (w) w.remove();
    const form = document.getElementById('guessForm'); if (form) form.hidden = true;
    const note = document.getElementById('tryNote'); if (note) note.textContent = '';
    app.querySelectorAll('[data-o]').forEach(b => { b.disabled = true; if (b.textContent.slice(1) === f.t) b.classList.add('right'); });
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

  window.NV = { films, pool, clueOf, gapsOf, guessOK, S, get G() { return G; }, timer, BASE };
  renderSetup();
}
