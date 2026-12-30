/* What Am I? — a riddle game for kids. Each round shows a one-line riddle ("I have a trunk, but I
   never pack a bag") and the kids guess the animal, thing, place or cartoon. Two age levels:
   ages 5 to 8 pick from four big emoji answers, ages 9 to 15 type the answer (spelling is forgiving).
   Host mode (one screen, kids shout, the host taps who got it first) and solo mode.
   The riddles are in whatami/riddles.js. */
{
  const R = window.RIDDLES || { easy: {}, hard: {} };
  const app = document.getElementById('app');
  const TEAM_COLORS = ['#e45a5a', '#3d8fe0', '#e9a630', '#3fb77a', '#a66bd8', '#2bb3b3'];
  const DEFAULT_TEAMS = ['Tigers', 'Parrots', 'Rockets', 'Mangoes', 'Pandas', 'Stars'];
  const MAX_TEAMS = 6;
  const ROUND = 10;               // score table after every 10 riddles in host mode
  const BASE = 20;                // 20 for a right answer, halved for each help or wrong tap, never below 5
  const MIN = 5;
  const LEVEL = { easy: 'Ages 5 to 8', hard: 'Ages 9 to 15' };
  const KIND = { animal: 'Animals and birds', food: 'Food', thing: 'Things', nature: 'Places and nature', cartoon: 'Cartoons and heroes' };
  const KIND_EMOJI = { animal: '🐾', food: '🍎', thing: '🧸', nature: '🌍', cartoon: '📺' };

  /* ── helpers ── */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ── the riddle list ── */
  const riddles = [];
  for (const level of ['easy', 'hard']) for (const kind of Object.keys(KIND)) for (const row of (R[level] && R[level][kind]) || []) {
    const [t, em, clue, clue2, alts] = row;
    if (!t || !clue) continue;
    riddles.push({ id: 'wa:' + level + ':' + t, t, em: em || '❓', level, kind, clue, clue2: clue2 || '', alts: alts || [] });
  }

  const pool = () => riddles.filter(x => (S.level === 'mix' || x.level === S.level) && (S.cat === 'all' || x.kind === S.cat));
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
  function pickRiddles(n) {
    const p = pool();
    return deckOrder(p, 'wa-played', n === 'all' ? p.length : Math.min(n, p.length));
  }
  function markPlayed(id) {
    const p = store.get('wa-played', []);
    if (!p.includes(id)) { p.push(id); store.set('wa-played', p); }
  }
  // Four answers: the right one plus three others from the same level, the same kind first,
  // each with a different emoji so a little one can tell the pictures apart.
  function optionsFor(r) {
    const same = shuffle(riddles.filter(x => x.level === r.level && x.kind === r.kind && x.id !== r.id));
    const rest = shuffle(riddles.filter(x => x.level === r.level && x.kind !== r.kind));
    const picked = [], ems = new Set([r.em]);
    for (const x of same.concat(rest)) {
      if (picked.length === 3) break;
      if (ems.has(x.em)) continue;
      ems.add(x.em); picked.push(x);
    }
    return shuffle([r, ...picked]);
  }

  // Forgiving match for typed answers: "an elephant", "Elefant" and "haathi" all count for Elephant.
  function simplify(t) {
    return String(t).toLowerCase().normalize('NFKD')
      .replace(/^\s*(i\s*am|i'?m|it'?s|it\s+is)\s+/, '').replace(/^\s*(a|an|the)\s+/, '')
      .replace(/[^a-z0-9]/g, '')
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
  const raw = s => String(s).toLowerCase().normalize('NFKD').replace(/^\s*(a|an|the)\s+/, '').replace(/[^a-z0-9]/g, '');
  function nameMatch(guess, answer) {
    const g = simplify(guess), a = simplify(answer);
    if (raw(guess) === raw(answer)) return true;
    if (!g || g.length < 2) return false;
    if (g === a) return true;
    // Plurals count too: "elephants", "grape"
    if (g === a + 's' || g + 's' === a) return true;
    return distance(g, a) <= Math.max(1, Math.floor(a.length * 0.2));
  }
  // A guess counts when it is close to the answer or one of its other names, and no other answer
  // in the whole bank is a closer match. That keeps "cat" from passing for Bat.
  function closeness(guess, r) {
    let best = Infinity;
    for (const t of [r.t, ...r.alts]) {
      if (raw(guess) === raw(t)) return -1;
      if (nameMatch(guess, t)) best = Math.min(best, distance(simplify(guess), simplify(t)));
    }
    return best;
  }
  function guessOK(guess, r) {
    if (!String(guess).trim()) return false;
    const mine = closeness(guess, r);
    if (mine === Infinity) return false;
    return !riddles.some(x => x.id !== r.id && closeness(guess, x) < mine);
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

  /* ── reading the riddle out loud (for little ones who can't read yet) ── */
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  function pickVoice() {
    try {
      const vs = window.speechSynthesis.getVoices();
      return vs.find(v => /en[-_]IN/i.test(v.lang)) || vs.find(v => /^en[-_](GB|US)/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
    } catch (e) { return null; }
  }
  function speak(text) {
    if (!canSpeak) return;
    try {
      window.speechSynthesis.cancel();
      const u = new window.SpeechSynthesisUtterance(text);
      const v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-IN';
      u.rate = 0.9; u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function hush() { if (canSpeak) try { window.speechSynthesis.cancel(); } catch (e) {} }
  const sayText = () => { const r = cur(); return 'What am I? ' + r.clue + (G.clue2 ? ' ' + r.clue2 : ''); };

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
      t.hidden = false; t.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`; t.classList.toggle('low', low);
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
  const saved = store.get('wa-setup', {});
  const S = {
    mode: ['host', 'solo'].includes(saved.mode) ? saved.mode : 'host',
    level: ['easy', 'hard', 'mix'].includes(saved.level) ? saved.level : 'easy',
    cat: ['all', ...Object.keys(KIND)].includes(saved.cat) ? saved.cat : 'all',
    count: [10, 20, 30, 'all'].includes(saved.count) ? saved.count : 10,
    timer: [0, 30, 60].includes(saved.timer) ? saved.timer : 60,
    sound: saved.sound !== false,
    speak: saved.speak !== false,
    teams: Array.isArray(saved.teams) && saved.teams.length >= 2 ? saved.teams.slice(0, MAX_TEAMS) : DEFAULT_TEAMS.slice(0, 2)
  };
  const saveSettings = () => store.set('wa-setup', S);

  function renderSetup() {
    timer.stop(); hush(); G = null;
    show(`
      <div class="setup">
        <div>
          <h1>What Am I?</h1>
          <p class="lead muted" style="margin-top:10px">A riddle game for kids. Read the clue, guess the animal, thing, place or cartoon, and win the points.</p>
          <div class="wa-sample" aria-hidden="true">
            <span class="wa-quote">“I have a trunk, but I never pack a bag.”</span>
            <span class="wa-arrow">→ <span class="wa-em">🐘</span> Elephant</span>
          </div>
        </div>
        <div>
          <span class="field-label">How are you playing?</span>
          <div class="modes two">
            <button type="button" class="mode" data-mode="host" aria-pressed="${S.mode === 'host'}"><span class="ic">📺</span><span class="txt"><b>Host a group</b><span>One screen. Read the riddle out, the kids shout, you tap who got it first.</span></span></button>
            <button type="button" class="mode" data-mode="solo" aria-pressed="${S.mode === 'solo'}"><span class="ic">🙋</span><span class="txt"><b>Solo</b><span>One child plays. Tap the right picture, or type the answer.</span></span></button>
          </div>
        </div>
        <div>
          <span class="field-label">Who's playing?</span>
          <div class="modes three wa-levels">
            <button type="button" class="mode" data-level="easy" aria-pressed="${S.level === 'easy'}"><span class="ic">🧸</span><span class="txt"><b>Ages 5 to 8</b><span>Easy clues. Pick from four big pictures.</span></span></button>
            <button type="button" class="mode" data-level="hard" aria-pressed="${S.level === 'hard'}"><span class="ic">🚀</span><span class="txt"><b>Ages 9 to 15</b><span>Harder clues. Type or shout the answer.</span></span></button>
            <button type="button" class="mode" data-level="mix" aria-pressed="${S.level === 'mix'}"><span class="ic">🎲</span><span class="txt"><b>Mix of both</b><span>For brothers, sisters and cousins of all ages.</span></span></button>
          </div>
        </div>
        <div>
          <span class="field-label">What to guess</span>
          ${chips('cat', [['all', 'Everything'], ...Object.keys(KIND).map(k => [k, `${KIND_EMOJI[k]} ${KIND[k]}`])], S.cat)}
          <p class="field-note" id="poolNote"></p>
        </div>
        <div><span class="field-label">How many riddles</span>${chips('count', [[10, '10'], [20, '20'], [30, '30'], ['all', 'All']], S.count)}</div>
        <div id="teamsBox" ${S.mode === 'host' ? '' : 'hidden'}>
          <span class="field-label">Teams or players</span>
          <div class="teams" id="teams"></div>
        </div>
        <div><span class="field-label">Timer for each riddle</span>${chips('timer', [[0, 'Off'], [30, '30 seconds'], [60, '60 seconds']], S.timer)}</div>
        ${canSpeak ? `<div><span class="field-label">Read each riddle out loud</span>${chips('speak', [['true', '🔊 Yes'], ['false', 'No, I\'ll read it']], S.speak)}</div>` : ''}
        <div><span class="field-label">Sound</span>${chips('sound', [['true', 'Beep at the end'], ['false', 'Silent']], S.sound)}</div>
        <button class="btn primary block" id="start" style="min-height:56px;font-size:18px">Start game</button>
      </div>`);
    renderTeams(); poolNote();
    app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
      S.mode = b.dataset.mode; saveSettings();
      app.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b));
      document.getElementById('teamsBox').hidden = S.mode !== 'host';
    });
    for (const k of ['level', 'cat', 'count', 'timer', 'sound', 'speak']) app.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => {
      const v = b.dataset[k];
      S[k] = (k === 'sound' || k === 'speak') ? v === 'true' : (k === 'level' || k === 'cat' || v === 'all') ? v : Number(v);
      saveSettings();
      app.querySelectorAll(`[data-${k}]`).forEach(x => x.setAttribute('aria-pressed', x === b));
      poolNote();
    });
    document.getElementById('start').onclick = startGame;
  }
  function poolNote() {
    const n = document.getElementById('poolNote');
    if (n) n.textContent = `${pool().length} riddles to guess.`;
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
    if (!pool().length) { S.cat = 'all'; saveSettings(); }
    const rs = pickRiddles(S.count);
    if (S.sound) beep(660, 1, 0.001);   // unlock sound on this tap (phones only allow it after a touch)
    G = { mode: S.mode, rs, i: 0, clue2: false, optsShown: false, wrong: 0, done: false, results: [], scores: S.teams.map(() => 0), score: 0, streak: 0, best: 0, tries: 0 };
    S.mode === 'solo' ? soloQuestion() : hostQuestion();
  }

  /* ── shared play pieces ── */
  let G = null;
  const cur = () => G.rs[G.i];
  const isEasy = r => r.level === 'easy';
  // Little ones always see the four pictures, so for them only the second clue and wrong taps cost points.
  const worth = () => {
    const r = cur();
    const opts = !isEasy(r) && G.optsShown;
    return Math.max(MIN, BASE / (G.clue2 ? 2 : 1) / (opts ? 2 : 1) / Math.pow(2, G.wrong));
  };
  const kindChip = r => `<span class="cat">${KIND_EMOJI[r.kind]} ${KIND[r.kind]}</span>${S.level === 'mix' ? ` <span class="cat wa-lv">${LEVEL[r.level]}</span>` : ''}`;
  const clueBox = (r, small) => `
    <div class="wa-clue ${small ? 'small' : ''}">
      <span class="wa-ask">What am I?</span>
      <p class="wa-text">“${esc(r.clue)}”</p>
      <p class="wa-text two" id="clue2" ${G.clue2 ? '' : 'hidden'}>“${esc(r.clue2)}”</p>
    </div>`;
  const tilesHTML = (clickable) => `<div class="wa-tiles">${G.opts.map((o, i) => clickable
    ? `<button type="button" class="wa-tile" data-o="${i}"><span class="em" aria-hidden="true">${o.em}</span><span class="nm">${esc(o.t)}</span></button>`
    : `<div class="wa-tile"><span class="em" aria-hidden="true">${o.em}</span><span class="nm">${esc(o.t)}</span></div>`).join('')}</div>`;
  const helpButtons = r => `
        ${canSpeak ? `<button class="btn" id="sayBtn">🔊 Read it out</button>` : ''}
        ${r.clue2 ? `<button class="btn" id="clueBtn" ${G.clue2 ? 'disabled' : ''}>💡 Another clue <small class="cost">halves points</small></button>` : ''}
        ${isEasy(r) ? '' : `<button class="btn" id="optsBtn" ${G.optsShown ? 'disabled' : ''}>🔤 Show options <small class="cost">halves points</small></button>`}`;
  const worthNote = () => `<p class="worth" id="worth">Worth <b>${worth()}</b> points</p>`;
  function paintWorth() { const w = document.getElementById('worth'); if (w) w.innerHTML = `Worth <b>${worth()}</b> points`; }
  function bindHelps(clickableOpts) {
    const say = document.getElementById('sayBtn'); if (say) say.onclick = () => speak(sayText());
    const c = document.getElementById('clueBtn'); if (c) c.onclick = showClue2;
    const o = document.getElementById('optsBtn'); if (o) o.onclick = () => showOptions(clickableOpts);
  }
  function showClue2() {
    const r = cur();
    if (G.clue2 || G.done || !r.clue2) return; G.clue2 = true;
    const c = document.getElementById('clue2'); if (c) c.hidden = false;
    const b = document.getElementById('clueBtn'); if (b) b.disabled = true;
    paintWorth();
    if (S.speak) speak(r.clue2);
  }
  function showOptions(clickable) {
    if (isEasy(cur()) || G.optsShown || G.done) return; G.optsShown = true;
    const box = document.getElementById('optsArea');
    box.innerHTML = `<div class="opts">${G.opts.map((o, i) => clickable
      ? `<button class="opt" data-o="${i}"><span class="k">${'ABCD'[i]}</span>${esc(o.t)}</button>`
      : `<div class="opt" style="cursor:default"><span class="k">${'ABCD'[i]}</span>${esc(o.t)}</div>`).join('')}</div>`;
    if (clickable) box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => soloPick(Number(b.dataset.o)));
    const b = document.getElementById('optsBtn'); if (b) b.disabled = true;
    paintWorth();
  }
  function usedText() {
    const r = cur();
    const u = [G.clue2 && 'the second clue', !isEasy(r) && G.optsShown && 'the options'].filter(Boolean);
    return u.length ? ` ${u.join(' and ')} ${u.length > 1 ? 'were' : 'was'} shown, so it's worth ${worth()}.` : '';
  }
  const answerBox = r => `
    <div class="answer wa-answer"><div class="wa-big" aria-hidden="true">${r.em}</div><div class="title">${esc(r.t)}</div><div class="meta">${KIND[r.kind]}</div></div>`;
  function markTiles(rightOnly) {
    const r = cur();
    app.querySelectorAll('.wa-tile').forEach((b, k) => {
      if (b.disabled !== undefined) b.disabled = true;
      if (G.opts[k].id === r.id) b.classList.add('right');
      else if (!rightOnly && !b.classList.contains('wrong')) b.classList.add('dim');
    });
  }

  /* ── host mode ── */
  const dot = i => `<span class="team-dot" style="display:inline-block;background:${TEAM_COLORS[i]};margin-right:8px"></span>`;
  const scoreStrip = () => `<div class="scores">${S.teams.map((t, i) =>
    `<div class="s"><span>${dot(i)}${esc(t)}</span><b>${G.scores[i]}</b></div>`).join('')}</div>`;
  const qbar = r => `
    <div class="qbar">
      <span>Riddle ${G.i + 1} of ${G.rs.length} · ${kindChip(r)}</span>
      <span class="timer" id="timer" hidden></span>
    </div>
    <div class="timebar" id="timebar" hidden><i></i></div>`;

  function hostQuestion() {
    const r = cur(); G.clue2 = false; G.optsShown = false; G.wrong = 0; G.done = false; G.opts = optionsFor(r); markPlayed(r.id);
    show(`
      ${qbar(r)}
      ${clueBox(r)}
      ${isEasy(r) ? tilesHTML(false) : ''}
      <div id="optsArea"></div>
      ${worthNote()}
      <div class="controls">${helpButtons(r)}
        <button class="btn primary" id="revealBtn">Show the answer</button>
      </div>
      ${scoreStrip()}
      <p class="keys"><kbd>R</kbd> read out · <kbd>C</kbd> another clue${isEasy(r) ? '' : ' · <kbd>O</kbd> options'} · <kbd>Space</kbd> answer · <kbd>F</kbd> full screen</p>`,
      e => {
        const k = e.key.toLowerCase();
        if (k === 'r') { speak(sayText()); return true; }
        if (k === 'c') { showClue2(); return true; }
        if (k === 'o') { showOptions(false); return true; }
        if (e.key === ' ' || e.key === 'Enter') { hostReveal(); return true; }
      });
    bindHelps(false);
    document.getElementById('revealBtn').onclick = hostReveal;
    if (S.speak) speak(sayText());
    timer.start(S.timer, () => hostReveal(true));
  }
  function hostReveal(timeUp) {
    timer.stop(); hush(); G.done = true;
    const r = cur(), pts = worth();
    show(`
      ${qbar(r)}
      ${clueBox(r, true)}
      ${timeUp === true ? `<p class="feedback no">Time's up!</p>` : ''}
      ${answerBox(r)}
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
    if (S.speak) speak(`The answer is: ${r.t}!`);
  }
  function award(t) {
    const r = cur();
    if (t >= 0) G.scores[t] += worth();
    G.results.push({ id: r.id, ok: t >= 0, by: t });
    G.i++;
    if (G.i >= G.rs.length) return endScreen();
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
  const byId = id => riddles.find(x => x.id === id);
  function missedHTML(ids, label) {
    if (!ids.length) return '';
    return `<details class="missed"><summary>${label} (${ids.length})</summary><ul>${ids.map(id => {
      const r = byId(id); return r ? `<li><span class="q"><span class="em">${r.em}</span> ${esc(r.t)}</span><span><small>${esc(r.clue)}</small></span></li>` : '';
    }).join('')}</ul></details>`;
  }
  const teamRows = () => S.teams.map((t, i) => ({ name: t, score: G.scores[i], i }));

  function between() {
    show(`
      <h2 class="screen-title">Scores so far</h2>
      <p class="lead muted">${G.i} of ${G.rs.length} done</p>
      ${boardHTML(teamRows())}
      <div class="controls"><button class="btn primary" id="next">Next ${Math.min(ROUND, G.rs.length - G.i)} riddles</button></div>`,
      e => { if (e.key === ' ' || e.key === 'Enter') { hostQuestion(); return true; } });
    document.getElementById('next').onclick = hostQuestion;
  }
  function endScreen() {
    timer.stop(); hush();
    let head, board, missed;
    if (G.mode === 'solo') {
      const right = G.results.filter(r => r.ok).length;
      const bestKey = 'wa-best-' + S.level, best = store.get(bestKey, 0), isBest = G.score > best;
      if (isBest) store.set(bestKey, G.score);
      head = `<div class="trophy">${right >= G.rs.length * 0.7 ? '🏆' : right >= G.rs.length * 0.4 ? '🌟' : '🎈'}</div>
        <h2 class="screen-title">${G.score} points</h2>
        <p class="lead muted">${right} of ${G.rs.length} right · longest streak ${G.best}${isBest ? ' · a new best on this device!' : best ? ` · your best is ${best}` : ''}</p>`;
      board = '';
      missed = missedHTML(G.results.filter(r => !r.ok).map(r => r.id), 'Ones you missed');
    } else {
      head = `<div class="trophy">🏆</div><h2 class="screen-title">${winnerLine(teamRows())}</h2>`;
      board = boardHTML(teamRows());
      missed = missedHTML(G.results.filter(r => !r.ok).map(r => r.id), 'Riddles nobody got');
    }
    show(`${head}${board}${missed}
      <div class="controls">
        <button class="btn primary" id="again">Play again, new riddles</button>
        <button class="btn" id="setupBtn">Change setup</button>
      </div>`);
    document.getElementById('again').onclick = startGame;
    document.getElementById('setupBtn').onclick = renderSetup;
  }

  /* ── solo mode ── */
  const soloScore = () => `Score <b style="color:var(--text)">${G.score}</b>${G.streak > 1 ? ` · 🔥 ${G.streak}` : ''}`;
  function soloQuestion() {
    const r = cur(); G.clue2 = false; G.optsShown = false; G.wrong = 0; G.done = false; G.tries = 0; G.timeUp = false; G.opts = optionsFor(r); markPlayed(r.id);
    const easy = isEasy(r);
    show(`
      <div class="qbar">
        <span>Riddle ${G.i + 1} of ${G.rs.length} · ${kindChip(r)}</span>
        <span><span class="timer" id="timer" hidden></span> <span id="soloScore">${soloScore()}</span></span>
      </div>
      <div class="timebar" id="timebar" hidden><i></i></div>
      ${clueBox(r, true)}
      ${easy ? tilesHTML(true) : `
      <form class="wa-guess" id="guessForm" autocomplete="off">
        <input type="text" id="guess" placeholder="Type your answer" aria-label="Your answer" autocapitalize="words" spellcheck="false"/>
        <button class="btn primary" type="submit">Check</button>
      </form>`}
      <p class="wa-try" id="tryNote" aria-live="polite"></p>
      <div id="optsArea"></div>
      ${worthNote()}
      <div class="controls" id="soloCtl">${helpButtons(r)}
        ${easy ? '' : `<button class="btn" id="revealBtn">I know it, show the answer</button>`}
      </div>`,
      e => {
        const k = e.key.toLowerCase();
        if ((easy || G.optsShown) && 'abcd'.includes(k) && k.length === 1) { soloPick('abcd'.indexOf(k)); return true; }
        if (k === 'r') { speak(sayText()); return true; }
        if (k === 'c') { showClue2(); return true; }
        if (k === 'o') { showOptions(true); return true; }
      });
    if (easy) {
      app.querySelectorAll('.wa-tile[data-o]').forEach(b => b.onclick = () => soloPick(Number(b.dataset.o)));
    } else {
      const inp = document.getElementById('guess');
      if (window.matchMedia && window.matchMedia('(hover: hover)').matches) inp.focus();
      document.getElementById('guessForm').onsubmit = e => { e.preventDefault(); soloTyped(inp.value); };
      document.getElementById('revealBtn').onclick = soloSelfCheck;
    }
    bindHelps(true);
    if (S.speak) speak(sayText());
    timer.start(S.timer, () => { G.timeUp = true; soloFinish(false); });
  }
  function soloTyped(guess) {
    if (G.done || !guess.trim()) return;
    const r = cur(), note = document.getElementById('tryNote');
    if (guessOK(guess, r)) return soloFinish(true);
    G.tries++;
    note.textContent = `Not "${guess.trim()}". Try again${G.tries >= 2 && !G.clue2 && r.clue2 ? ', or get another clue' : ''}.`;
    note.classList.remove('shake'); void note.offsetWidth; note.classList.add('shake');
    document.getElementById('guess').select();
  }
  // Worked it out in their head: show the answer and let them say whether they had it.
  function soloSelfCheck() {
    if (G.done) return;
    timer.stop(); hush();
    const r = cur();
    document.getElementById('optsArea').innerHTML = '';
    const form = document.getElementById('guessForm'); if (form) form.hidden = true;
    document.getElementById('tryNote').textContent = '';
    document.getElementById('soloCtl').innerHTML = `
      <div style="width:100%;display:flex;flex-direction:column;gap:12px;align-items:center">
        ${answerBox(r)}
        <p class="muted">Did you get it?</p>
        <div class="controls"><button class="btn primary" id="gotIt">Yes, I got it</button><button class="btn" id="missed">No</button></div>
      </div>`;
    document.getElementById('gotIt').onclick = () => soloFinish(true);
    document.getElementById('missed').onclick = () => soloFinish(false);
    keyHandler = e => { const k = e.key.toLowerCase(); if (k === 'y') { soloFinish(true); return true; } if (k === 'n') { soloFinish(false); return true; } };
  }
  function soloPick(i) {
    if (G.done || !G.opts[i]) return;
    const r = cur(), ok = G.opts[i].id === r.id;
    if (isEasy(r)) {
      // Little ones keep trying: a wrong picture greys out and halves the points (never below 5).
      const tile = app.querySelector(`.wa-tile[data-o="${i}"]`);
      if (ok) return soloFinish(true);
      if (!tile || tile.disabled) return;
      tile.disabled = true; tile.classList.add('wrong');
      G.wrong++; paintWorth();
      const note = document.getElementById('tryNote');
      note.textContent = ['Not that one. Try again!', 'Oops! Have another go.', 'Nearly! One more try.'][Math.min(G.wrong - 1, 2)];
      note.classList.remove('shake'); void note.offsetWidth; note.classList.add('shake');
      beep(300, 120, 0.04);
      return;
    }
    app.querySelectorAll('.opt[data-o]').forEach((b, k) => {
      b.disabled = true;
      if (G.opts[k].id === r.id) b.classList.add('right');
      else if (k === i) b.classList.add('wrong');
      else b.classList.add('dim');
    });
    soloFinish(ok);
  }
  function soloFinish(ok) {
    if (G.done) return;
    timer.stop(); hush();
    const r = cur(), pts = ok ? worth() : 0;
    G.done = true;
    G.score += pts;
    G.streak = ok && G.wrong === 0 ? G.streak + 1 : 0; G.best = Math.max(G.best, G.streak);   // a streak needs a first-try answer
    G.results.push({ id: r.id, ok });
    if (ok) beep(1320, 120, 0.05);
    const sc = document.getElementById('soloScore'); if (sc) sc.innerHTML = soloScore();
    const w = document.getElementById('worth'); if (w) w.remove();
    const form = document.getElementById('guessForm'); if (form) form.hidden = true;
    const note = document.getElementById('tryNote'); if (note) note.textContent = '';
    if (isEasy(r)) markTiles(false);
    app.querySelectorAll('.opt[data-o]').forEach((b, k) => { b.disabled = true; if (G.opts[k].id === r.id) b.classList.add('right'); });
    const last = G.i + 1 >= G.rs.length;
    const cheers = ['Well done!', 'Super!', 'You got it!', 'Brilliant!', 'Yay!'];
    document.getElementById('soloCtl').innerHTML = `
      <div style="width:100%;display:flex;flex-direction:column;gap:12px;align-items:center">
        <p class="feedback ${ok ? 'ok' : 'no'}">${ok ? `${cheers[G.i % cheers.length]} +${pts}${G.streak > 2 ? ` · 🔥 ${G.streak} in a row` : ''}` : G.timeUp ? "Time's up!" : 'Not this time'}</p>
        ${answerBox(r)}
        <button class="btn primary" id="nextBtn" style="min-width:200px">${last ? 'See your score' : 'Next riddle'}</button>
      </div>`;
    const next = () => { G.i++; last ? endScreen() : soloQuestion(); };
    document.getElementById('nextBtn').onclick = next;
    document.getElementById('nextBtn').focus();
    keyHandler = e => { if (e.key === ' ' || e.key === 'Enter') { next(); return true; } };
    if (S.speak && ok) speak(cheers[G.i % cheers.length]);
  }

  /* ── page chrome ── */
  document.getElementById('themeToggle').addEventListener('click', () => {
    const light = document.documentElement.classList.toggle('light');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
  });
  document.getElementById('fsBtn').addEventListener('click', toggleFullscreen);

  window.WA = { riddles, pool, guessOK, optionsFor, deckOrder, S, get G() { return G; }, timer, BASE };
  renderSetup();
}
