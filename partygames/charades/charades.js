/* Dumb Charades — one phone passed from actor to actor.
   Screens: setup → hand over → peek (press and hold) → act (timer) → result → … → winner. */
{
  const T = window.CHARADES_TITLES || { ADULT_FILMS: [], HOLLYWOOD_FILMS: [], KIDS: [] };
  const app = document.getElementById('app');
  const TEAM_COLORS = ['#e45a5a', '#3d8fe0', '#e9a630', '#3fb77a'];
  const DEFAULT_TEAMS = ['Masala', 'Tadka', 'Chutney', 'Achaar'];
  const BASE = 20;                // points when guessed in the first half of the turn, half after
  const KIND = {
    film: 'Bollywood film', hfilm: 'Hollywood film',
    animal: 'Animal', bird: 'Bird', action: 'Action', job: 'Job', sport: 'Sport or game', kidfilm: 'Film or cartoon'
  };
  const KIND_EMOJI = { film: '🎬', hfilm: '🎥', animal: '🐘', bird: '🦚', action: '🙌', job: '👩‍🚒', sport: '🏏', kidfilm: '🍿' };

  /* ── helpers ── */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const key = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  const words = t => t.replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean).length;

  /* ── title piles ── */
  // Adults: Bollywood and Hollywood films only, no songs. The emoji quiz's film answers join as medium Bollywood titles.
  const adult = [];
  const seen = new Set();
  const addAdult = (t, kind, level) => {
    const id = kind + ':' + key(t);
    if (seen.has(id)) return; seen.add(id);
    adult.push({ id, t, kind, level });
  };
  T.ADULT_FILMS.forEach(([t, l]) => addAdult(t, 'film', l));
  (T.HOLLYWOOD_FILMS || []).forEach(([t, l]) => addAdult(t, 'hfilm', l));
  (window.EMOJI_QUIZ || []).filter(q => q.cat === 'movie').forEach(q => addAdult(q.answer, 'film', 2));
  const kids = [];
  const seenK = new Set();
  T.KIDS.forEach(([t, k]) => {
    const kind = k === 'film' ? 'kidfilm' : k, id = 'kid:' + key(t);
    if (seenK.has(id)) return; seenK.add(id);
    kids.push({ id, t, kind });
  });

  function pool(which) {
    if (which === 'kids') return kids;
    return adult.filter(x =>
      (S.cat === 'both' || x.kind === S.cat) &&
      (S.level === 'all' || (S.level === 'easy' ? x.level === 1 : x.level >= 2)));
  }
  // Next title from a pile, dealt like a shuffled deck: nothing comes back until the whole pile
  // has been shown on this phone. When it runs out a new round starts, with the newer half of the
  // last round still marked as shown so those titles come at the end of the new round.
  function nextTitle(which) {
    const p = pool(which);
    if (!p.length) return null;
    const used = new Set(G.used);
    let played = store.get('dc-played', []);
    let seen = new Set(played);
    let fresh = p.filter(x => !seen.has(x.id) && !used.has(x.id));
    if (!fresh.length) {
      const inPool = new Set(p.map(x => x.id)), pos = new Map(played.map((id, i) => [id, i]));
      const old = p.filter(x => seen.has(x.id)).sort((a, b) => pos.get(a.id) - pos.get(b.id));
      const newer = old.slice(Math.ceil(old.length / 2)).map(x => x.id);
      played = played.filter(id => !inPool.has(id)).concat(newer);
      store.set('dc-played', played);
      seen = new Set(played);
      fresh = p.filter(x => !seen.has(x.id) && !used.has(x.id));
      if (!fresh.length) fresh = p.filter(x => !used.has(x.id));
      if (!fresh.length) fresh = p;
    }
    const pick = shuffle(fresh)[0];
    G.used.push(pick.id);
    const pl = store.get('dc-played', []);
    if (!pl.includes(pick.id)) { pl.push(pick.id); store.set('dc-played', pl); }
    return pick;
  }

  /* ── sound, buzz and screen awake ── */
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
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  let wake = null;
  async function keepAwake(on) {
    try {
      if (on && !wake && 'wakeLock' in navigator) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
      if (!on && wake) { await wake.release(); wake = null; }
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && G && !G.over) keepAwake(true); });

  /* ── timer ── */
  const timer = {
    id: null, end: 0, total: 0, lastBeep: -1, onEnd: null,
    start(sec, onEnd) {
      this.stop(); this.total = sec; this.end = Date.now() + sec * 1000; this.onEnd = onEnd; this.lastBeep = -1;
      this.id = setInterval(() => this.tick(), 200); this.paint();
    },
    left() { return Math.max(0, Math.ceil((this.end - Date.now()) / 1000)); },
    used() { return this.total - (this.end - Date.now()) / 1000; },
    tick() {
      this.paint();
      const l = this.left();
      if (l <= 5 && l > 0 && l !== this.lastBeep) { this.lastBeep = l; beep(880, 90); }
      if (Date.now() >= this.end) { const f = this.onEnd; this.stop(); beep(220, 700, 0.09); buzz([300, 100, 300]); f && f(); }
    },
    stop() { clearInterval(this.id); this.id = null; },
    paint() {
      const t = document.getElementById('clock'), b = document.getElementById('timebar'), w = document.getElementById('worthNow');
      if (!t) return;
      const left = this.left(), low = left <= 10;
      t.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      t.classList.toggle('low', low);
      if (b) { b.classList.toggle('low', low); b.firstElementChild.style.width = Math.max(0, (this.end - Date.now()) / (this.total * 1000) * 100) + '%'; }
      if (w) w.textContent = worthNow();
    }
  };
  const worthNow = () => (timer.used() <= timer.total / 2 ? BASE : BASE / 2);

  /* ── screens ── */
  let keyHandler = null;
  document.addEventListener('keydown', e => {
    if (e.target && e.target.matches && e.target.matches('input, textarea')) return;
    if (e.repeat) return;
    if (keyHandler && keyHandler(e)) e.preventDefault();
  });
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
  const saved = store.get('dc-setup', {});
  const S = {
    who: ['adults', 'kids', 'family'].includes(saved.who) ? saved.who : 'family',
    cat: ['both', 'film', 'hfilm'].includes(saved.cat) ? saved.cat : 'film',
    level: ['easy', 'all', 'tough'].includes(saved.level) ? saved.level : 'all',
    secs: [60, 90, 120].includes(saved.secs) ? saved.secs : 60,
    rounds: [3, 5, 8].includes(saved.rounds) ? saved.rounds : 3,
    sound: saved.sound !== false,
    teams: Array.isArray(saved.teams) && saved.teams.length >= 2 ? saved.teams.slice(0, 4) : DEFAULT_TEAMS.slice(0, 2)
  };
  const saveSettings = () => store.set('dc-setup', S);

  function renderSetup() {
    timer.stop(); keepAwake(false); G = null;
    show(`
      <div class="setup">
        <div>
          <h1>Dumb Charades</h1>
          <p class="lead muted" style="margin-top:10px">Act it out, no talking. One phone goes to each team's actor, who peeks at a title and acts while the team shouts guesses.</p>
        </div>
        <div>
          <span class="field-label">Who's playing?</span>
          <div class="modes">
            <button type="button" class="mode" data-who="family" aria-pressed="${S.who === 'family'}"><span class="ic">🎉</span><span class="txt"><b>Family</b><span>Each turn, pick a kids' title or a film.</span></span></button>
            <button type="button" class="mode" data-who="adults" aria-pressed="${S.who === 'adults'}"><span class="ic">🎬</span><span class="txt"><b>Adults</b><span>Film names: Bollywood, Hollywood or both.</span></span></button>
            <button type="button" class="mode" data-who="kids" aria-pressed="${S.who === 'kids'}"><span class="ic">🧒</span><span class="txt"><b>Kids</b><span>Animals, birds, actions, jobs, sports and cartoons.</span></span></button>
          </div>
        </div>
        <div id="adultBox" ${S.who === 'kids' ? 'hidden' : ''}>
          <span class="field-label">Films</span>
          ${chips('cat', [['film', 'Bollywood'], ['hfilm', 'Hollywood'], ['both', 'Both']], S.cat)}
          <div style="height:10px"></div>
          ${chips('level', [['easy', 'Easy'], ['all', 'Mixed'], ['tough', 'Tough and classics']], S.level)}
          <p class="field-note" id="poolNote"></p>
        </div>
        <div>
          <span class="field-label">Teams</span>
          <div class="teams" id="teams"></div>
        </div>
        <div><span class="field-label">Time for each turn</span>${chips('secs', [[60, '60 seconds'], [90, '90 seconds'], [120, '2 minutes']], S.secs)}</div>
        <div><span class="field-label">Turns for each team</span>${chips('rounds', [[3, '3'], [5, '5'], [8, '8']], S.rounds)}</div>
        <div><span class="field-label">Sound</span>${chips('sound', [['true', 'Beep at the end'], ['false', 'Silent']], S.sound)}</div>
        <button class="btn primary block" id="start" style="min-height:56px;font-size:18px">Start game</button>
        <button class="link-btn" id="howBtn" style="text-align:center">How to act: the usual signs</button>
      </div>`);
    renderTeams(); poolNote();
    app.querySelectorAll('[data-who]').forEach(b => b.onclick = () => {
      S.who = b.dataset.who; saveSettings();
      app.querySelectorAll('[data-who]').forEach(x => x.setAttribute('aria-pressed', x === b));
      document.getElementById('adultBox').hidden = S.who === 'kids';
    });
    for (const k of ['cat', 'level', 'secs', 'rounds', 'sound']) app.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => {
      const v = b.dataset[k]; S[k] = k === 'secs' || k === 'rounds' ? Number(v) : k === 'sound' ? v === 'true' : v; saveSettings();
      app.querySelectorAll(`[data-${k}]`).forEach(x => x.setAttribute('aria-pressed', x === b));
      poolNote();
    });
    document.getElementById('start').onclick = startGame;
    document.getElementById('howBtn').onclick = () => howTo(renderSetup);
  }
  function poolNote() {
    const n = document.getElementById('poolNote');
    if (n) n.textContent = `${pool('adults').length} films to act out.`;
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

  function howTo(back) {
    show(`
      <div class="setup">
        <h2 class="screen-title">How to act</h2>
        <p class="lead muted">No talking, no mouthing the words and no spelling out letters. Everything else is fair.</p>
        <ul class="signs">
          <li><span class="em">🎥</span><span><b>It's a film</b>Crank an old film camera beside your head.</span></li>
          <li><span class="em">🖐️</span><span><b>Number of words</b>Hold up that many fingers.</span></li>
          <li><span class="em">☝️</span><span><b>Which word you're acting</b>Hold up fingers again: one for the first word, two for the second.</span></li>
          <li><span class="em">💪</span><span><b>Number of syllables</b>Lay that many fingers on your forearm.</span></li>
          <li><span class="em">🤏</span><span><b>A small word</b>(ka, ki, ke, a, the) Pinch your thumb and finger close together.</span></li>
          <li><span class="em">👂</span><span><b>Sounds like</b>Tug your ear, then act a word that rhymes.</span></li>
          <li><span class="em">🙆</span><span><b>The whole title</b>Sweep both arms in a big circle.</span></li>
          <li><span class="em">👍</span><span><b>Yes, keep going</b>Point at the person who's close and nod hard.</span></li>
        </ul>
        <p class="lead muted">Kids' titles are simpler: the actor says what kind of thing it is (an animal, a job), then just acts it.</p>
        <button class="btn primary block" id="backBtn">Back</button>
      </div>`, e => { if (e.key === 'Enter' || e.key === 'Escape') { back(); return true; } });
    document.getElementById('backBtn').onclick = back;
  }

  /* ── game ── */
  let G = null;
  const team = () => G.turnNo % S.teams.length;
  const roundNo = () => Math.floor(G.turnNo / S.teams.length) + 1;
  const dot = i => `<span class="team-dot" style="display:inline-block;background:${TEAM_COLORS[i]}"></span>`;
  const scoreStrip = () => `<div class="scores">${S.teams.map((t, i) =>
    `<div class="s ${G && i === team() && !G.over ? 'now' : ''}"><span>${dot(i)} ${esc(t)}</span><b>${G.scores[i]}</b></div>`).join('')}</div>`;

  function startGame() {
    S.teams = S.teams.map((t, i) => t.trim() || `Team ${i + 1}`); saveSettings();
    if (S.who !== 'kids' && !pool('adults').length) { S.level = 'all'; S.cat = 'both'; saveSettings(); }
    G = { turnNo: 0, total: S.rounds * S.teams.length, scores: S.teams.map(() => 0), used: [], log: [], over: false };
    keepAwake(true);
    // Unlock sound on this tap (phones only allow it after a touch).
    if (S.sound) beep(660, 1, 0.001);
    handOver();
  }

  // 1. Pass the phone to the actor.
  function handOver() {
    timer.stop();
    const i = team();
    G.turn = { team: i, title: null, which: S.who === 'kids' ? 'kids' : 'adults', passUsed: false, peeked: false, passed: [] };
    const family = S.who === 'family';
    show(`
      <div class="turnbar"><span>Turn ${roundNo()} of ${S.rounds}</span><button class="link-btn" id="quitBtn">End game</button></div>
      <div class="handover" style="--team:${TEAM_COLORS[i]}">
        <div class="em">📱</div>
        <h2>${esc(S.teams[i])}'s turn</h2>
        <p class="muted">Hand the phone to your actor. Everyone else, look away from the screen.</p>
      </div>
      <div class="controls">
        ${family ? `<button class="btn primary" data-pile="kids">🧒 Kids' title</button><button class="btn primary" data-pile="adults">🎬 Film title</button>`
                 : `<button class="btn primary" id="actorBtn">I'm the actor</button>`}
      </div>
      ${scoreStrip()}
      <p class="keys">${family ? '<kbd>K</kbd> kids\' title · <kbd>F</kbd> film title' : '<kbd>Enter</kbd> I\'m the actor'}</p>`,
      e => {
        if (family && (e.key === 'k' || e.key === 'K')) { G.turn.which = 'kids'; pickAndPeek(); return true; }
        if (family && (e.key === 'f' || e.key === 'F')) { G.turn.which = 'adults'; pickAndPeek(); return true; }
        if (!family && (e.key === 'Enter' || e.key === ' ')) { pickAndPeek(); return true; }
      });
    if (family) app.querySelectorAll('[data-pile]').forEach(b => b.onclick = () => { G.turn.which = b.dataset.pile; pickAndPeek(); });
    else document.getElementById('actorBtn').onclick = pickAndPeek;
    document.getElementById('quitBtn').onclick = () => { if (confirm('End the game now and show the scores?')) endScreen(); };
  }
  function pickAndPeek() {
    G.turn.title = nextTitle(G.turn.which);
    peekScreen();
  }

  // The title card, shown only while the actor holds the button down.
  const titleCard = x => `
    <div class="tcard">
      <span class="kind">${KIND_EMOJI[x.kind] || ''} ${KIND[x.kind]}</span>
      <span class="ttl">${esc(x.t)}</span>
      <span class="meta">${words(x.t)} word${words(x.t) > 1 ? 's' : ''}</span>
    </div>`;
  function holdArea(label, small) {
    return `<button type="button" class="hold ${small ? 'small' : ''}" id="hold" aria-label="${esc(label)}">
      <span class="cover"><span class="em">👆</span><b>${esc(label)}</b><span class="muted">Let go to hide it</span></span>
      <span class="reveal" id="reveal" hidden></span>
    </button>`;
  }
  function wireHold(onFirst) {
    const h = document.getElementById('hold'), r = document.getElementById('reveal');
    if (!h) return;
    const on = e => { if (e) e.preventDefault(); r.innerHTML = titleCard(G.turn.title); r.hidden = false; h.classList.add('open'); if (!G.turn.peeked) { G.turn.peeked = true; onFirst && onFirst(); } };
    const off = () => { r.hidden = true; r.innerHTML = ''; h.classList.remove('open'); };
    h.addEventListener('pointerdown', e => { try { h.setPointerCapture(e.pointerId); } catch (x) {} on(e); });
    h.addEventListener('pointerup', off);
    h.addEventListener('pointercancel', off);
    h.addEventListener('lostpointercapture', off);
    h.addEventListener('contextmenu', e => e.preventDefault());
    h.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { on(e); e.stopPropagation(); } });
    h.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') off(); });
    h.addEventListener('blur', off);
  }

  // 2. The actor peeks at the title, then starts the clock.
  function peekScreen() {
    const t = G.turn;
    show(`
      <div class="turnbar"><span>${dot(t.team)} ${esc(S.teams[t.team])} · actor only</span><span class="muted">${S.secs} seconds</span></div>
      ${holdArea('Press and hold to see your title')}
      <div class="controls">
        <button class="btn" id="passBtn" ${t.passUsed ? 'disabled' : ''}>🔄 Pass, new title <small class="cost">${t.passUsed ? 'used' : '1 free'}</small></button>
        <button class="btn primary" id="goBtn" ${t.peeked ? '' : 'disabled'}>Start the clock</button>
      </div>
      <p class="worth">Guess in the first half of the time for <b>${BASE}</b> points, after that <b>${BASE / 2}</b>.</p>
      <p class="keys">Hold <kbd>Space</kbd> on the button to see it · <kbd>S</kbd> start</p>`,
      e => {
        if ((e.key === 's' || e.key === 'S') && t.peeked) { startActing(); return true; }
      });
    wireHold(() => { const g = document.getElementById('goBtn'); if (g) g.disabled = false; });
    document.getElementById('goBtn').onclick = startActing;
    document.getElementById('passBtn').onclick = () => { pass(); peekScreen(); };
  }
  function pass() {
    const t = G.turn;
    if (t.passUsed) return;
    t.passUsed = true; t.passed.push(t.title); t.peeked = false;
    t.title = nextTitle(t.which);
  }

  // 3. The clock runs while the actor acts and the team guesses.
  function startActing() {
    const t = G.turn;
    t.started = true;
    show(`
      <div class="turnbar"><span>${dot(t.team)} ${esc(S.teams[t.team])} is guessing</span><span class="muted">Worth <b id="worthNow">${BASE}</b></span></div>
      <div class="clockbox"><span class="clock" id="clock"></span><div class="timebar" id="timebar"><i></i></div></div>
      ${holdArea('Hold to see the title again', true)}
      <div class="controls act">
        <button class="btn" id="passBtn" ${t.passUsed ? 'disabled' : ''}>🔄 Pass <small class="cost">${t.passUsed ? 'used' : '1 free'}</small></button>
        <button class="btn primary got" id="gotBtn">✅ Got it!</button>
      </div>
      <p class="keys"><kbd>G</kbd> got it · <kbd>P</kbd> pass</p>`,
      e => {
        if (e.key === 'g' || e.key === 'G') { gotIt(); return true; }
        if ((e.key === 'p' || e.key === 'P') && !t.passUsed) { actPass(); return true; }
      });
    wireHold();
    document.getElementById('gotBtn').onclick = gotIt;
    document.getElementById('passBtn').onclick = actPass;
    timer.start(S.secs, timeUp);
  }
  function actPass() {
    pass(); G.turn.peeked = true;
    const b = document.getElementById('passBtn');
    if (b) { b.disabled = true; b.innerHTML = `🔄 Pass <small class="cost">used</small>`; }
    const note = document.createElement('p');
    note.className = 'worth'; note.textContent = 'New title. Hold the button to see it.';
    document.querySelector('.controls.act').after(note);
    setTimeout(() => note.remove(), 3000);
  }
  function gotIt() {
    const secs = Math.max(1, Math.round(timer.used()));
    const pts = worthNow();
    timer.stop(); buzz(120); beep(1320, 120, 0.05);
    finishTurn(true, pts, secs);
  }
  function timeUp() { finishTurn(false, 0, S.secs); }

  // 4. Show everyone the title and the points.
  function finishTurn(ok, pts, secs) {
    const t = G.turn;
    G.scores[t.team] += pts;
    const entry = { team: t.team, title: t.title, ok, pts, secs, passed: t.passed.slice() };
    G.log.push(entry);
    G.turnNo++;
    resultScreen(entry);
  }
  function resultScreen(entry) {
    const last = G.turnNo >= G.total;
    show(`
      <div class="result ${entry.ok ? 'ok' : 'no'}">
        <div class="em">${entry.ok ? '🎉' : '⏰'}</div>
        <p class="feedback ${entry.ok ? 'ok' : 'no'}">${entry.ok ? `Got it in ${entry.secs} second${entry.secs === 1 ? "" : "s"}! +${entry.pts}` : `Time's up`}</p>
        ${titleCard(entry.title)}
        ${entry.passed.length ? `<p class="small">Passed: ${entry.passed.map(p => esc(p.t)).join(', ')}</p>` : ''}
      </div>
      <div class="controls">
        ${entry.ok ? `<button class="btn ghost" id="fixBtn">Take the points back</button>` : `<button class="btn ghost" id="fixBtn">They got it just in time (+${BASE / 2})</button>`}
        <button class="btn primary" id="nextBtn">${last ? 'See who won' : `Next: ${esc(S.teams[team()])}`}</button>
      </div>
      ${scoreStrip()}
      <p class="keys"><kbd>Enter</kbd> next</p>`,
      e => { if (e.key === 'Enter' || e.key === ' ') { next(); return true; } });
    const next = () => (last ? endScreen() : handOver());
    document.getElementById('nextBtn').onclick = next;
    document.getElementById('fixBtn').onclick = () => {
      if (entry.ok) { G.scores[entry.team] -= entry.pts; entry.ok = false; entry.pts = 0; }
      else { entry.ok = true; entry.pts = BASE / 2; G.scores[entry.team] += entry.pts; }
      resultScreen(entry);
    };
  }

  /* ── scores ── */
  function boardHTML(rows) {
    const max = Math.max(1, ...rows.map(r => r.score));
    const sorted = rows.slice().sort((a, b) => b.score - a.score);
    return `<div class="board">${sorted.map((r, i) => `
      <div class="row ${i === 0 && r.score > 0 ? 'top' : ''}">
        <span class="rank">${i + 1}</span>
        <span class="name"><span>${dot(r.i)} ${esc(r.name)}</span><i class="bar" style="width:${r.score / max * 100}%"></i></span>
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
  function endScreen() {
    timer.stop(); keepAwake(false); G.over = true;
    const rows = S.teams.map((t, i) => ({ name: t, score: G.scores[i], i }));
    show(`
      <div class="trophy">🏆</div>
      <h2 class="screen-title">${winnerLine(rows)}</h2>
      ${boardHTML(rows)}
      ${G.log.length ? `<details class="missed"><summary>Every title this game (${G.log.length})</summary><ul>${G.log.map(e => `
        <li><span>${dot(e.team)} ${esc(S.teams[e.team])}</span><span><b>${esc(e.title.t)}</b><small>${e.ok ? `got it in ${e.secs}s, +${e.pts}` : 'not guessed'}</small></span></li>`).join('')}</ul></details>` : ''}
      <div class="controls">
        <button class="btn primary" id="again">Play again, new titles</button>
        <button class="btn" id="setupBtn">Change setup</button>
      </div>`);
    document.getElementById('again').onclick = startGame;
    document.getElementById('setupBtn').onclick = renderSetup;
  }

  /* ── header buttons ── */
  function toggleFullscreen() {
    try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) {}
  }
  document.getElementById('themeToggle').addEventListener('click', () => {
    const light = document.documentElement.classList.toggle('light');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
  });
  document.getElementById('fsBtn').addEventListener('click', toggleFullscreen);

  window.DC = { pool, adult, kids, S, get G() { return G; }, timer, BASE };
  renderSetup();
}
