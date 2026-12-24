(() => {
  "use strict";
  const data = window.KOREAN_DATA;
  const main = document.getElementById("main");
  const breadcrumb = document.getElementById("breadcrumb-current");
  const navNames = {
    home: "Dashboard", letters: "40 Hangul Letters", syllables: "Build Syllables",
    batchim: "Final Consonants", phrases: "Essential Phrases",
    vocabulary: "Useful Vocabulary", grammar: "Simple Grammar",
    practice: "Flashcards & Quiz", plan: "12-Week Roadmap"
  };
  const courseSections = Object.keys(navNames).filter(k => k !== "home");
  const categories = [
    ["basicVowels", "10 Basic vowels"], ["compoundVowels", "11 Compound vowels"],
    ["basicConsonants", "14 Basic consonants"], ["doubleConsonants", "5 Double consonants"]
  ];
  const topicLabels = {
    greetings: "Greetings", daily: "Daily life", transport: "Transport",
    food: "Food & shopping", emergency: "Emergencies", people: "People",
    places: "Places", numbers: "Numbers"
  };
  const safe = s => String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
  const stored = (() => {
    try { return JSON.parse(localStorage.getItem("korean-sathi-v1") || "{}"); }
    catch { return {}; }
  })();
  const state = {
    complete: new Set(Array.isArray(stored.complete) ? stored.complete.filter(s => courseSections.includes(s)) : []),
    weeks: new Set(Array.isArray(stored.weeks) ? stored.weeks.filter(n => Number.isInteger(n) && n >= 1 && n <= 12) : []),
    dark: !!stored.dark,
    speed: [0.75, 0.9, 1].includes(Number(stored.speed)) ? Number(stored.speed) : 0.9,
    lettersTab: "basicVowels", phrasesTopic: "all", vocabTopic: "all",
    practiceTab: "flash", flashDeck: "letters", flashIndex: 0, flashRevealed: false,
    quiz: [], quizIndex: 0, quizScore: 0, quizChosen: null, quizFinished: false
  };
  let toastTimer = null;
  function persist() {
    try {
      localStorage.setItem("korean-sathi-v1", JSON.stringify({
        complete: [...state.complete], weeks: [...state.weeks], dark: state.dark, speed: state.speed
      }));
    } catch { /* Private browsing may disable storage. */ }
  }
  function toast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("visible"), 3300);
  }
  function speak(korean) {
    if (!("speechSynthesis" in window)) {
      toast("Audio not supported in this browser. Try Chrome or Edge with a Korean voice.");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(korean);
    utterance.lang = "ko-KR";
    utterance.rate = state.speed;
    utterance.pitch = 1;
    const voices = speechSynthesis.getVoices();
    const koreanVoice = voices.find(v => v.lang.toLowerCase() === "ko-kr") ||
      voices.find(v => v.lang.toLowerCase().startsWith("ko"));
    if (koreanVoice) utterance.voice = koreanVoice;
    utterance.onerror = () => toast("Korean audio is unavailable. Install a Korean system voice or try another browser.");
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
    if (voices.length && !koreanVoice) toast("No Korean voice detected; pronunciation may sound incorrect.");
  }
  function audioButton(k, label) {
    return '<button class="sound-button" data-audio="' + safe(k) +
      '" aria-label="Listen to ' + safe(label || k) + '" title="Hear in Korean">🔊</button>';
  }
  function go(section) {
    if (!navNames[section]) section = "home";
    if (location.hash !== "#" + section) location.hash = section;
    else render(section);
  }
  function closeMobile() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("mobile-overlay").hidden = true;
    document.getElementById("menu-toggle").setAttribute("aria-expanded", "false");
  }
  function updateProgress() {
    const pct = Math.round(state.complete.size / courseSections.length * 100);
    document.getElementById("progress-number").textContent = pct + "%";
    document.getElementById("progress-fill").style.width = pct + "%";
    document.getElementById("progress-subtitle").textContent =
      state.complete.size + " of " + courseSections.length + " lesson sections marked complete.";
  }
  function heading(eyebrow, title, lead) {
    return '<div class="eyebrow">' + safe(eyebrow) + '</div>' +
      '<h1 class="page-heading">' + safe(title) + '</h1>' +
      '<p class="lead">' + safe(lead) + '</p>';
  }
  function completion(section) {
    if (section === "home") return "";
    const checked = state.complete.has(section);
    return '<label class="completion-row"><input type="checkbox" data-complete="' + section + '"' +
      (checked ? " checked" : "") + ' /> <span><strong>Mark this lesson section complete</strong>' +
      '<span class="muted"> — I studied and practiced this topic.</span></span></label>';
  }
  function homePage() {
    const next = courseSections.find(s => !state.complete.has(s)) || "practice";
    return '<section class="hero">' +
      '<div class="hero-content"><span class="hero-badge">✦ YOUR KOREAN LEARNING JOURNEY STARTS HERE</span>' +
      '<h1>From <em>अन्न्योङ</em> to<br/> <span class="korean" lang="ko">안녕하세요!</span></h1>' +
      '<p>Learn Korean one simple step at a time. Every lesson has Korean text, English and Nepali meaning, pronunciation guides, and a listen button.</p>' +
      '<button class="btn btn-light" data-go="' + next + '">Continue learning →</button></div>' +
      '<div class="hero-illustration" aria-hidden="true"><span class="korean">가</span><small>Learn with confidence ✨</small></div></section>' +
      '<div class="stat-row"><div class="stat-card"><div class="stat-icon">가</div><div><strong>40</strong><small>Hangul letters</small></div></div>' +
      '<div class="stat-card"><div class="stat-icon">♬</div><div><strong>31</strong><small>Survival phrases</small></div></div>' +
      '<div class="stat-card"><div class="stat-icon">◷</div><div><strong>12</strong><small>Weeks of guidance</small></div></div></div>' +
      '<div class="section-head"><div><h2>Your step-by-step learning path</h2><p>Start with sounds, then make sentences, then use Korean in real life.</p></div></div>' +
      '<div class="path-grid">' +
      pathCard("01", "Master Hangul", "All 40 letters, syllable blocks, batchim and pronunciation.", "letters", "Start with letters") +
      pathCard("02", "Speak every day", "Greetings, transport, food, shopping and useful grammar.", "phrases", "Explore phrases") +
      pathCard("03", "Practice & progress", "Flashcards, quick quizzes and a realistic 12-week routine.", "practice", "Start practicing") +
      '</div><div class="tip-card"><strong>💡 Today’s 20-minute routine</strong>' +
      '<p>5 minutes: review letters · 5 minutes: listen and repeat · 5 minutes: write 5 words · 5 minutes: test yourself. Learn Korean aloud, not just by reading.</p></div>' +
      '<div class="notice"><strong>Pronunciation note:</strong> English and Nepali spellings are learning aids, not exact Korean sounds. Use the 🔊 button and imitate the Korean audio. Some sounds do not exist exactly in English or Nepali.</div>';
  }
  function pathCard(num, title, detail, section, action) {
    return '<article class="path-card"><div class="path-number">' + num + '</div><h3>' +
      safe(title) + '</h3><p>' + safe(detail) + '</p><button class="inline-link" data-go="' +
      section + '">' + safe(action) + ' →</button></article>';
  }
  function letterCard(x) {
    return '<article class="letter-card"><div class="letter-head"><span class="letter-glyph korean" lang="ko">' +
      safe(x.k) + '</span>' + audioButton(x.example.split(" / ")[0], x.k) + '</div>' +
      '<div class="roman">Romanization: ' + safe(x.roman) + '</div>' +
      '<div class="pron-row"><span>English sound guide</span><strong>' + safe(x.enSound) + '</strong></div>' +
      '<div class="pron-row"><span>Nepali pronunciation · नेपाली उच्चारण</span><strong class="nepali">' +
      safe(x.npSound) + '</strong></div>' +
      '<p class="letter-example">Try reading: <b class="korean" lang="ko">' + safe(x.example) +
      '</b> · ' + safe(x.exampleRoman) + '</p></article>';
  }
  function lettersPage() {
    return heading("FOUNDATION · LESSON 01", "Learn all 40 Hangul letters",
      "Learn 10 basic vowels, 11 compound vowels, 14 basic consonants and 5 tense consonants. Listen to a sample syllable for every letter.") +
      '<div class="notice"><strong>Remember:</strong> 21 vowels + 19 consonants = 40 modern Hangul jamo. The English/Nepali sounds are approximate; listen often.</div>' +
      '<div class="tabs" id="letter-tabs">' + categories.map(c =>
        '<button class="tab ' + (state.lettersTab === c[0] ? "active" : "") +
        '" data-letter-tab="' + c[0] + '">' + c[1] + '</button>').join("") + '</div>' +
      '<div class="toolbar"><span class="count-pill" id="letter-count"></span>' +
      '<input class="search" id="letter-search" type="search" placeholder="Search Korean letter or sound…" aria-label="Search letters" /></div>' +
      '<div class="letter-grid" id="letter-results"></div>' +
      '<div class="tip-card"><strong>✍ Practice</strong><p>Write each Hangul letter 5–10 times, say its sound, then read its sample syllable. Learn to recognize Hangul without English letters.</p></div>';
  }
  function renderLetterResults() {
    const query = (document.getElementById("letter-search")?.value || "").toLocaleLowerCase().trim();
    const items = data.letters.filter(x => x.group === state.lettersTab).filter(x =>
      [x.k,x.roman,x.enSound,x.npSound,x.example,x.exampleRoman].join(" ").toLocaleLowerCase().includes(query));
    document.getElementById("letter-results").innerHTML = items.length ?
      items.map(letterCard).join("") : '<p class="empty-state">No matching letters. Try another search.</p>';
    document.getElementById("letter-count").textContent = items.length + " letters";
  }
  function syllablesPage() {
    return heading("FOUNDATION · LESSON 02", "How to build Korean syllables",
      "Korean letters are not written in one long line like English. They combine into square syllable blocks.") +
      '<div class="exercise-grid">' +
      '<article class="explain-card"><h3>1. Consonant + vowel (CV)</h3><p>Put a consonant and a vowel together into one block. Vowels such as ㅏ go to the right.</p>' +
      '<div class="formula korean">ㄱ + ㅏ = 가<small>g + a = ga (गा)</small></div>' +
      '<div class="example-row"><strong class="korean">나</strong><small>ㄴ + ㅏ = na · ना</small>' + audioButton("나") + '</div>' +
      '<div class="example-row"><strong class="korean">마</strong><small>ㅁ + ㅏ = ma · मा</small>' + audioButton("마") + '</div></article>' +
      '<article class="explain-card"><h3>2. Vowels that sit below</h3><p>With horizontal vowels such as ㅗ and ㅜ, write the vowel under the consonant.</p>' +
      '<div class="formula korean">ㄴ + ㅗ = 노<small>n + o = no (नो)</small></div>' +
      '<div class="example-row"><strong class="korean">구</strong><small>ㄱ + ㅜ = gu · गु</small>' + audioButton("구") + '</div>' +
      '<div class="example-row"><strong class="korean">무</strong><small>ㅁ + ㅜ = mu · मु</small>' + audioButton("무") + '</div></article>' +
      '<article class="explain-card"><h3>3. Vowel-only sound? Start with ㅇ</h3><p>Every block needs a starting position. Use silent ㅇ when the syllable starts with a vowel sound.</p>' +
      '<div class="formula korean">ㅇ + ㅏ = 아<small>a · आ (ㅇ is silent here)</small></div>' +
      '<div class="example-row"><strong class="korean">오</strong><small>ㅇ + ㅗ = o · ओ</small>' + audioButton("오") + '</div>' +
      '<div class="example-row"><strong class="korean">우</strong><small>ㅇ + ㅜ = u · ऊ</small>' + audioButton("우") + '</div></article>' +
      '<article class="explain-card"><h3>4. Add a final consonant (CVC)</h3><p>A consonant can sit at the bottom of a block. This is called batchim (받침).</p>' +
      '<div class="formula korean">ㅎ + ㅏ + ㄴ = 한<small>han · हान</small></div>' +
      '<div class="example-row"><strong class="korean">문</strong><small>ㅁ + ㅜ + ㄴ = mun · मुन</small>' + audioButton("문") + '</div>' +
      '<div class="example-row"><strong class="korean">강</strong><small>ㄱ + ㅏ + ㅇ = gang · गाङ</small>' + audioButton("강") + '</div></article></div>' +
      '<div class="tip-card"><strong>🧠 Read these aloud</strong><p class="korean" style="font-size:23px">가 · 나 · 다 · 마 · 고 · 노 · 모 · 한 · 문 · 강</p><p>Click the speaker buttons for examples, then try to read without looking at the sound guide.</p></div>';
  }
  function batchimPage() {
    const batchim = [
      ["ㄱ","k","क्","국","guk"],["ㄴ","n","न्","산","san"],["ㄷ","t","त्","옷","ot"],
      ["ㄹ","l","ल्","달","dal"],["ㅁ","m","म्","밤","bam"],["ㅂ","p","प्","밥","bap"],
      ["ㅇ","ng","ङ्","강","gang"]
    ];
    return heading("FOUNDATION · LESSON 03", "Understand batchim (받침)",
      "Batchim means a consonant at the bottom of a Korean syllable block. At beginner level, start with the seven common final sound categories.") +
      '<div class="notice"><strong>Important:</strong> Korean has more final-consonant spellings than these seven sounds. Letters can change sound when the next syllable begins with a vowel; learn these patterns gradually.</div>' +
      '<div class="letter-grid">' + batchim.map(x =>
        '<article class="letter-card"><div class="letter-head"><span class="letter-glyph korean">' + x[0] +
        '</span>' + audioButton(x[3]) + '</div><div class="roman">Final sound: ' + x[1] +
        '</div><div class="pron-row"><span>Nepali sound approximation</span><strong>' + x[2] +
        '</strong></div><p class="letter-example">Example: <b class="korean">' + x[3] +
        '</b> · ' + x[4] + '</p></article>').join("") + '</div>' +
      '<div class="section-head"><div><h2>Why does pronunciation change?</h2></div></div>' +
      '<div class="exercise-grid"><article class="explain-card"><h3>Consonant at the end</h3><div class="formula korean">밥 <small>bap · rice / meal · भात</small></div><p>The ㅂ closes the syllable. Unlike a strong English “p”, Korean final stops are usually unreleased.</p>' + audioButton("밥") + '</article>' +
      '<article class="explain-card"><h3>When the next syllable starts with ㅇ</h3><div class="formula korean">밥이 <small>babi · the rice (subject)</small></div><p>The final ㅂ links forward into the next vowel-starting syllable. Listen to the change.</p>' + audioButton("밥이") + '</article></div>' +
      '<div class="tip-card"><strong>Practice tip</strong><p>Listen to 국, 산, 옷, 달, 밤, 밥, 강. Repeat each three times. Focus on the ending sound rather than adding an extra vowel.</p></div>';
  }
  function phraseCard(p) {
    return '<article class="phrase-card"><div class="phrase-top"><span class="tag">' +
      safe(topicLabels[p.topic] || p.topic) + '</span>' + audioButton(p.k) + '</div>' +
      '<h3 class="phrase-ko korean" lang="ko">' + safe(p.k) + '</h3><p class="phrase-rom">' +
      safe(p.roman) + '</p><div class="translation-row"><small>English</small><span>' +
      safe(p.en) + '</span></div><div class="translation-row"><small>नेपाली अर्थ</small><span class="nepali">' +
      safe(p.np) + '</span></div><hr class="phrase-divider"/>' +
      '<div class="translation-row"><small>Say it (EN)</small><span>' + safe(p.enSound) +
      '</span></div><div class="translation-row"><small>उच्चारण (NP)</small><span class="nepali">' +
      safe(p.npSound) + '</span></div></article>';
  }
  function phrasesPage() {
    return heading("EVERYDAY · LESSON 04", "Essential Korean phrases",
      "Speak confidently in greetings, transportation, shops, restaurants and emergencies. Press 🔊, listen, then repeat.") +
      '<div class="tabs">' + topicTabs("phrases",state.phrasesTopic,
      ["all","greetings","daily","transport","food","emergency"]) + '</div>' +
      '<div class="toolbar"><span class="count-pill" id="phrase-count"></span>' +
      '<input type="search" class="search" id="phrase-search" placeholder="Search Korean / English / Nepali…" aria-label="Search phrases"/></div>' +
      '<div id="phrase-results" class="phrase-grid"></div>';
  }
  function topicTabs(kind, selected, topics) {
    return topics.map(k => '<button class="tab ' + (selected === k ? "active" : "") +
      '" data-topic-kind="' + kind + '" data-topic="' + k + '">' +
      safe(k === "all" ? "All topics" : topicLabels[k] || k) + '</button>').join("");
  }
  function renderPhrases() {
    const q = (document.getElementById("phrase-search")?.value || "").toLocaleLowerCase().trim();
    const items = data.phrases.filter(p => state.phrasesTopic === "all" || p.topic === state.phrasesTopic)
      .filter(p => [p.k,p.roman,p.enSound,p.npSound,p.en,p.np].join(" ").toLocaleLowerCase().includes(q));
    document.getElementById("phrase-count").textContent = items.length + " phrases";
    document.getElementById("phrase-results").innerHTML = items.length ?
      items.map(phraseCard).join("") : '<div class="empty-state">No matching phrases found.</div>';
  }
  function vocabularyPage() {
    return heading("EVERYDAY · LESSON 05", "Vocabulary for life in Korea",
      "Learn words you will actually use: university, dormitory, transport, shopping, food and numbers.") +
      '<div class="tabs">' + topicTabs("vocab",state.vocabTopic,
      ["all","people","places","transport","food","daily","numbers"]) + '</div>' +
      '<div class="toolbar"><span class="count-pill" id="word-count"></span><input class="search" type="search" id="word-search" placeholder="Search vocabulary…" aria-label="Search vocabulary" /></div>' +
      '<div class="table-scroll"><table class="word-table"><thead><tr><th>한국어 · Korean</th><th>English</th><th>नेपाली अर्थ</th><th>Pronunciation (EN)</th><th>उच्चारण (NP)</th><th>Audio</th></tr></thead><tbody id="word-results"></tbody></table></div>' +
      '<div class="tip-card"><strong>Numbers tip</strong><p>Korean uses two number systems. Native Korean (하나, 둘, 셋…) is used in many counting situations; Sino-Korean (일, 이, 삼…) is used for prices, dates, phone numbers and more.</p></div>';
  }
  function renderWords() {
    const q = (document.getElementById("word-search")?.value || "").toLocaleLowerCase().trim();
    const items = data.words.filter(w => state.vocabTopic === "all" || w.topic === state.vocabTopic)
      .filter(w => [w.k,w.en,w.np,w.roman,w.enSound,w.npSound].join(" ").toLocaleLowerCase().includes(q));
    document.getElementById("word-count").textContent = items.length + " words";
    document.getElementById("word-results").innerHTML = items.length ? items.map(w =>
      '<tr><td class="korean" lang="ko">' + safe(w.k) + '<div class="micro">' + safe(w.roman) +
      '</div></td><td>' + safe(w.en) + '</td><td class="nepali">' + safe(w.np) +
      '</td><td>' + safe(w.enSound) + '</td><td class="nepali">' + safe(w.npSound) +
      '</td><td>' + audioButton(w.k) + '</td></tr>').join("") :
      '<tr><td colspan="6" class="empty-state">No matching vocabulary.</td></tr>';
  }
  function grammarPage() {
    return heading("EVERYDAY · LESSON 06", "Easy grammar for beginners",
      "You don't need advanced grammar to start speaking. Begin with six patterns that make short, polite sentences.") +
      '<div class="notice"><strong>Word order:</strong> Korean commonly uses Subject–Object–Verb. English: “I water drink.” Korean: 저는 물을 마셔요. ("I drink water.")</div>' +
      '<div class="panel-stack">' + data.grammar.map(g =>
      '<article class="lesson-panel"><h3>' + safe(g.title) + '</h3><div class="example-row">' +
      '<strong class="korean" lang="ko">' + safe(g.ex) + '</strong><span class="muted">' +
      safe(g.roman) + '</span>' + audioButton(g.ex) + '</div>' +
      '<p><b>English:</b> ' + safe(g.en) + ' <span class="muted">|</span> <b>नेपाली:</b> <span class="nepali">' +
      safe(g.np) + '</span></p><p><b>English sound:</b> ' + safe(g.enSound) + '<br/><b>नेपाली उच्चारण:</b> <span class="nepali">' + safe(g.npSound) + '</span></p><p>' + safe(g.note) + '</p></article>').join("") + '</div>';
  }
  function flashItems() { return state.flashDeck === "letters" ? data.letters : data.phrases; }
  function flashCardHtml() {
    const deck = flashItems();
    const current = deck[state.flashIndex % deck.length];
    const known = state.flashRevealed;
    let back = "";
    if (known) {
      back = state.flashDeck === "letters" ?
        '<div class="flash-answers"><strong>' + safe(current.roman) + '</strong> · ' +
        safe(current.enSound) + '<br/><span class="nepali">' + safe(current.npSound) +
        '</span><br/><span class="micro">Example: ' + safe(current.example) + ' · ' +
        safe(current.exampleRoman) + '</span></div>' :
        '<div class="flash-answers"><strong>' + safe(current.en) +
        '</strong><br/><span class="nepali">' + safe(current.np) +
        '</span><br/><span class="micro">' + safe(current.roman) + ' / ' +
        safe(current.enSound) + ' / ' + safe(current.npSound) + '</span></div>';
    }
    return '<div class="flash-wrap"><div class="quiz-meta"><span>Card ' + (state.flashIndex + 1) +
      ' / ' + deck.length + '</span><span>' +
      (state.flashDeck === "letters" ? "Hangul letters" : "Survival phrases") + '</span></div>' +
      '<div class="flash-card"><div class="flash-label">READ & SAY THIS IN KOREAN</div>' +
      '<div class="flash-ko korean" lang="ko">' + safe(current.k) + '</div>' +
      audioButton(state.flashDeck === "letters" ? current.example.split(" / ")[0] : current.k) +
      (known ? back : '<span class="flash-instruction">Try to remember its meaning and sound before revealing.</span>') +
      '</div><div class="flash-controls">' +
      '<button class="btn btn-outline" data-flash-action="prev">← Previous</button>' +
      '<button class="btn btn-soft" data-flash-action="reveal">' +
      (known ? "Hide answer" : "Reveal answer") + '</button>' +
      '<button class="btn" data-flash-action="next">Next card →</button></div></div>';
  }
  function shuffle(array) {
    const a = [...array];
    for (let i=a.length - 1; i>0; i--) { const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  }
  function makeQuiz() {
    const letterItems = shuffle(data.letters).slice(0,6).map(l => {
      const others = shuffle(data.letters.filter(x => x.roman !== l.roman)).slice(0,3).map(x => x.roman);
      return {prompt:l.k,explain:"Letter " + l.k + " = " + l.roman + " · " + l.npSound,answer:l.roman,options:shuffle([l.roman,...others])};
    });
    const phraseItems = shuffle(data.phrases).slice(0,4).map(p => {
      const others = shuffle(data.phrases.filter(x => x.en !== p.en)).slice(0,3).map(x => x.en);
      return {prompt:p.k,explain:p.en + " · " + p.np,answer:p.en,options:shuffle([p.en,...others])};
    });
    state.quiz = shuffle([...letterItems,...phraseItems]);
    state.quizIndex = 0; state.quizScore = 0; state.quizChosen = null; state.quizFinished = false;
  }
  function quizHtml() {
    if (!state.quiz.length) makeQuiz();
    if (state.quizFinished) {
      return '<div class="quiz-box quiz-final"><span class="eyebrow">QUIZ COMPLETE</span>' +
        '<strong>' + state.quizScore + ' / ' + state.quiz.length + '</strong>' +
        '<p>' + (state.quizScore >= 8 ? "Excellent! Keep speaking aloud." :
          "Good practice! Review the lessons and try again.") + '</p>' +
        '<button class="btn" data-quiz-action="restart">Try another quiz ↻</button></div>';
    }
    const q = state.quiz[state.quizIndex];
    const answered = state.quizChosen !== null;
    return '<div class="quiz-box"><div class="quiz-meta"><span>Question ' + (state.quizIndex + 1) +
      ' of ' + state.quiz.length + '</span><span>Score: ' + state.quizScore + '</span></div>' +
      '<div class="progress-track"><span style="width:' + (state.quizIndex / state.quiz.length * 100) + '%"></span></div>' +
      '<div class="micro">What does this Korean text mean / sound like?</div>' +
      '<h2 class="quiz-question korean" lang="ko">' + safe(q.prompt) + ' ' + audioButton(q.prompt) + '</h2>' +
      '<div class="quiz-options">' + q.options.map((o,i) =>
      '<button class="quiz-option ' + (answered && o === q.answer ? "correct" :
        answered && o === state.quizChosen && o !== q.answer ? "wrong" : "") +
      '" data-answer="' + i + '"' + (answered ? " disabled" : "") + '>' +
      safe(o) + '</button>').join("") + '</div>' +
      '<div class="quiz-feedback" aria-live="polite">' +
      (answered ? (state.quizChosen === q.answer ? "✅ Correct! " : "❌ Keep practicing. ") +
      safe(q.explain) : "Choose an answer above.") + '</div>' +
      (answered ? '<button class="btn" data-quiz-action="next">' +
      (state.quizIndex === state.quiz.length-1 ? "See my result →" : "Next question →") +
      '</button>' : "") + '</div>';
  }
  function practicePage() {
    return heading("PRACTICE · LESSON 07", "Make your Korean stick",
      "Don't just read — say it aloud, flip the flashcard, and test yourself with a quick 10-question quiz.") +
      '<div class="practice-switch">' +
      '<button class="tab ' + (state.practiceTab === "flash" ? "active" : "") +
      '" data-practice-tab="flash">✦ Flashcards</button>' +
      '<button class="tab ' + (state.practiceTab === "quiz" ? "active" : "") +
      '" data-practice-tab="quiz">◎ 10-question quiz</button></div>' +
      '<div id="practice-area">' + practiceBody() + '</div>';
  }
  function practiceBody() {
    if (state.practiceTab === "quiz") return quizHtml();
    return '<div class="tabs"><button class="tab ' + (state.flashDeck === "letters" ? "active" : "") +
      '" data-flash-deck="letters">40 letters</button><button class="tab ' +
      (state.flashDeck === "phrases" ? "active" : "") +
      '" data-flash-deck="phrases">31 phrases</button></div>' + flashCardHtml();
  }
  function planPage() {
    return heading("ROADMAP · LESSON 08", "Your 12-week survival Korean plan",
      "A practical three-month plan for living and studying in Korea. Aim for 20–30 minutes every day, with listening and speaking practice.") +
      '<div class="notice"><strong>Realistic goal:</strong> Basic survival communication, not fluency. After 12 weeks, aim to read Hangul, use useful phrases and manage familiar daily situations. Progress varies by practice.</div>' +
      '<div class="toolbar"><span class="count-pill" id="week-count">' + state.weeks.size + ' of 12 weeks finished</span>' +
      '<button class="btn btn-outline btn-sm" data-go="practice">Practice now →</button></div>' +
      [1,2,3].map(phase => '<h2 class="phase-title">Month ' + phase + ' · ' +
      ["", "Read & pronounce", "Use survival Korean", "Build independence"][phase] + '</h2>' +
      '<div class="week-grid">' + data.weeks.filter(w => w.phase === phase).map(w =>
      '<article class="week-card"><span class="week-num">W' + w.number + '</span>' +
      '<div><h3>' + safe(w.title) + '</h3><p>' + safe(w.goal) + '</p><small>Daily task: ' +
      safe(w.task) + '</small></div><input aria-label="Mark week ' + w.number +
      ' complete" type="checkbox" data-week="' + w.number + '"' +
      (state.weeks.has(w.number) ? " checked" : "") + '/></article>').join("") + '</div>').join("") +
      '<div class="tip-card"><strong>🎯 Your graduation challenge</strong><p>Introduce yourself, ask for directions, buy a ticket, order food, explain that you do not understand and ask someone to speak slowly — all in Korean.</p></div>';
  }
  function render(section) {
    section = navNames[section] ? section : "home";
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    breadcrumb.textContent = navNames[section];
    document.querySelectorAll("[data-go].nav-item").forEach(el =>
      el.classList.toggle("active", el.dataset.go === section));
    const pages = {
      home: homePage, letters: lettersPage, syllables: syllablesPage, batchim: batchimPage,
      phrases: phrasesPage, vocabulary: vocabularyPage, grammar: grammarPage,
      practice: practicePage, plan: planPage
    };
    main.innerHTML = pages[section]() + completion(section);
    if (section === "letters") renderLetterResults();
    if (section === "phrases") renderPhrases();
    if (section === "vocabulary") renderWords();
    updateProgress(); closeMobile();
    window.scrollTo({top:0,behavior:"instant"});
  }
  function refreshPractice() {
    const area = document.getElementById("practice-area");
    if (area) area.innerHTML = practiceBody();
  }
  document.addEventListener("click", e => {
    const nav = e.target.closest("[data-go]");
    if (nav) { go(nav.dataset.go); return; }
    const audio = e.target.closest("[data-audio]");
    if (audio) { speak(audio.dataset.audio); return; }
    const letterTab = e.target.closest("[data-letter-tab]");
    if (letterTab) { state.lettersTab = letterTab.dataset.letterTab; render("letters"); return; }
    const topic = e.target.closest("[data-topic-kind]");
    if (topic) {
      if (topic.dataset.topicKind === "phrases") { state.phrasesTopic = topic.dataset.topic; render("phrases"); }
      else { state.vocabTopic = topic.dataset.topic; render("vocabulary"); }
      return;
    }
    const practiceTab = e.target.closest("[data-practice-tab]");
    if (practiceTab) { state.practiceTab = practiceTab.dataset.practiceTab; refreshPractice(); return; }
    const deck = e.target.closest("[data-flash-deck]");
    if (deck) { state.flashDeck = deck.dataset.flashDeck; state.flashIndex = 0; state.flashRevealed = false; refreshPractice(); return; }
    const flash = e.target.closest("[data-flash-action]");
    if (flash) {
      const length = flashItems().length;
      if (flash.dataset.flashAction === "reveal") state.flashRevealed = !state.flashRevealed;
      else { state.flashIndex = (state.flashIndex + (flash.dataset.flashAction === "next" ? 1 : -1) + length) % length; state.flashRevealed = false; }
      refreshPractice(); return;
    }
    const option = e.target.closest("[data-answer]");
    if (option && state.quizChosen === null && state.quiz.length) {
      const q = state.quiz[state.quizIndex];
      const answer = q.options[Number(option.dataset.answer)];
      if (answer === undefined) return;
      state.quizChosen = answer;
      if (answer === q.answer) state.quizScore++;
      refreshPractice(); return;
    }
    const quiz = e.target.closest("[data-quiz-action]");
    if (quiz) {
      if (quiz.dataset.quizAction === "restart") makeQuiz();
      else if (state.quizChosen !== null) {
        if (state.quizIndex === state.quiz.length - 1) state.quizFinished = true;
        else { state.quizIndex++; state.quizChosen = null; }
      }
      refreshPractice();
    }
  });
  document.addEventListener("input", e => {
    if (e.target.id === "letter-search") renderLetterResults();
    if (e.target.id === "phrase-search") renderPhrases();
    if (e.target.id === "word-search") renderWords();
  });
  document.addEventListener("change", e => {
    if (e.target.matches("[data-complete]")) {
      if (e.target.checked) state.complete.add(e.target.dataset.complete);
      else state.complete.delete(e.target.dataset.complete);
      persist(); updateProgress();
      toast(e.target.checked ? "Lesson marked complete! राम्रो गर्‍यौ! 🎉" : "Lesson marked as not completed.");
    }
    if (e.target.matches("[data-week]")) {
      const n = Number(e.target.dataset.week);
      if (e.target.checked) state.weeks.add(n); else state.weeks.delete(n);
      persist();
      const el = document.getElementById("week-count");
      if (el) el.textContent = state.weeks.size + " of 12 weeks finished";
    }
  });
  const speedSelect = document.getElementById("voice-speed");
  speedSelect.value = String(state.speed);
  speedSelect.addEventListener("change", () => {
    state.speed = Number(speedSelect.value);
    persist(); toast("Korean speaking speed updated.");
  });
  const themeBtn = document.getElementById("theme-toggle");
  function applyTheme() {
    document.body.classList.toggle("dark", state.dark);
    themeBtn.textContent = state.dark ? "☀" : "☾";
    themeBtn.setAttribute("aria-label", state.dark ? "Use light mode" : "Use dark mode");
  }
  themeBtn.addEventListener("click", () => { state.dark = !state.dark; applyTheme(); persist(); });
  applyTheme();
  const menuBtn = document.getElementById("menu-toggle");
  const overlay = document.getElementById("mobile-overlay");
  menuBtn.addEventListener("click", () => {
    const open = !document.getElementById("sidebar").classList.contains("open");
    document.getElementById("sidebar").classList.toggle("open", open);
    overlay.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  overlay.addEventListener("click", closeMobile);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMobile(); });
  window.addEventListener("hashchange", () => render(location.hash.slice(1) || "home"));
  render(location.hash.slice(1) || "home");
})();