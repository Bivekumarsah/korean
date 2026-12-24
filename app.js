(() => {
  "use strict";
  const data = window.KOREAN_DATA;
  const main = document.getElementById("main");
  const breadcrumb = document.getElementById("breadcrumb-current");
  const navNames = {
    home: "Dashboard", journey: "Start Here · Guided Course", alphabet: "Learn one letter at a time", letters: "40 Hangul Letters", syllables: "Build Syllables",
    batchim: "Final Consonants", phrases: "Essential Phrases",
    vocabulary: "Useful Vocabulary", grammar: "Simple Grammar",
    practice: "Flashcards & Quiz", lab: "Practice studio", saved: "Saved words", progress: "My progress", plan: "12-Week Roadmap", topik: "TOPIK levels & syllabus", topikstudy:"TOPIK I classroom", numbers:"Numbers, dates & time", dialogues:"Real-life conversations", intro:"Introduction", barakhari:"Syllable chart", wordbuild:"Word formation", sentencebuild:"Sentence formation"
  };
  const courseSections = Object.keys(navNames).filter(k => k !== "home" && k !== "journey" && k !== "alphabet");
  const categories = [
    ["basicConsonants", "1. Single consonants (14)"], ["basicVowels", "2. Single vowels (10)"],
    ["doubleConsonants", "3. Double consonants (5)"], ["compoundVowels", "4. Compound vowels (11)"]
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
    welcomeSeen:!!stored.welcomeSeen, guideStep:0,
    pathDone:new Set(Array.isArray(stored.pathDone)?stored.pathDone:[]), chartDone:new Set(Array.isArray(stored.chartDone)?stored.chartDone:[]), chartRow:0, chartGroup:"basic", bridgeChoice:null, bridgeIndex:0, bridgeDone:new Set(Array.isArray(stored.bridgeDone)?stored.bridgeDone:[]),
    dialogueIndex:0,dialogueTurn:0,dialogueChoice:null,dialogueDone:new Set(Array.isArray(stored.dialogueDone)?stored.dialogueDone:[]), studyLevel:1, studyTab:"grammar", studyLesson:0, studyChoice:null, studyMastered:new Set(Array.isArray(stored.studyMastered)?stored.studyMastered:[]), studyVocab:new Set(Array.isArray(stored.studyVocab)?stored.studyVocab:[]), studyExam:null, studyBest:stored.studyBest&&typeof stored.studyBest==="object"?stored.studyBest:{},
    topikLevel: Number.isInteger(stored.topikLevel)&&stored.topikLevel>=1&&stored.topikLevel<=6?stored.topikLevel:1, topikDone:new Set(Array.isArray(stored.topikDone)?stored.topikDone:[]),
    favorites:new Set(Array.isArray(stored.favorites)?stored.favorites:[]), missed:new Set(Array.isArray(stored.missed)?stored.missed:[]), studyDays:new Set(Array.isArray(stored.studyDays)?stored.studyDays:[]), labMode:"listen", labIndex:0, labAnswer:null, labTyped:"", labQuestion:null, builderC:0,builderV:0,builderT:0,
    journeyDone: new Set(Array.isArray(stored.journeyDone) ? stored.journeyDone.filter(n=>Number.isInteger(n)&&n>=0&&n<16) : []),
    journeyLevel: 0, journeyStep: 0, journeyAnswered: false, journeyCorrect: false,
    complete: new Set(Array.isArray(stored.complete) ? stored.complete.filter(s => courseSections.includes(s)) : []),
    weeks: new Set(Array.isArray(stored.weeks) ? stored.weeks.filter(n => Number.isInteger(n) && n >= 1 && n <= 12) : []),
    dark: !!stored.dark,
    speed: [0.75, 0.9, 1].includes(Number(stored.speed)) ? Number(stored.speed) : 0.9,
    alphabetDone: new Set(Array.isArray(stored.alphabetDone)?stored.alphabetDone.filter(k=>data.letters.some(x=>x.k===k)):[]), alphabetIndex:0, alphabetAnswer:null, lettersTab: "all", phrasesTopic: "all", vocabTopic: "all",
    practiceTab: "flash", flashDeck: "letters", flashIndex: 0, flashRevealed: false,
    quiz: [], quizIndex: 0, quizScore: 0, quizChosen: null, quizFinished: false
  };
  let toastTimer = null;
  function persist() {
    try {
      localStorage.setItem("korean-sathi-v1", JSON.stringify({
        welcomeSeen:state.welcomeSeen,pathDone:[...state.pathDone],chartDone:[...state.chartDone],bridgeDone:[...state.bridgeDone],dialogueDone:[...state.dialogueDone],studyMastered:[...state.studyMastered],studyVocab:[...state.studyVocab],studyBest:state.studyBest,topikLevel:state.topikLevel,topikDone:[...state.topikDone],favorites:[...state.favorites],missed:[...state.missed],studyDays:[...state.studyDays],alphabetDone: [...state.alphabetDone], journeyDone: [...state.journeyDone], complete: [...state.complete], weeks: [...state.weeks], dark: state.dark, speed: state.speed
      }));
    } catch { /* Private browsing may disable storage. */ }
  }
  function recordStudy(){const d=new Date();state.studyDays.add(d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"));persist();}
  function streak(){let d=new Date(),n=0;const key=()=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");if(!state.studyDays.has(key()))d.setDate(d.getDate()-1);while(state.studyDays.has(key())){n++;d.setDate(d.getDate()-1);}return n;}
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
      '" aria-label="Listen to ' + safe(label || k) + '" title="Hear in Korean"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg></button>';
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
    const pct = Math.round(state.alphabetDone.size / 40 * 100);
    document.getElementById("progress-number").textContent = pct + "%";
    document.getElementById("progress-fill").style.width = pct + "%";
    document.getElementById("progress-subtitle").textContent =
      state.alphabetDone.size + " of 40 letters completed · " + state.alphabetDone.size*10 + " XP";
  }
  function heading(eyebrow, title, lead) {
    return '<div class="eyebrow">' + safe(eyebrow) + '</div>' +
      '<h1 class="page-heading">' + safe(title) + '</h1>' +
      '<p class="lead">' + safe(lead) + '</p>';
  }
  function completion(section) {
    if (["home","journey","alphabet","lab","saved","progress","topik","topikstudy"].includes(section)) return "";
    const checked = state.complete.has(section);
    return '<label class="completion-row"><input type="checkbox" data-complete="' + section + '"' +
      (checked ? " checked" : "") + ' /> <span><strong>Mark this lesson section complete</strong>' +
      '<span class="muted"> — I studied and practiced this topic.</span></span></label>';
  }
  const journey = [
    {title:"Meet Hangul",np:"हाङ्गुलसँग परिचय",emoji:"🌱",time:3,goal:"Discover how Korean letters work.",intro:"Hangul (한글) is the Korean alphabet. Like English, it has consonants and vowels. Unlike English, Korean puts them together in square blocks.",tip:"कोरियन अक्षरहरू जोडेर एउटा अक्षरको समूह बनाइन्छ।",cards:[["한글","hangeul","han-geul","हान्गुल","Korean alphabet","कोरियन वर्णमाला"],["가","ga","gah","गा","One syllable: ㄱ + ㅏ","एउटा अक्षर समूह"]],q:["What is the Korean alphabet called?","कोरियन वर्णमालालाई के भनिन्छ?",["Hangul","Hiragana","English"],0]},
    {title:"Your first 5 vowels",np:"पहिलो ५ स्वर",emoji:"🌟",time:5,goal:"Recognize and say ㅏ, ㅓ, ㅗ, ㅜ, ㅣ.",intro:"Start with just five vowel sounds. Listen, say each one three times, and copy it on paper. The little circle ㅇ is silent at the start of a syllable.",tip:"पहिले ५ वटा स्वर मात्रै सिक्नुहोस्। सुन्नुहोस् र तीन पटक बोल्नुहोस्।",letters:["ㅏ","ㅓ","ㅗ","ㅜ","ㅣ"],q:["Which letter sounds like 'ee' (ई)?","ई जस्तो आवाज कुन हो?",["ㅏ","ㅣ","ㅜ"],1]},
    {title:"Meet 5 more vowels",np:"अर्का ५ स्वर",emoji:"🎈",time:5,goal:"Learn ㅑ, ㅕ, ㅛ, ㅠ, ㅡ.",intro:"Four of these add a y sound to a familiar vowel. The vowel ㅡ is a new sound: keep your lips relaxed and unrounded.",tip:"अघिल्लो स्वरमा य जस्तो आवाज थपेर धेरै स्वर सिक्न सकिन्छ।",letters:["ㅑ","ㅕ","ㅛ","ㅠ","ㅡ"],q:["Which vowel sounds approximately like 'yoo' (यू)?","यू जस्तो आवाज कुन हो?",["ㅛ","ㅕ","ㅠ"],2]},
    {title:"First 7 consonants",np:"पहिलो ७ व्यञ्जन",emoji:"🧩",time:6,goal:"Learn ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅅ.",intro:"Consonants need a vowel to form a syllable. Listen to each consonant with ㅏ and compare the sounds. Korean consonants can sound different depending on their position.",tip:"व्यञ्जन र स्वर जोडेर अक्षर बनाइन्छ। उदाहरण: ㄱ + ㅏ = 가।",letters:["ㄱ","ㄴ","ㄷ","ㄹ","ㅁ","ㅂ","ㅅ"],q:["Which consonant is like 'm' (म)?","म जस्तो आवाज कुन व्यञ्जन हो?",["ㄴ","ㅁ","ㅂ"],1]},
    {title:"Next 7 consonants",np:"अर्का ७ व्यञ्जन",emoji:"🚀",time:6,goal:"Learn ㅇ, ㅈ, ㅊ, ㅋ, ㅌ, ㅍ, ㅎ.",intro:"ㅇ is silent at the start, but sounds like ng at the end. The letters ㅊ, ㅋ, ㅌ and ㅍ have a noticeable puff of air.",tip:"ㅇ सुरुमा मौन हुन्छ, अन्त्यमा ङ जस्तो सुनिन्छ।",letters:["ㅇ","ㅈ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"],q:["What does ㅇ sound like at the end of a syllable?","अक्षरको अन्त्यमा ㅇ को आवाज के हो?",["h","m","ng"],2]},
    {title:"Make your first syllables",np:"अक्षर जोड्न सिकौँ",emoji:"🧱",time:6,goal:"Read your first simple Korean syllables.",intro:"A consonant + vowel makes a syllable block. A vertical vowel goes on the right; a horizontal vowel goes below. Try reading the pieces, then the complete block.",tip:"स्वर ठाडो भए दायाँतिर, तेर्सो भए तल लेखिन्छ।",cards:[["가","ga","gah","गा","ㄱ + ㅏ","ग + आ"],["나","na","nah","ना","ㄴ + ㅏ","न + आ"],["무","mu","moo","मु","ㅁ + ㅜ","म + उ"],["아","a","ah","आ","ㅇ + ㅏ","मौन ㅇ + आ"]],q:["What is ㄴ + ㅏ?","ㄴ र ㅏ जोड्दा के हुन्छ?",["마","나","다"],1]},
    {title:"Compound vowels · Part 1",np:"संयुक्त स्वर भाग १",emoji:"🎨",time:5,goal:"Recognize ㅐ, ㅒ, ㅔ, ㅖ, ㅘ, ㅙ.",intro:"These vowels are made from familiar shapes. In modern speech ㅐ and ㅔ often sound very similar. Do not worry if you cannot hear their difference yet.",tip:"ㅐ र ㅔ धेरैजसो मिल्दोजुल्दो सुनिन्छन्।",letters:["ㅐ","ㅒ","ㅔ","ㅖ","ㅘ","ㅙ"],q:["Which letter sounds like 'wah' (वा)?","वा जस्तो आवाज कुन हो?",["ㅘ","ㅔ","ㅖ"],0]},
    {title:"Compound vowels · Part 2",np:"संयुक्त स्वर भाग २",emoji:"🎵",time:5,goal:"Learn ㅚ, ㅝ, ㅞ, ㅟ, ㅢ.",intro:"Now meet the remaining combined vowels. Listen rather than trying to read the English spelling literally. The sound of ㅢ also changes in some words.",tip:"उच्चारण सुनेर दोहोर्‍याउनुहोस्।",letters:["ㅚ","ㅝ","ㅞ","ㅟ","ㅢ"],q:["Which vowel sounds approximately like 'wee' (वी)?","वी जस्तो आवाज कुन हो?",["ㅝ","ㅟ","ㅢ"],1]},
    {title:"Five double consonants",np:"५ वटा दोहोरो व्यञ्जन",emoji:"💪",time:5,goal:"Learn ㄲ, ㄸ, ㅃ, ㅆ, ㅉ and finish all 40 letters.",intro:"These five are tense sounds. Make them firm, without a big puff of air. Compare 가 with 까 and 사 with 싸.",tip:"यी आवाज अलि कडा हुन्छन्, तर धेरै हावा नफाल्नुहोस्।",letters:["ㄲ","ㄸ","ㅃ","ㅆ","ㅉ"],q:["Which is the tense version of ㅅ?", "ㅅ को कडा रूप कुन हो?",["ㅆ","ㅃ","ㅉ"],0]},
    {title:"Read words with batchim",np:"अन्तिम व्यञ्जन (받침)",emoji:"🏗️",time:7,goal:"Read a consonant at the bottom of a block.",intro:"Batchim is a final consonant. Read the top consonant and vowel first, then close the syllable with the sound at the bottom. Avoid adding an extra vowel after a final stop.",tip:"तल रहेको व्यञ्जनलाई अन्तिममा उच्चारण गर्नुहोस्।",cards:[["한","han","hahn","हान","ㅎ + ㅏ + ㄴ","अन्त्यमा न"],["밥","bap","bap","बाप्","Cooked rice / meal","भात / खाना"],["물","mul","mool","मुल्","Water","पानी"],["강","gang","gahng","गाङ्","River","नदी"]],q:["What is the final sound in 한?","한 को अन्तिम आवाज के हो?",["m","n","ng"],1]},
    {title:"Say hello in Korean",np:"कोरियनमा अभिवादन",emoji:"👋",time:5,goal:"Use polite greetings and thanks.",intro:"Congratulations on reaching everyday Korean! Use polite expressions when speaking to someone you do not know well.",tip:"नचिनेको व्यक्तिसँग विनम्र भाषा प्रयोग गर्नुहोस्।",phrases:["안녕하세요","감사합니다","죄송합니다","네","아니요"],q:["How do you say 'Thank you'?","धन्यवाद कसरी भन्ने?",["안녕하세요","감사합니다","아니요"],1]},
    {title:"Introduce yourself",np:"आफ्नो परिचय दिनुहोस्",emoji:"🤝",time:6,goal:"Say your name and where you are from.",intro:"Say 제 이름은 (my name is...) and add your name. Say where you are from and explain that you are learning Korean.",tip:"आफ्नो नाम र देश बताउने अभ्यास गर्नुहोस्।",phrases:["제 이름은 비벡이에요","저는 네팔에서 왔어요","한국어를 배우고 있어요"],q:["Which sentence means 'I came from Nepal'?","म नेपालबाट आएको हुँ कुन वाक्य हो?",["저는 네팔에서 왔어요","감사합니다","한국어를 배우고 있어요"],0]},
    {title:"Order food and drinks",np:"खाना अर्डर गर्ने",emoji:"🍜",time:6,goal:"Ask for water, food and the bill.",intro:"Use 주세요 to politely request something. Imagine you are at a restaurant: point at the menu and practice these sentences aloud.",tip:"주세요 भनेको कृपया दिनुहोस् भन्ने हो।",phrases:["물 주세요","이거 주세요","안 매운 거 있어요?","계산해 주세요"],q:["Which phrase asks for water?","पानी दिनुहोस् कसरी भन्ने?",["이거 주세요","물 주세요","맛있어요"],1]},
    {title:"Travel and ask directions",np:"यात्रा र बाटो सोध्ने",emoji:"🚌",time:6,goal:"Find a bus, ask a price and find the restroom.",intro:"Practice a real situation: you arrive at a bus stop, ask where the bus goes, and ask someone to let you off at your destination.",tip:"어디 भनेको कहाँ र 얼마 भनेको कति पैसा हो।",phrases:["이 버스는 어디로 가요?","얼마예요?","여기서 내려 주세요","화장실이 어디예요?"],q:["Which phrase means 'How much is it?'","कति पैसा हो भन्ने वाक्य कुन हो?",["얼마예요?","여기서 내려 주세요","물 주세요"],0]},
    {title:"Understand and ask for help",np:"मद्दत माग्ने र बुझ्ने",emoji:"🛟",time:6,goal:"Ask people to repeat, slow down or help.",intro:"You do not need to understand everything. If someone speaks too quickly, use a polite request. Practice asking for help before you need it.",tip:"नबुझेमा फेरि वा बिस्तारै भन्न अनुरोध गर्नुहोस्।",phrases:["천천히 말씀해 주세요","다시 말해 주세요","이해 못 했어요","도와주세요!","병원이 어디예요?"],q:["Which phrase asks someone to say it again?","फेरि भन्नुहोस् भन्ने वाक्य कुन हो?",["다시 말해 주세요","아파요","감사합니다"],0]},
    {title:"Your first Korean sentences",np:"आफ्नै कोरियन वाक्य",emoji:"🏆",time:7,goal:"Use simple polite sentence patterns.",intro:"Korean commonly ends a sentence with the verb. Start with these short examples. Replace a familiar noun with another noun to make your own sentence.",tip:"कोरियन वाक्यमा क्रिया प्रायः अन्त्यमा आउँछ।",cards:[["저는 학생이에요.","jeoneun haksaeng-ieyo","juh-neun hak-seng-ee-eh-yo","जोनुन हाक्सेङिएयो","I am a student.","म विद्यार्थी हुँ।"],["물을 마셔요.","mureul masyeoyo","moo-reul ma-shyuh-yo","मुरुल माश्योयो","I drink water.","म पानी पिउँछु।"],["시간이 없어요.","sigani eopseoyo","shee-gan-ee uhp-ssuh-yo","शिगानी अप्सोयो","I have no time.","मसँग समय छैन।"]],q:["What does 물을 마셔요 mean?","물을 마셔요 को अर्थ के हो?",["I eat rice.","I drink water.","I go to school."],1]}
  ];
  function firstUnfinished(){
    const i=journey.findIndex((_,n)=>!state.journeyDone.has(n));
    return i===-1?journey.length-1:i;
  }
  function levelPhase(i){return i<5?"01 · Sounds":i<10?"02 · Reading":"03 · Speaking";}
  function journeyMap(){
    return '<div class="journey-map">'+journey.map((l,i)=>{
      const done=state.journeyDone.has(i), next=i===firstUnfinished()&&!done;
      return '<button class="level-tile '+(done?'level-done':next?'level-next':'')+'" data-level="'+i+'">'+
        '<span class="level-emoji">'+l.emoji+'</span><span class="level-info"><small>LEVEL '+String(i+1).padStart(2,"0")+' · '+l.time+' MIN</small>'+
        '<strong>'+safe(l.title)+'</strong><span class="nepali">'+safe(l.np)+'</span></span><span class="level-status">'+(done?'✓':next?'START →':'→')+'</span></button>';
    }).join("")+'</div>';
  }
  const pathSteps=[
["intro","Introduction","परिचय","한글","Understand Hangul and why letters form blocks.","हाङ्गुल र अक्षरको बनावट बुझ्नुहोस्।","Read the introduction and listen to examples."],
["basicConsonants","Single consonants","एकल व्यञ्जन","ㄱ ㄴ ㄷ","Learn 14 basic consonants in order.","१४ व्यञ्जन क्रमसँग सिक्नुहोस्।","Listen, trace, write and answer each letter challenge."],
["basicVowels","Single vowels","एकल स्वर","ㅏ ㅑ ㅓ","Learn 10 basic vowel sounds.","१० आधारभूत स्वर सिक्नुहोस्।","Repeat each sound and write each vowel."],
["doubleConsonants","Double consonants","दोहोरो व्यञ्जन","ㄲ ㄸ ㅃ","Learn five tense consonants.","५ वटा कडा व्यञ्जन सिक्नुहोस्।","Compare plain and tense sounds, such as 가 and 까."],
["compoundVowels","Compound vowels","संयुक्त स्वर","ㅐ ㅔ ㅘ","Learn 11 compound vowels.","११ संयुक्त स्वर सिक्नुहोस्।","Study their components and combined sounds."],
["barakhari","Korean syllable chart","कोरियन बार्हखरी जस्तै","가 갸 거","Combine consonants and vowels.","व्यञ्जन र स्वर जोडेर अक्षर बनाउनुहोस्।","Practice both vowel groups for each consonant."],
["batchim","Final consonants","अन्तिम व्यञ्जन","한 물 밥","Add a final consonant at the bottom.","अक्षरको तल व्यञ्जन जोड्नुहोस्।","Practice seven final sound categories and linking."],
["wordbuild","Word formation","शब्द निर्माण","나 + 무","Join syllables into meaningful words.","अक्षर जोडेर शब्द पढ्नुहोस्।","Read each block, join the sounds and check meaning."],
["vocabulary","Vocabulary","शब्दावली","사람 친구","Learn everyday words.","दैनिक जीवनका शब्द सिक्नुहोस्।","Study five words at a time and revise with flashcards."],
["grammar","Grammar","व्याकरण","은 / 는","Learn particles and polite verb endings.","विभक्ति र क्रियाको रूप सिक्नुहोस्।","Study a rule, read examples and practice in the TOPIK I classroom."],
["sentencebuild","Sentence formation","वाक्य निर्माण","저는 학생이에요.","Combine words and grammar into sentences.","शब्द र व्याकरण जोडेर वाक्य बनाउनुहोस्।","Read the parts, combine them and answer the challenge."],
["numbers","Numbers, dates and time","सङ्ख्या, मिति र समय","하나 · 일","Learn both number systems.","दुई प्रकारका सङ्ख्या सिक्नुहोस्।","Practice counting, prices and telling time."],
["dialogues","Conversation","संवाद","안녕하세요","Use sentences in real situations.","दैनिक परिस्थितिमा वाक्य प्रयोग गर्नुहोस्।","Listen, select a response and repeat aloud."],
["topik","TOPIK preparation","परीक्षा तयारी","TOPIK I–II","Choose your proficiency goal.","आफ्नो स्तरअनुसार परीक्षा तयारी गर्नुहोस्।","Explore the level syllabus and practice reading and listening."]
  ];
  function pathStatus(x){const id=x[0],group=categories.find(c=>c[0]===id);if(group){const list=orderedLetters.filter(a=>a.group===id),n=list.filter(a=>state.alphabetDone.has(a.k)).length;return {done:n===list.length,label:n+"/"+list.length+" letters"};}if(id==="barakhari"){const n=Array.from({length:19},(_,i)=>i).filter(i=>state.chartDone.has(i+"-basic")&&state.chartDone.has(i+"-compound")).length;return {done:n===19,label:n+"/19 rows practiced"};}if(id==="wordbuild"||id==="sentencebuild"){const list=window.BEGINNER_BRIDGES[id],n=list.filter(a=>state.bridgeDone.has(a.id)).length;return {done:n===list.length,label:n+"/"+list.length+" exercises"};}if(id==="dialogues"){const list=window.KOREAN_EXTRA.dialogues,n=list.filter(a=>state.dialogueDone.has(a.id)).length;return {done:n===list.length,label:n+"/"+list.length+" scenarios"};}if(id==="topik")return {done:false,label:"Choose your level"};const done=state.pathDone.has(id)||state.complete.has(id);return {done,label:done?"Studied":"Not yet marked"};}
  function nextPath(){return pathSteps.findIndex(x=>!pathStatus(x).done);}
  function pathOpen(i){const x=pathSteps[i];if(!x)return;const id=x[0],group=categories.find(c=>c[0]===id);if(group){const list=orderedLetters.filter(a=>a.group===id);openAlphabet(orderedLetters.indexOf(list.find(a=>!state.alphabetDone.has(a.k))||list[0]));return;}if(id==="wordbuild"||id==="sentencebuild"){state.bridgeIndex=Math.max(0,window.BEGINNER_BRIDGES[id].findIndex(a=>!state.bridgeDone.has(a.id)));state.bridgeChoice=null;}if(id==="barakhari"){const n=Array.from({length:19},(_,i)=>i).find(i=>!state.chartDone.has(i+"-basic")||!state.chartDone.has(i+"-compound"));state.chartRow=n??0;state.chartGroup=n!==undefined&&state.chartDone.has(n+"-basic")?"compound":"basic";}go(id);}
  function pathFooter(id){const i=pathSteps.findIndex(x=>x[0]===id);if(i<0||["topik","barakhari","wordbuild","sentencebuild","dialogues"].includes(id))return "";return '<div class="path-next"><div><b>Step '+(i+1)+' · '+safe(pathSteps[i][1])+'</b><p>When you understand this topic, continue to the next step.</p></div><button class="btn" data-path-finish="'+i+'">Mark studied & continue →</button></div>';}
  const guidePages=[
    {tag:"01 · WELCOME",title:"Your Korean adventure starts here",np:"कोरियन सिक्ने यात्रा यहाँबाट सुरु हुन्छ।",text:"Start with no Korean knowledge. Follow the numbered road from letters to words, sentences and real conversations.",npText:"पहिले वर्णमाला, त्यसपछि अक्षर, शब्द, व्याकरण र संवाद सिक्नुहोस्।"},
    {tag:"02 · EXPLORE THE ROADMAP",title:"Follow the numbered checkpoints",np:"क्रमअनुसार अगाडि बढ्नुहोस्।",text:"The pulsing checkpoint is your recommended next lesson. All checkpoints are available, so you can also review a familiar topic.",npText:"चम्किरहेको बिन्दु तपाईंको अर्को पाठ हो। पहिले सिकेको पाठ पनि खोल्न सक्नुहुन्छ।"},
    {tag:"03 · OPEN A LESSON",title:"One click takes you to class",np:"एक क्लिकमा पाठ खोल्नुहोस्।",text:"Tap a checkpoint to open its exact lesson in a new tab. Tap its small information button for a short guide before starting.",npText:"पाठ नयाँ ट्याबमा खुल्छ। जानकारी बटनले के र कसरी सिक्ने देखाउँछ।"},
    {tag:"04 · MAKE PROGRESS",title:"Learn, practice, then continue",np:"सिक्नुहोस्, अभ्यास गर्नुहोस् र अघि बढ्नुहोस्।",text:"Read, listen, repeat, write and check your understanding. Completed topics get a checkmark. Progress stays in this browser.",npText:"पढ्नुहोस्, सुन्नुहोस्, दोहोर्‍याउनुहोस्, लेख्नुहोस् र अभ्यास गर्नुहोस्।"}
  ];
  let guideReturnFocus=null;
  function guideVisual(n){
    if(n===0)return '<div class="guide-visual guide-flow"><div><b>ㄱ ㅏ</b><small>Letters</small></div><span>→</span><div><b>가</b><small>Syllables</small></div><span>→</span><div><b>나무</b><small>Words</small></div><span>→</span><div><b>안녕</b><small>Speak</small></div></div>';
    if(n===1)return '<div class="guide-visual guide-demo-path"><svg viewBox="0 0 280 115" aria-hidden="true"><path d="M40 82 C80 82 65 28 140 28 S200 82 240 82" fill="none" stroke="var(--line)" stroke-width="14" stroke-linecap="round"/><path d="M40 82 C80 82 65 28 140 28 S200 82 240 82" fill="none" stroke="var(--blue)" stroke-width="2" stroke-dasharray="4 5"/></svg><span class="demo-dot dot-one">✓</span><span class="demo-dot dot-two">2</span><span class="demo-dot dot-three">3</span><span class="demo-next-label">YOUR NEXT LESSON</span></div>';
    if(n===2)return '<div class="guide-visual guide-tab-demo"><div class="guide-fake-tab"><span>01</span><b>Consonants</b><small>Open lesson ↗</small></div><span class="guide-tab-arrow">→</span><div class="guide-fake-tab guide-fake-lesson"><small>NEW TAB</small><b>ㄱ</b><span>Listen · Write · Practice</span></div></div>';
    return '<div class="guide-visual guide-habit">'+[["01","Read"],["02","Listen"],["03","Repeat"],["04","Write"],["✓","Check"]].map(x=>'<div><b>'+x[0]+'</b><small>'+x[1]+'</small></div>').join("")+'</div>';
  }
  function renderGuide(){
    const dialog=document.getElementById("welcome-guide"),page=guidePages[state.guideStep];if(!dialog||!page)return;
    dialog.innerHTML='<div class="guide-inner"><div class="guide-top"><span class="eyebrow">'+page.tag+'</span><button class="guide-close" data-guide-action="skip" aria-label="Close welcome guide">×</button></div>'+guideVisual(state.guideStep)+'<h2 id="welcome-title">'+page.title+'</h2><p class="nepali guide-np">'+page.np+'</p><p>'+page.text+'</p><p class="nepali">'+page.npText+'</p><div class="guide-dots" aria-label="Guide step '+(state.guideStep+1)+' of 4">'+guidePages.map((_,i)=>'<span class="'+(i===state.guideStep?"active":"")+'" '+(i===state.guideStep?'aria-current="step"':'')+'></span>').join("")+'</div><div class="guide-actions"><button class="btn btn-outline" data-guide-action="'+(state.guideStep===0?"skip":"back")+'">'+(state.guideStep===0?"Skip guide":"← Back")+'</button><button class="btn" data-guide-action="'+(state.guideStep===3?"start":"next")+'">'+(state.guideStep===3?"Start learning →":"Next →")+'</button></div><small class="micro">Replay this guide anytime from the dashboard.</small></div>';
  }
  function openWelcomeGuide(){
    const d=document.getElementById("welcome-guide");if(!d||typeof d.showModal!=="function")return false;
    guideReturnFocus=document.activeElement;state.guideStep=0;renderGuide();if(!d.open)d.showModal();return true;
  }
  function closeWelcomeGuide(start=false){
    state.welcomeSeen=true;persist();const d=document.getElementById("welcome-guide");if(d&&d.open)d.close();
    if(start){pathOpen(nextPath());return;}
    if(guideReturnFocus&&typeof guideReturnFocus.focus==="function")guideReturnFocus.focus();
  }
  function lessonHref(i){
    const id=pathSteps[i][0],route=categories.some(c=>c[0]===id)?"alphabet":id;
    return "./?lesson="+(i+1)+"#"+route;
  }
  function visualRoadmap(){
    const next=nextPath(),short=["Meet Hangul","14 basic letters","10 basic sounds","5 tense letters","11 combined vowels","399 combinations","Final sounds","Read complete words","Everyday words","Particles & endings","Make sentences","Count & tell time","Real-life practice","Levels 1–6"];
    const names=["Introduction","Consonants","Vowels","Double consonants","Compound vowels","Barakhari","Batchim","Word formation","Vocabulary","Grammar","Sentences","Numbers & time","Conversation","TOPIK"];
    return '<section class="visual-roadmap adventure-map" aria-label="Korean learning adventure"><div class="visual-roadmap-heading"><div><div class="eyebrow">YOUR LEARNING ADVENTURE</div><h2>From zero to Korean</h2><p>Follow the winding path. Select a checkpoint to study in a new tab.</p></div><button class="btn btn-outline btn-sm" data-guide-action="open">How to use this map</button></div><div class="adventure-grid"><svg class="adventure-trail trail-wide" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true"><path d="M50 50 H350 Q385 50 385 100 Q385 150 350 150 H50 Q15 150 15 200 Q15 250 50 250 H350 Q385 250 385 300 Q385 350 350 350 H250" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M50 50 H350 Q385 50 385 100 Q385 150 350 150 H50 Q15 150 15 200 Q15 250 50 250 H350 Q385 250 385 300 Q385 350 350 350 H250" fill="none" stroke="var(--paper)" stroke-width="2" stroke-dasharray="3 7" vector-effect="non-scaling-stroke"/></svg><svg class="adventure-trail trail-narrow" viewBox="0 0 200 700" preserveAspectRatio="none" aria-hidden="true"><path d="M50 50 H150 Q190 50 190 100 Q190 150 150 150 H50 Q10 150 10 200 Q10 250 50 250 H150 Q190 250 190 300 Q190 350 150 350 H50 Q10 350 10 400 Q10 450 50 450 H150 Q190 450 190 500 Q190 550 150 550 H50 Q10 550 10 600 Q10 650 50 650 H150" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M50 50 H150 Q190 50 190 100 Q190 150 150 150 H50 Q10 150 10 200 Q10 250 50 250 H150 Q190 250 190 300 Q190 350 150 350 H50 Q10 350 10 400 Q10 450 50 450 H150 Q190 450 190 500 Q190 550 150 550 H50 Q10 550 10 600 Q10 650 50 650 H150" fill="none" stroke="var(--paper)" stroke-width="2" stroke-dasharray="3 7" vector-effect="non-scaling-stroke"/></svg>'+
      pathSteps.map((x,i)=>{const st=pathStatus(x),row=Math.floor(i/4)+1,col=Math.floor(i/4)%2===0?i%4+1:4-i%4,mrow=Math.floor(i/2)+1,mcol=Math.floor(i/2)%2===0?i%2+1:2-i%2,phase=i<5?"alphabet":i<8?"reading":i<13?"speaking":"exam";return '<article class="adventure-stop phase-'+phase+(i===next?" is-next":"")+(st.done?" is-done":"")+'" style="--stop:'+i+';--col:'+col+';--row:'+row+';--mcol:'+mcol+';--mrow:'+mrow+'"><a class="adventure-link" href="'+lessonHref(i)+'" target="_blank" rel="noopener" aria-label="Step '+(i+1)+': '+safe(x[1])+' (opens in a new tab)"><span class="adventure-circle"><span>'+(st.done?"✓":String(i+1).padStart(2,"0"))+'</span></span><span class="adventure-label"><strong>'+safe(names[i])+'</strong><span class="adventure-sample korean" lang="ko">'+safe(x[3])+'</span><span class="adventure-np">'+safe(x[2])+'</span><small>'+safe(short[i])+'</small><span class="adventure-state">'+(st.done?"✓ Studied":i===next?"Start here →":"Open lesson ↗")+'</span></span></a><button class="adventure-info" data-roadmap-phase="'+i+'" aria-expanded="false" aria-controls="roadmap-detail" aria-label="About '+safe(x[1])+'">i</button></article>';}).join("")+
      '</div><div id="roadmap-detail" class="roadmap-detail" hidden></div><div class="adventure-finish"><span class="finish-flag" aria-hidden="true">⚑</span><div><strong>Your goal: communicate in Korean</strong><small>Then prepare for your chosen TOPIK level.</small></div></div><div class="adventure-legend"><span><i class="legend-dot alphabet"></i> Alphabet</span><span><i class="legend-dot reading"></i> Reading</span><span><i class="legend-dot speaking"></i> Communication</span><span><i class="legend-dot exam"></i> Exam preparation</span></div><p class="micro">Every checkpoint is open for review. Your progress is saved in this browser; the TOPIK checkpoint is a preparation goal.</p></section>';
  }
  function openRoadmapPhase(i){
    const x=pathSteps[i],panel=document.getElementById("roadmap-detail");if(!x||!panel)return;
    const wasOpen=!panel.hidden&&panel.dataset.phase===String(i);
    document.querySelectorAll("[data-roadmap-phase]").forEach(b=>b.setAttribute("aria-expanded",String(!wasOpen&&Number(b.dataset.roadmapPhase)===i)));
    if(wasOpen){panel.hidden=true;return;}
    panel.dataset.phase=String(i);panel.innerHTML='<div class="adventure-preview"><div><small class="eyebrow">STEP '+String(i+1).padStart(2,"0")+' · '+safe(pathStatus(x).label)+'</small><h3>'+safe(x[1])+' · '+safe(x[2])+'</h3><p>'+safe(x[4])+'</p><p class="nepali">'+safe(x[5])+'</p><p><b>How:</b> '+safe(x[6])+'</p><p class="micro">'+(i<pathSteps.length-1?"Next: "+safe(pathSteps[i+1][1]):"Continue at your chosen proficiency level.")+'</p></div><a class="btn" href="'+lessonHref(i)+'" target="_blank" rel="noopener">Open lesson in new tab ↗</a></div>';panel.hidden=false;
    if(typeof panel.scrollIntoView==="function")panel.scrollIntoView({block:"nearest",behavior:"instant"});
  }
  function homePage(){const idx=nextPath(),next=pathSteps[idx],done=pathSteps.slice(0,-1).filter(x=>pathStatus(x).done).length;
    return '<header class="dashboard-heading"><div><div class="eyebrow">YOUR GUIDED LEARNING JOURNEY</div><h1 class="page-heading">Learn Korean from zero.</h1><p class="lead nepali">शून्यबाट क्रमैसँग कोरियन सिकौँ।</p></div></header>'+
    visualRoadmap()+
    '<section class="study-hero"><div><span class="hero-kicker">RECOMMENDED NEXT STEP · '+(idx+1)+'</span><h2>'+safe(next[1])+'</h2><p>'+safe(next[4])+'</p><div class="btn-row"><button class="btn btn-light" data-path-open="'+idx+'">'+(done===0?"Start here":"Continue learning")+' →</button><button class="hero-outline" data-go="progress">My progress</button></div></div><div class="study-glyph" aria-hidden="true">'+safe(next[3])+'</div></section>'+
    '<div class="dashboard-metrics"><article><small>Learning stages studied</small><strong>'+done+' <em>/ 13</em></strong><div class="progress-track"><span style="width:'+done/13*100+'%"></span></div></article><article><small>Hangul letters</small><strong>'+state.alphabetDone.size+' <em>/ 40</em></strong></article><article><small>Study streak</small><strong>'+streak()+' <em>days</em></strong></article></div>'+
    '<div class="section-head"><div><div class="eyebrow">LEARNING ARCHITECTURE</div><h2>What to study, in what order</h2><p>वर्णमाला → अक्षर → शब्द → व्याकरण → वाक्य → संवाद. Open the arrow for a short guide, then enter the lesson.</p></div></div><div class="learning-path">'+pathSteps.map((x,i)=>{const st=pathStatus(x),phase=({0:"01 · Learn the alphabet",5:"02 · Learn to read",8:"03 · Learn to communicate",13:"04 · Prepare for exams"})[i];return (phase?'<h3 class="path-phase">'+phase+'</h3>':'')+'<details class="path-stage '+(i===idx?"path-current":"")+'" '+(i===idx?"open":"")+'><summary><span class="path-step-number">'+String(i+1).padStart(2,"0")+'</span><span class="path-stage-name"><strong>'+safe(x[1])+'</strong><small class="nepali">'+safe(x[2])+'</small></span><span class="path-stage-example korean">'+safe(x[3])+'</span><span class="path-stage-status">'+(st.done?"✓ "+st.label:i===idx?"Next · "+st.label:st.label)+'</span><span class="path-chevron" aria-hidden="true">⌄</span></summary><div class="path-stage-body"><div><b>What to study</b><p>'+safe(x[4])+'</p><p class="nepali">'+safe(x[5])+'</p></div><div><b>How to study</b><p>'+safe(x[6])+'</p><p class="micro">'+(i+1<pathSteps.length?"After this: "+safe(pathSteps[i+1][1]):"Continue at your chosen level.")+'</p></div><button class="btn" data-path-open="'+i+'">'+(st.done?"Review topic":"Open topic")+' →</button></div></details>';}).join("")+'</div>'+
    '<div class="section-head"><div><h2>Practice and reference</h2><p>Extra tools whenever you need help.</p></div></div><div class="path-grid">'+pathCard("01","All 40 letters","Numbered alphabet reference.","letters","View alphabet")+pathCard("02","Syllable builder","Explore letter combinations.","syllables","Build syllables")+pathCard("03","Practice studio","Listening, typing and revision.","lab","Practice now")+pathCard("04","12-week plan","Organize daily study.","plan","View roadmap")+pathCard("05","Flashcards","Recall letters and words.","practice","Review")+pathCard("06","Saved words","Personal vocabulary.","saved","Open saved words")+'</div>';}
  function introPage(){return heading("STEP 01 · परिचय","Start here: what is Hangul?","You do not need any Korean knowledge to start.")+'<section class="classroom-content"><h2>From letters to meaning</h2><p>Hangul (한글) is the Korean writing system. This course introduces 14 basic consonants, 10 basic vowels, 5 tense consonants and 11 compound vowels.</p><p class="nepali">नेपालीमा जस्तै पहिले वर्णमाला सिक्नुहोस्। कोरियनमा व्यञ्जन र स्वर जोडेर एउटा अक्षरको समूह बनाइन्छ।</p><div class="formula korean">ㄴ + ㅏ = 나<small>n + a = na · ना</small></div>'+audioButton("나")+'<div class="formula korean">나 + 무 = 나무<small>namu · tree · रूख</small></div>'+audioButton("나무")+'<p>Unlike Nepali consonants, Korean consonant letters do not automatically contain a vowel. Korean blocks use different layouts. The Nepali comparison is a learning analogy, not an exact sound match.</p><h3>How to study each lesson</h3><ol class="step-list"><li>Read the explanation in English and Nepali.</li><li>Listen to Korean audio and repeat.</li><li>Write the letters or words on paper.</li><li>Try the challenge without looking at the answer.</li><li>Continue when you understand.</li></ol><p class="micro">Pronunciation hints are approximate. Audio depends on your device’s Korean voice.</p></section>';}
  function chartPage(){const cs=[..."ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉ"],vs=[..."ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ"],row=state.chartRow,c=cs[row],vowels=state.chartGroup==="basic"?vs.slice(0,10):vs.slice(10);
    return heading("STEP 06 · अक्षर जोड्ने","Korean Barakhari-style syllable chart","Practice one consonant with every vowel. This chart is inspired by Nepali बार्हखरी, not an official Korean alphabet name.")+'<div class="notice"><b>Example:</b> ㄱ + ㅏ = 가. Vertical vowels go beside the consonant; horizontal vowels go below it. ㅇ is silent at the beginning.</div><div class="tabs"><button class="tab '+(state.chartGroup==="basic"?"active":"")+'" data-chart-group="basic">10 basic vowels</button><button class="tab '+(state.chartGroup==="compound"?"active":"")+'" data-chart-group="compound">11 compound vowels</button></div><div class="builder-choices">'+cs.map((x,i)=>'<button class="builder-key '+(i===row?"selected":"")+'" data-chart-row="'+i+'" aria-pressed="'+(i===row)+'">'+x+'</button>').join("")+'</div><section class="classroom-content chart-focus"><div class="quiz-meta"><span>Consonant '+(row+1)+' / 19</span><span>'+pathStatus(pathSteps[5]).label+'</span></div><h2 class="korean">'+c+' + vowels</h2><div class="chart-syllables">'+vowels.map(v=>{const k=compose(initials.indexOf(c),medials.indexOf(v),0),vl=orderedLetters.find(x=>x.k===v);return '<article><small>'+c+' + '+v+'</small><strong lang="ko">'+k+'</strong><span class="micro">'+safe(vl.enSound)+' · '+safe(vl.npSound)+'</span>'+audioButton(k)+'</article>';}).join("")+'</div><p class="micro">Sound cues describe the vowel. Listen to the whole block for pronunciation.</p><div class="btn-row"><button class="btn btn-outline" data-chart-row="'+(row-1)+'" '+(row===0?"disabled":"")+'>← Previous</button><button class="btn" data-chart-finish="1">'+(state.chartGroup==="basic"?"Practice compound vowels →":row===18?"Finish row →":"Finish row & next →")+'</button></div></section><details class="chart-full"><summary>View full consonant × vowel chart</summary><div class="table-scroll"><table class="word-table"><thead><tr><th>Consonant</th>'+vowels.map(v=>'<th>'+v+'</th>').join("")+'</tr></thead><tbody>'+cs.map(x=>'<tr><th>'+x+'</th>'+vowels.map(v=>{const k=compose(initials.indexOf(x),medials.indexOf(v),0);return '<td><button class="chart-cell" data-audio="'+k+'" aria-label="Listen to '+k+'">'+k+'</button></td>';}).join("")+'</tr>').join("")+'</tbody></table></div></details><div class="path-next"><p>Practice both vowel groups for each consonant.</p><button class="btn btn-outline" data-go="batchim">Next topic: Batchim →</button></div>';}
  function bridgePage(id){const list=window.BEGINNER_BRIDGES[id],a=list[state.bridgeIndex]||list[0],chosen=state.bridgeChoice,correct=chosen===a.answer,word=id==="wordbuild";return heading(word?"STEP 08 · शब्द निर्माण":"STEP 11 · वाक्य निर्माण",word?"From syllables to words":"From words to sentences",word?"Read each syllable separately, then join the sounds.":"Korean often places the verb at the end.")+'<div class="module-list">'+list.map((x,i)=>'<button class="module-row" data-bridge-index="'+i+'"><span class="module-no">'+(i+1)+'</span><span class="module-copy"><strong class="korean">'+safe(x.result)+'</strong><small>'+safe(x.en)+'</small></span><span class="module-status">'+(state.bridgeDone.has(x.id)?"✓ Studied":"Practice")+'</span></button>').join("")+'</div><section class="classroom-content bridge-content"><div class="eyebrow">EXERCISE '+(state.bridgeIndex+1)+' / '+list.length+'</div><div class="bridge-parts">'+a.parts.map(x=>'<div><strong lang="ko">'+safe(x[0])+'</strong><small>'+safe(x[1])+'</small><small class="nepali">'+safe(x[2])+'</small>'+audioButton(x[0])+'</div>').join('<span aria-hidden="true">+</span>')+'</div><div class="classroom-example"><div class="row-example"><strong class="korean">'+safe(a.result)+'</strong>'+audioButton(a.result)+'</div><p>'+safe(a.roman)+'</p><p>English sound: '+safe(a.sound)+'</p><p class="nepali">नेपाली उच्चारण: '+safe(a.npSound)+'</p><p><b>'+safe(a.en)+'</b> · '+safe(a.np)+'</p></div><div class="classroom-rule"><p>'+safe(a.rule)+'</p><p class="nepali">'+safe(a.ruleNp)+'</p></div><h3>Check your understanding</h3><p>'+safe(a.q)+'</p><div class="quiz-options">'+a.options.map((x,i)=>'<button class="quiz-option '+(chosen===i?(correct?"correct":"wrong"):"")+'" data-bridge-answer="'+i+'">'+safe(x)+'</button>').join("")+'</div>'+(chosen!==null?'<p role="status">'+(correct?"Correct! "+safe(a.why):"Try again. Read the example above.")+'</p>':'')+'<button class="btn" data-bridge-finish="'+id+'" '+(!correct?"disabled":"")+'>'+(state.bridgeIndex===list.length-1?"Complete & continue →":"Complete & next exercise →")+'</button></section>';}
  function wordbuildPage(){return bridgePage("wordbuild");}
  function sentencebuildPage(){return bridgePage("sentencebuild");}
  function lessonCards(l){
    if(l.letters)return l.letters.map(k=>{const a=data.letters.find(x=>x.k===k);return {k:a.k,roman:a.roman,enSound:a.enSound,npSound:a.npSound,en:"Example: "+a.example,np:"उदाहरण: "+a.exampleRoman,audio:a.example.split(" / ")[0]}}); 
    if(l.phrases)return l.phrases.map(k=>{const p=data.phrases.find(x=>x.k===k);return {...p,audio:p.k}});
    return l.cards.map(c=>({k:c[0],roman:c[1],enSound:c[2],npSound:c[3],en:c[4],np:c[5],audio:c[0]}));
  }
  function journeyPage(){
    const i=state.journeyLevel,l=journey[i], step=state.journeyStep, cards=lessonCards(l), completed=state.journeyDone.has(i), module=[5,9,10,11,12,13,14,15].indexOf(i)+5, guided=[5,9,10,11,12,13,14,15].includes(i), label=guided?"Module "+module:"Foundation review";
    const crumbs='<div class="lesson-top"><button class="btn btn-outline btn-sm" data-go="home">← All levels</button><span class="tag">'+levelPhase(i)+'</span><span class="micro">'+label+' · '+l.time+' min</span></div>';
    const steps='<div class="lesson-steps">'+["Learn","Practice","Challenge"].map((t,n)=>'<div class="mini-step '+(step===n?'current':step>n?'passed':'')+'"><span>'+(step>n?'✓':n+1)+'</span><b>'+t+'</b></div>').join("")+'</div>';
    let body="";
    if(step===0){
      body='<div class="lesson-story"><span class="story-icon">'+l.emoji+'</span><div><h2>Let’s learn!</h2><p>'+safe(l.intro)+'</p><p class="nepali">'+safe(l.tip)+'</p></div></div>'+
      '<div class="section-head"><div><h2>Listen and repeat</h2><p>Tap each speaker. Say the sound aloud three times.</p></div></div>'+
      '<div class="mini-card-grid">'+cards.map(a=>'<article class="mini-learn-card"><div class="mini-card-top"><strong class="korean" lang="ko">'+safe(a.k)+'</strong>'+audioButton(a.audio)+'</div><span class="roman">'+safe(a.roman)+'</span><div class="mini-sound"><small>English sound</small><b>'+safe(a.enSound)+'</b></div><div class="mini-sound"><small>नेपाली उच्चारण</small><b class="nepali">'+safe(a.npSound)+'</b></div><div class="mini-meaning">'+safe(a.en)+'<br/><span class="nepali">'+safe(a.np)+'</span></div></article>').join("")+'</div>'+
      '<div class="lesson-action"><p>Ready? Try the sounds without looking at the English.</p><button class="btn" data-journey-step="1">Practice now →</button></div>';
    }else if(step===1){
      body='<div class="lesson-story"><span class="story-icon">✍️</span><div><h2>Your practice mission</h2><p>Read each item, say it aloud, then check your memory. Write it on paper if possible.</p><p class="nepali">पहिले आफैं पढ्नुहोस्, अनि उत्तर हेर्नुहोस्।</p></div></div>'+
      '<div class="recall-grid">'+cards.map((a,n)=>'<details class="recall-card"><summary><span class="korean" lang="ko">'+safe(a.k)+'</span><small>Reveal answer +</small></summary><div class="recall-answer"><b>'+safe(a.enSound)+'</b><span class="nepali">'+safe(a.npSound)+'</span><span>'+safe(a.en)+'</span><span class="nepali">'+safe(a.np)+'</span>'+audioButton(a.audio)+'</div></details>').join("")+'</div>'+
      '<div class="lesson-action"><button class="btn btn-outline" data-journey-step="0">← Review</button><button class="btn" data-journey-step="2">🎯 Play challenge →</button></div>';
    }else{
      const [q,np,options,answer]=l.q;
      body='<div class="challenge-panel"><div class="challenge-heading">🎯 MINI CHALLENGE</div><h2>'+safe(q)+'</h2><p class="nepali">'+safe(np)+'</p><div class="challenge-options">'+options.map((o,n)=>'<button class="challenge-option '+(state.journeyAnswered&&n===answer?'correct':'')+'" data-journey-answer="'+n+'" '+(state.journeyCorrect?'disabled':'')+'><span>'+String.fromCharCode(65+n)+'</span>'+safe(o)+'</button>').join("")+'</div><div id="journey-feedback" aria-live="polite">'+(state.journeyAnswered?(state.journeyCorrect?'<div class="challenge-win">🎉 잘했어요! Well done! राम्रो गर्नुभयो! <strong>+10 XP on first completion</strong></div>':'<div class="challenge-retry">Almost! Look at the correct answer and try again. फेरि प्रयास गर्नुहोस्।</div>'):'<p class="muted">Choose the correct answer. You can retry as many times as you need.</p>')+'</div><div class="lesson-action"><button class="btn btn-outline" data-journey-step="1">← Practice again</button>'+(state.journeyCorrect?'<button class="btn btn-green" data-journey-finish="1">'+(completed?'Finish review ✓':'Complete level ✓')+'</button>':'')+'</div></div>';
    }
    return crumbs+'<div class="lesson-title"><span>'+l.emoji+'</span><div><div class="eyebrow">'+label.toUpperCase()+'</div><h1 class="page-heading">'+safe(l.title)+'</h1><p class="nepali">'+safe(l.np)+'</p></div></div><p class="lead">'+safe(l.goal)+'</p>'+steps+body;
  }
  function openLevel(i){
    if(!Number.isInteger(i)||i<0||i>=journey.length)return;
    state.journeyLevel=i;state.journeyStep=0;state.journeyAnswered=false;state.journeyCorrect=false;
    go("journey");
  }
  function finishLevel(){
    if(!state.journeyCorrect)return;
    const i=state.journeyLevel,earned=!state.journeyDone.has(i);
    state.journeyDone.add(i);recordStudy();updateProgress();
    toast(earned?"🎉 Level complete! +10 XP":"✓ Review complete!");
    const next=[5,9,10,11,12,13,14,15].find(n=>n>i);if(next!==undefined)openLevel(next);else go("home");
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

  const orderedLetters=categories.flatMap(c=>data.letters.filter(l=>l.group===c[0]));
  const letterNames={
    "ㄱ":["기역","giyeok","गियक"],"ㄴ":["니은","nieun","निउन"],"ㄷ":["디귿","digeut","दिगुत"],"ㄹ":["리을","rieul","रिउल"],"ㅁ":["미음","mieum","मिउम"],"ㅂ":["비읍","bieup","बिउप"],"ㅅ":["시옷","siot","शिओत"],"ㅇ":["이응","ieung","इउङ"],"ㅈ":["지읒","jieut","जिउत"],"ㅊ":["치읓","chieut","छिउत"],"ㅋ":["키읔","kieuk","खिउक"],"ㅌ":["티읕","tieut","थिउत"],"ㅍ":["피읖","pieup","फिउप"],"ㅎ":["히읗","hieut","हिउत"],
    "ㄲ":["쌍기역","ssanggiyeok","स्साङ्गियक"],"ㄸ":["쌍디귿","ssangdigeut","स्साङ्दिगुत"],"ㅃ":["쌍비읍","ssangbieup","स्साङ्बिउप"],"ㅆ":["쌍시옷","ssangsiot","स्साङ्शिओत"],"ㅉ":["쌍지읒","ssangjieut","स्साङ्जिउत"]
  };
  const strokeMap={
    "ㄱ":["M22 24 H76 V78"],"ㄴ":["M24 22 V76 H78"],"ㄷ":["M22 24 H78","M22 24 V76 H78"],"ㄹ":["M20 20 H76 V43","M20 43 H76","M20 43 V78 H80"],"ㅁ":["M23 20 V78","M23 20 H77 V78","M23 78 H77"],"ㅂ":["M24 18 V79","M76 18 V79","M24 46 H76","M24 79 H76"],"ㅅ":["M52 20 L22 77","M48 29 L80 77"],"ㅇ":["M50 19 C10 19 10 81 50 81 C90 81 90 19 50 19"],"ㅈ":["M22 25 H78","M52 25 L20 80","M47 35 L80 80"],"ㅊ":["M39 14 H61","M22 32 H78","M52 32 L20 82","M48 42 L80 82"],"ㅋ":["M22 22 H76 V80","M22 48 H76"],"ㅌ":["M22 22 H78","M22 47 H78","M22 22 V78 H78"],"ㅍ":["M20 22 H80","M35 22 V78","M65 22 V78","M20 78 H80"],"ㅎ":["M39 12 H61","M20 30 H80","M50 43 C23 43 23 82 50 82 C77 82 77 43 50 43"],
    "ㅏ":["M42 15 V85","M42 50 H76"],"ㅑ":["M40 15 V85","M40 38 H76","M40 62 H76"],"ㅓ":["M25 50 H60","M60 15 V85"],"ㅕ":["M24 38 H61","M24 62 H61","M61 15 V85"],"ㅗ":["M50 23 V65","M16 65 H84"],"ㅛ":["M37 23 V65","M63 23 V65","M16 65 H84"],"ㅜ":["M16 38 H84","M50 38 V80"],"ㅠ":["M16 38 H84","M37 38 V80","M63 38 V80"],"ㅡ":["M16 50 H84"],"ㅣ":["M50 15 V85"]
  };
  const parts={"ㄲ":["ㄱ","ㄱ"],"ㄸ":["ㄷ","ㄷ"],"ㅃ":["ㅂ","ㅂ"],"ㅆ":["ㅅ","ㅅ"],"ㅉ":["ㅈ","ㅈ"],"ㅐ":["ㅏ","ㅣ"],"ㅒ":["ㅑ","ㅣ"],"ㅔ":["ㅓ","ㅣ"],"ㅖ":["ㅕ","ㅣ"],"ㅘ":["ㅗ","ㅏ"],"ㅙ":["ㅗ","ㅐ"],"ㅚ":["ㅗ","ㅣ"],"ㅝ":["ㅜ","ㅓ"],"ㅞ":["ㅜ","ㅔ"],"ㅟ":["ㅜ","ㅣ"],"ㅢ":["ㅡ","ㅣ"]};
  function firstLetter(){const i=orderedLetters.findIndex(a=>!state.alphabetDone.has(a.k));return i<0?0:i;}
  function letterPosition(a){return data.letters.filter(l=>l.group===a.group).findIndex(l=>l.k===a.k)+1;}
  function writingDemo(k){
    const strokes=strokeMap[k];
    if(!strokes)return '<div class="combine-demo"><span class="korean">'+safe(parts[k].join(" + "))+'</span><b>→ '+safe(k)+'</b></div><p class="micro">Practice the component shapes in order, fitting them together into one character. This is a composition guide, not a full stroke-order animation.</p>';
    return '<div class="stroke-grid">'+strokes.map((_,i)=>'<div class="stroke-tile"><svg viewBox="0 0 100 100" role="img" aria-label="Stroke '+(i+1)+'"><path d="M50 8 V92 M8 50 H92" stroke="currentColor" stroke-opacity=".15" stroke-dasharray="3 3" fill="none"/>'+strokes.map((p,j)=>'<path d="'+p+'" fill="none" stroke="'+(j===i?'#5767e8':'currentColor')+'" stroke-opacity="'+(j<=i?'1':'.08')+'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" '+(j===i?'class="animated-stroke" pathLength="1"':'')+'/>').join("")+'</svg><small>Stroke '+(i+1)+'</small></div>').join("")+'</div><p class="micro">Follow the highlighted stroke. Write from the indicated starting shape, generally left to right or top to bottom.</p>';
  }
  function alphabetPage(){
    const i=state.alphabetIndex,a=orderedLetters[i],group=categories.findIndex(c=>c[0]===a.group),pos=letterPosition(a),total=orderedLetters.filter(l=>l.group===a.group).length,name=letterNames[a.k],done=state.alphabetDone.has(a.k);
    const alternatives=orderedLetters.filter(l=>l.group===a.group&&l.k!==a.k&&l.roman!==a.roman);
    const offset=i%Math.max(1,alternatives.length-1);const options=[...alternatives.slice(offset,offset+2).map(l=>l.k)];options.splice(i%3,0,a.k);
    const correct=state.alphabetAnswer===a.k;
    return '<div class="lesson-top"><button class="btn btn-outline btn-sm" data-go="letters">← All 40 letters</button><span class="tag">STEP '+(group+1)+' OF 4</span><span class="micro">Letter '+(i+1)+' / 40</span></div>'+
    '<div class="alphabet-progress"><div><b>'+safe(categories[group][1])+'</b><span>Letter '+pos+' of '+total+' · '+state.alphabetDone.size+'/40 completed</span></div><div class="progress-track"><span style="width:'+state.alphabetDone.size/40*100+'%"></span></div></div>'+
    '<div class="alphabet-hero"><span class="eyebrow">LETTER '+String(pos).padStart(2,"0")+' · '+(done?'✓ COMPLETED':'LEARN ONE LETTER')+'</span><div class="alphabet-glyph korean" lang="ko">'+a.k+'</div>'+
    (name?'<div class="letter-name"><strong lang="ko">'+name[0]+'</strong><span>'+name[1]+' · '+name[2]+'</span>'+audioButton(name[0],"letter name")+'</div>':'<div class="letter-name"><strong>'+safe(a.roman)+'</strong><span>Vowel sound · स्वर</span></div>')+
    '<div class="alphabet-sounds"><div><small>English sound</small><strong>'+safe(a.enSound)+'</strong></div><div><small>नेपाली उच्चारण</small><strong class="nepali">'+safe(a.npSound)+'</strong></div></div>'+
    '<div class="example-listen"><span>🔊 Listen and repeat 3 times · उदाहरण</span><strong class="korean">'+safe(a.example)+'</strong><span>'+safe(a.exampleRoman)+'</span>'+audioButton(a.example.split(" / ")[0],"sample syllable")+'</div></div>'+
    '<section class="alphabet-panel"><h2>✍️ How to write · कसरी लेख्ने?</h2>'+writingDemo(a.k)+'<button class="btn btn-outline btn-sm" data-replay-stroke="1" '+(!strokeMap[a.k]?"hidden":"")+'>↻ Replay writing</button><h3>Try writing it yourself</h3><p class="muted">Copy the letter five times on paper, or draw in the practice box.</p><canvas id="writing-pad" width="640" height="220" aria-label="Freehand letter writing practice"></canvas><div class="btn-row"><button class="btn btn-outline btn-sm" data-clear-pad="1">Clear drawing</button><span class="micro">Free practice — not automatically graded</span></div></section>'+
    '<section class="alphabet-panel"><h2>💡 Remember it</h2><p>Look at the shape <strong class="korean">'+a.k+'</strong>, say <strong>'+safe(a.enSound)+'</strong>, and recall <strong class="nepali">'+safe(a.npSound)+'</strong>. '+(parts[a.k]?'Think of its component shapes: '+parts[a.k].join(" + ")+'.':'Repeat the shape and sound together three times.')+'</p></section>'+
    '<section class="alphabet-panel"><h2>🎯 Quick challenge</h2><p>Which letter uses the romanization <b>'+safe(a.roman)+'</b> in this lesson? <span class="nepali">यो पाठमा दिइएको रोमन अक्षर कुन हो?</span></p><div class="alphabet-options">'+options.map(k=>'<button class="challenge-option '+(state.alphabetAnswer===k?(correct?'correct':'wrong'):'')+'" data-alpha-answer="'+k+'">'+k+'</button>').join("")+'</div><p role="status">'+(state.alphabetAnswer===null?'Choose a letter.':correct?'🎉 Correct! राम्रो गर्नुभयो!':'Try again! फेरि प्रयास गर्नुहोस्।')+'</p></section>'+
    '<div class="lesson-action"><button class="btn btn-outline" data-alpha-index="'+(i-1)+'" '+(i===0?'disabled':'')+'>← Previous letter</button><button class="btn btn-green" data-alpha-finish="1" '+(!correct?'disabled':'')+'>'+(i===39?'Complete alphabet ✓':'Complete & next letter →')+'</button></div><p class="micro">Answer the challenge correctly to mark this letter complete. You can open any letter from the numbered reference.</p>'+
    '<div class="alphabet-index">'+orderedLetters.map((l,n)=>'<button data-alpha-index="'+n+'" class="'+(n===i?'current ':'')+(state.alphabetDone.has(l.k)?'known':'')+'"><small>'+(n+1)+'</small><b>'+l.k+'</b></button>').join("")+'</div>';
  }
  function openAlphabet(i){if(!Number.isInteger(i)||i<0||i>=40)return;state.alphabetIndex=i;state.alphabetAnswer=null;go("alphabet");}
  function initPad(){
    const c=document.getElementById("writing-pad");if(!c)return;
    const ctx=c.getContext("2d");let drawing=false;
    function point(e){const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height];}
    c.addEventListener("pointerdown",e=>{drawing=true;c.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...point(e));ctx.lineWidth=5;ctx.lineCap="round";ctx.strokeStyle=getComputedStyle(document.body).color;});
    c.addEventListener("pointermove",e=>{if(drawing){ctx.lineTo(...point(e));ctx.stroke();}});
    for(const type of ["pointerup","pointercancel","lostpointercapture"])c.addEventListener(type,()=>drawing=false);
  }
  function lettersPage() {
    return heading("HANGUL · NUMBERED ALPHABET", "All 40 Korean letters in order", "Start with Step 1: single consonants. Each category is numbered from its first letter to its last. Click any letter to study it individually.")+
    '<div class="btn-row"><button class="btn" data-alpha-index="'+firstLetter()+'">▶ '+(state.alphabetDone.size?'Continue letters':'Start letter 1 · ㄱ')+'</button><button class="btn btn-outline" data-letter-tab="all">Show all 40</button></div>'+
    '<div class="tabs"><button class="tab '+(state.lettersTab==="all"?"active":"")+'" data-letter-tab="all">All categories</button>'+categories.map(c=>'<button class="tab '+(state.lettersTab===c[0]?"active":"")+'" data-letter-tab="'+c[0]+'">'+safe(c[1])+'</button>').join("")+'</div>'+
    '<div class="toolbar"><span class="count-pill" id="letter-count"></span><input class="search" id="letter-search" type="search" placeholder="Search Korean letter or sound…" aria-label="Search letters"/></div><div id="letter-results"></div>';
  }
  function renderLetterResults(){
    const query=(document.getElementById("letter-search")?.value||"").toLocaleLowerCase().trim();
    let count=0;
    const out=categories.map((c,group)=>{
      if(state.lettersTab!=="all"&&state.lettersTab!==c[0])return "";
      const items=orderedLetters.filter(a=>a.group===c[0]&&[a.k,a.roman,a.enSound,a.npSound,a.example,letterNames[a.k]?.join(" ")].join(" ").toLocaleLowerCase().includes(query));
      count+=items.length;
      if(!items.length)return "";
      return '<section class="alphabet-reference"><div class="section-head"><div><div class="eyebrow">STEP '+(group+1)+'</div><h2>'+safe(c[1].replace(/^\d\.\s/,""))+'</h2><p>'+['एकल व्यञ्जन','एकल स्वर','दोहोरो व्यञ्जन','संयुक्त स्वर'][group]+'</p></div></div>'+
      '<div class="table-scroll"><table class="word-table numbered-table"><thead><tr><th>No.</th><th>Korean</th><th>Name / Roman</th><th>English sound</th><th>नेपाली उच्चारण</th><th>Audio</th><th>Study</th></tr></thead><tbody>'+items.map(a=>'<tr><td><span class="number-chip">'+letterPosition(a)+'</span></td><td class="korean">'+a.k+'</td><td>'+safe(letterNames[a.k]?.[0]||a.roman)+'<div class="micro">'+safe(letterNames[a.k]?.[1]||a.roman)+'</div></td><td>'+safe(a.enSound)+'</td><td class="nepali">'+safe(a.npSound)+'</td><td>'+audioButton(a.example.split(" / ")[0])+'</td><td><button class="btn btn-soft btn-sm" data-alpha-index="'+orderedLetters.indexOf(a)+'">'+(state.alphabetDone.has(a.k)?'✓ Review':'Study →')+'</button></td></tr>').join("")+'</tbody></table></div></section>';
    }).join("");
    document.getElementById("letter-results").innerHTML=out||'<p class="empty-state">No letters found.</p>';
    document.getElementById("letter-count").textContent=count+" letters";
  }

  const initials=[..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"],medials=[..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"],finals=["",..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
  function compose(c,v,t){return String.fromCharCode(0xac00+(c*21+v)*28+t);}
  function builder(){
    const k=compose(state.builderC,state.builderV,state.builderT),c=initials[state.builderC],v=medials[state.builderV],t=finals[state.builderT];
    const choices=(list,kind,selected)=>'<div class="builder-choices">'+list.map((x,i)=>'<button class="builder-key '+(i===selected?'selected':'')+'" aria-pressed="'+(i===selected)+'" data-build-kind="'+kind+'" data-build-index="'+i+'">'+(x||"None")+'</button>').join("")+'</div>';
    return '<section class="builder-panel"><div class="eyebrow">INTERACTIVE TOOL</div><h2>Build a syllable yourself</h2><p>Choose a consonant, a vowel, and optionally a final consonant (받침).</p><div class="builder-equation"><span>'+c+'</span><i>+</i><span>'+v+'</span>'+(t?'<i>+</i><span>'+t+'</span>':'')+'<i>=</i><strong lang="ko">'+k+'</strong>'+audioButton(k)+'</div><div class="builder-note">Listen to the completed syllable. The actual pronunciation of final consonants can change in words.</div><h3>1. Initial consonant · सुरुको व्यञ्जन</h3>'+choices(initials,"C",state.builderC)+'<h3>2. Vowel · स्वर</h3>'+choices(medials,"V",state.builderV)+'<h3>3. Optional final consonant · अन्तिम व्यञ्जन</h3>'+choices(finals,"T",state.builderT)+'</section>';
  }
  function allEntries(){return [...data.words,...data.phrases];}
  function favoriteButton(k){return '<button class="btn btn-outline btn-sm bookmark-button" data-favorite="'+safe(k)+'" aria-pressed="'+state.favorites.has(k)+'">'+(state.favorites.has(k)?'★ Saved':'☆ Save')+'</button>';}
  function savedPage(){const list=allEntries().filter(x=>state.favorites.has(x.k));return heading("PERSONAL LIBRARY","Saved words and phrases","Save useful Korean vocabulary to review later.")+(list.length?'<div class="phrase-grid">'+list.map(x=>phraseCard(x)).join("")+'</div>':'<div class="empty-state"><h2>No saved words yet</h2><p>Use the Save button on vocabulary or phrase cards.</p><button class="btn" data-go="vocabulary">Explore vocabulary →</button></div>');}
  function labItems(){if(state.labMode==="review")return [...data.letters.map(x=>({...x,en:x.roman,np:x.npSound,audio:x.example.split(" / ")[0]})),...allEntries()].filter(x=>state.missed.has(x.k));return data.words;}
  function labPage(){
    const list=labItems(),a=state.labQuestion||list[state.labIndex%Math.max(1,list.length)],typing=state.labMode==="typing",review=state.labMode==="review";
    let body;
    if(!a)body='<div class="empty-state"><h2>No mistakes to review</h2><p>Try listening or typing first. Incorrect answers will appear here.</p></div>';
    else {const others=(a.group?data.letters.map(x=>({...x,en:x.roman,np:x.npSound})):data.words).filter(x=>x.k!==a.k&&x.en!==a.en);const opts=[a,...others.slice((state.labIndex*3)%Math.max(1,others.length-2),(state.labIndex*3)%Math.max(1,others.length-2)+2)].sort((x,y)=>x.en.localeCompare(y.en));const answered=state.labAnswer!==null;const ok=state.labAnswer===true;
      body='<section class="builder-panel lab-panel"><div class="eyebrow">QUESTION '+(state.labIndex%Math.max(1,list.length)+1)+' / '+Math.max(1,list.length)+'</div><h2>'+(typing?'Type the Korean word':review?'Review this word or phrase':'Listen and choose the meaning')+'</h2>'+
      (typing?'<div class="lab-prompt"><strong>'+safe(a.en)+'</strong><span class="nepali">'+safe(a.np)+'</span></div><form id="typing-form"><label for="korean-typing">Your Korean answer</label><input class="search" id="korean-typing" autocomplete="off" lang="ko" value="'+safe(state.labTyped)+'" placeholder="한국어" '+(answered?'disabled':'')+'><button class="btn" type="submit" '+(answered?'disabled':'')+'>Check answer</button></form><p class="micro">Use a Korean keyboard, or tap the sound button for a hint. '+audioButton(a.k)+'</p>':'<div class="lab-audio">'+audioButton(a.audio||a.k,"play question")+'<span>Play Korean audio</span></div><div class="quiz-options">'+opts.map(x=>'<button class="quiz-option '+(answered&&x.k===a.k?'correct':'')+'" data-lab-answer="'+safe(x.k)+'" '+(answered?'disabled':'')+'>'+safe(x.en)+' · '+safe(x.np)+'</button>').join("")+'</div>')+
      (answered?'<div class="notice"><strong>'+(ok?'Correct!':'Review this answer:')+'</strong> '+safe(a.k)+' · '+safe(a.roman)+' · '+safe(a.npSound)+' · '+safe(a.en)+'</div><button class="btn" data-lab-next="1">Next question →</button>':'')+'</section>';}
    return heading("PRACTICE STUDIO","Practice your Korean","Build listening and recall skills. Your incorrect answers are saved for revision.")+'<div class="tabs">'+[["listen","Listening"],["typing","Korean typing"],["review","Review mistakes"]].map(x=>'<button class="tab '+(state.labMode===x[0]?'active':'')+'" data-lab-mode="'+x[0]+'">'+x[1]+'</button>').join("")+'</div>'+body;
  }
  function gradeLab(answer){const list=labItems(),a=list[state.labIndex%Math.max(1,list.length)];if(!a||state.labAnswer!==null)return;state.labQuestion=a;state.labAnswer=answer.normalize("NFC").trim()===a.k; if(state.labAnswer)state.missed.delete(a.k);else state.missed.add(a.k);recordStudy();render("lab");}
  function progressPage(){return heading("MY LEARNING","Your progress","Track completed lessons and review what needs more practice. Progress is saved on this device.")+'<div class="dashboard-metrics"><article><small>Letters completed</small><strong>'+state.alphabetDone.size+'/40</strong></article><article><small>Study streak</small><strong>'+streak()+' days</strong></article><article><small>Practice days</small><strong>'+state.studyDays.size+'</strong></article></div><div class="module-list">'+categories.map(c=>{const l=orderedLetters.filter(a=>a.group===c[0]),n=l.filter(a=>state.alphabetDone.has(a.k)).length;return '<div class="module-row"><span class="module-copy"><strong>'+safe(c[1])+'</strong><small>'+n+' of '+l.length+' complete</small></span><span class="module-status"><span class="progress-track"><span style="width:'+n/l.length*100+'%"></span></span></span></div>'}).join("")+'</div><div class="section-head"><h2>Course and TOPIK progress</h2></div><div class="dashboard-metrics"><article><small>Guided modules</small><strong>'+[5,9,10,11,12,13,14,15].filter(i=>state.journeyDone.has(i)).length+'/8</strong></article><article><small>TOPIK grammar</small><strong>'+state.studyMastered.size+'/'+window.TOPIK_STUDY.lessons.length+'</strong></article><article><small>TOPIK vocabulary</small><strong>'+state.studyVocab.size+'/'+window.TOPIK_STUDY.vocab.length+'</strong></article><article><small>Weekly goals</small><strong>'+state.weeks.size+'/12</strong></article><article><small>Conversations</small><strong>'+state.dialogueDone.size+'/'+window.KOREAN_EXTRA.dialogues.length+'</strong></article><article><small>TOPIK best scores</small><p>Level 1: '+(state.studyBest[1]??"—")+'/10 · Level 2: '+(state.studyBest[2]??"—")+'/10</p></article></div><div class="section-head"><h2>Keep practicing</h2></div><div class="path-grid">'+pathCard("01","Review mistakes",state.missed.size+" items to revisit.","lab","Open studio")+pathCard("02","Saved vocabulary",state.favorites.size+" saved items.","saved","Review saved")+pathCard("03","Study roadmap","Plan your next twelve weeks.","plan","View plan")+'</div>';}
  function syllablesPage() {
    return heading("FOUNDATION · LESSON 02", "How to build Korean syllables",
      "Korean letters are not written in one long line like English. They combine into square syllable blocks.") + builder() +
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
      safe(p.npSound) + '</span></div><div class="bookmark-row">' + favoriteButton(p.k) + '</div></article>';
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
      '</td><td>' + audioButton(w.k) + favoriteButton(w.k) + '</td></tr>').join("") :
      '<tr><td colspan="6" class="empty-state">No matching vocabulary.</td></tr>';
  }
  function grammarPage() {
    return heading("EVERYDAY · LESSON 06", "Easy grammar for beginners",
      "You don't need advanced grammar to start speaking. Begin with six patterns that make short, polite sentences.") +
      '<div class="notice"><strong>Word order:</strong> Korean commonly uses Subject–Object–Verb. English: “I drink water.” Korean: 저는 물을 마셔요. (Literally: I + water + drink.)</div>' +
      '<div class="grammar-syntax"><div><small>SUBJECT / TOPIC</small><strong>저는</strong><span>I · म</span></div><div><small>OBJECT</small><strong>물을</strong><span>water · पानी</span></div><div><small>VERB</small><strong>마셔요</strong><span>drink · पिउँछु</span></div></div><div class="panel-stack grammar-stack">' + data.grammar.map((g,i) =>
      '<article class="lesson-panel"><div class="eyebrow">PATTERN '+String(i+1).padStart(2,"0")+'</div><h3>' + safe(g.title) + '</h3><div class="example-row">' +
      '<strong class="korean" lang="ko">' + safe(g.ex) + '</strong><span class="muted">' +
      safe(g.roman) + '</span>' + audioButton(g.ex) + '</div>' +
      '<p><b>English:</b> ' + safe(g.en) + ' <span class="muted">|</span> <b>नेपाली:</b> <span class="nepali">' +
      safe(g.np) + '</span></p><p><b>English sound:</b> ' + safe(g.enSound) + '<br/><b>नेपाली उच्चारण:</b> <span class="nepali">' + safe(g.npSound) + '</span></p><p>' + safe(g.note) + '</p></article>').join("") + '</div>';
  }
  function flashItems(){return ({letters:orderedLetters,phrases:data.phrases,words:data.words,topik1:window.TOPIK_STUDY.vocab.filter(x=>x.level===1),topik2:window.TOPIK_STUDY.vocab.filter(x=>x.level===2)})[state.flashDeck]||orderedLetters;}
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
      ({letters:"Hangul letters",phrases:"Survival phrases",words:"Daily vocabulary",topik1:"TOPIK 1 vocabulary",topik2:"TOPIK 2 vocabulary"}[state.flashDeck]) + '</span></div>' +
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
      const others = shuffle([...new Set(data.letters.filter(x => x.roman !== l.roman).map(x=>x.roman))]).slice(0,3);
      return {prompt:l.k,audio:l.example.split(" / ")[0],key:l.k,explain:"Letter " + l.k + " = " + l.roman + " · " + l.npSound,answer:l.roman,options:shuffle([l.roman,...others])};
    });
    const phraseItems = shuffle(data.phrases).slice(0,4).map(p => {
      const others = shuffle(data.phrases.filter(x => x.en !== p.en)).slice(0,3).map(x => x.en);
      return {prompt:p.k,audio:p.k,key:p.k,explain:p.en + " · " + p.np,answer:p.en,options:shuffle([p.en,...others])};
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
      '<h2 class="quiz-question korean" lang="ko">' + safe(q.prompt) + ' ' + audioButton(q.audio||q.prompt) + '</h2>' +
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
  function practiceBody(){
    if(state.practiceTab==="quiz")return quizHtml();
    return '<div class="tabs">'+[["letters","40 letters"],["phrases","31 phrases"],["words","Daily vocabulary"],["topik1","TOPIK 1 words"],["topik2","TOPIK 2 words"]].map(([key,label])=>'<button class="tab '+(state.flashDeck===key?"active":"")+'" data-flash-deck="'+key+'">'+label+'</button>').join("")+'</div>'+flashCardHtml();
  }
  function weekLinks(n){const links={1:[["alphabet","Start consonants"]],2:[["letters","Study vowels"]],3:[["letters","Double & compound letters"]],4:[["syllables","Syllables"],["batchim","Batchim"]],5:[["phrases","Greetings"],["topikstudy","Grammar"]],6:[["numbers","Numbers & time"]],7:[["phrases","Food phrases"],["dialogues","Role-play"]],8:[["dialogues","Travel dialogue"]],9:[["dialogues","Conversation practice"]],10:[["topikstudy","Grammar classroom"]],11:[["lab","Listening"]],12:[["dialogues","Real-life scenarios"],["practice","Review quiz"]]};return (links[n]||[]).map(([page,label])=>'<button class="inline-link" data-go="'+page+'">'+label+' →</button>').join("");}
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
      safe(w.task) + '</small><div class="week-links">'+weekLinks(w.number)+'</div></div><input aria-label="Mark week ' + w.number +
      ' complete" type="checkbox" data-week="' + w.number + '"' +
      (state.weeks.has(w.number) ? " checked" : "") + '/></article>').join("") + '</div>').join("") +
      '<div class="tip-card"><strong>🎯 Your graduation challenge</strong><p>Introduce yourself, ask for directions, buy a ticket, order food, explain that you do not understand and ask someone to speak slowly — all in Korean.</p></div>';
  }


  function topikStudyPage(){
    const db=window.TOPIK_STUDY, level=state.studyLevel, lessons=db.lessons.filter(x=>x.level===level), vocab=db.vocab.filter(x=>x.level===level), learned=lessons.filter(x=>state.studyMastered.has(x.id)).length, known=vocab.filter(x=>state.studyVocab.has(x.id)).length;
    const l=lessons[state.studyLesson]||lessons[0];
    const tabs=[["grammar","Grammar lessons"],["vocab","Vocabulary"],["exam","Practice test"]];
    let body="";
    if(state.studyTab==="grammar"){
      const ex=l.example, chosen=state.studyChoice, correct=chosen===l.answer;
      body='<div class="classroom-layout"><aside class="classroom-index"><h3>Grammar sequence</h3>'+lessons.map((x,i)=>'<button class="classroom-nav '+(l.id===x.id?"active":"")+'" data-study-lesson="'+i+'"><span>'+String(i+1).padStart(2,"0")+'</span><span>'+safe(x.pattern)+'</span><b>'+(state.studyMastered.has(x.id)?"✓":"›")+'</b></button>').join("")+'</aside><section class="classroom-content"><div class="eyebrow">LESSON '+(state.studyLesson+1)+' OF '+lessons.length+'</div><h2>'+safe(l.pattern)+'</h2><p class="lead">'+safe(l.title)+'</p><div class="classroom-rule"><b>How to use it</b><p>'+safe(l.en)+'</p><p class="nepali">'+safe(l.np)+'</p></div><div class="classroom-example"><small>EXAMPLE SENTENCE</small><div class="row-example"><strong class="korean" lang="ko">'+safe(ex[0])+'</strong>'+audioButton(ex[0])+'</div><p class="micro">'+safe(ex[1])+'</p><div class="translation-row"><small>English sound</small><span>'+safe(ex[2])+'</span></div><div class="translation-row"><small>नेपाली उच्चारण</small><span class="nepali">'+safe(ex[3])+'</span></div><div class="translation-row"><small>English</small><span>'+safe(ex[4])+'</span></div><div class="translation-row"><small>नेपाली अर्थ</small><span class="nepali">'+safe(ex[5])+'</span></div></div><h3>Check your understanding</h3><p>'+safe(l.q)+'</p><div class="quiz-options">'+l.options.map((o,i)=>'<button class="quiz-option '+(chosen!==null&&i===chosen?(correct?"correct":"wrong"):"")+'" data-study-choice="'+i+'">'+safe(o)+'</button>').join("")+'</div>'+(chosen!==null?'<div role="status" class="notice"><strong>'+(correct?"Correct!":"Try again.")+'</strong> '+(correct?safe(l.why):"Review the rule and choose another answer.")+'</div>':'')+'<div class="lesson-action"><button class="btn btn-outline" data-study-lesson="'+(state.studyLesson-1)+'" '+(state.studyLesson===0?"disabled":"")+'>← Previous</button><button class="btn" data-study-complete="1" '+(!correct?"disabled":"")+'>'+(state.studyLesson===lessons.length-1?"Finish grammar sequence":"Complete & next →")+'</button></div></section></div>';
    }else if(state.studyTab==="vocab"){
      const groups=[...new Set(vocab.map(x=>x.topic))];
      body='<div class="notice">Listen, repeat and cover the meaning to test yourself. Mark words you can remember without looking.</div>'+groups.map(g=>'<section class="study-vocab-group"><h2>'+safe(g)+'</h2><div class="study-vocab-grid">'+vocab.filter(x=>x.topic===g).map(x=>'<article class="study-word"><div class="row-example"><strong class="korean" lang="ko">'+safe(x.k)+'</strong>'+audioButton(x.k)+'</div><div class="micro">'+safe(x.roman)+'</div><div class="study-word-meaning"><b>'+safe(x.en)+'</b><span class="nepali">'+safe(x.np)+'</span></div><div class="translation-row"><small>English sound</small><span>'+safe(x.enSound)+'</span></div><div class="translation-row"><small>नेपाली उच्चारण</small><span>'+safe(x.npSound)+'</span></div><label class="topik-check"><input type="checkbox" data-study-word="'+x.id+'" '+(state.studyVocab.has(x.id)?"checked":"")+'> I remember this word</label></article>').join("")+'</div></section>').join("");
    }else{
      const e=state.studyExam;
      if(!e)body='<section class="classroom-content"><h2>Level '+level+' practice test</h2><p>10 original questions: 5 reading and 5 listening. This is a short learning check, not an official TOPIK mock or score prediction.</p><p class="micro">Listening uses your device’s Korean text-to-speech voice. You can replay audio.</p><button class="btn" data-study-start="1">Start practice test →</button></section>';
      else if(e.finished){const correct=e.questions.filter((q,i)=>e.answers[i]===q.answer).length;body='<section class="classroom-content"><div class="eyebrow">PRACTICE COMPLETE</div><h2>'+correct+' / '+e.questions.length+' correct</h2><p>Review the explanations below. This result does not establish an official TOPIK level.</p><div class="study-review">'+e.questions.map((q,i)=>'<article><b>'+(e.answers[i]===q.answer?"✓":"×")+' Question '+(i+1)+' · '+safe(q.skill)+'</b><p lang="ko">'+safe(q.text)+'</p><p>'+safe(q.prompt)+'</p><p>Your answer: '+safe(q.options[e.answers[i]])+'</p><p><strong>Correct:</strong> '+safe(q.options[q.answer])+' — '+safe(q.why)+'</p>'+audioButton(q.text)+'</article>').join("")+'</div><button class="btn" data-study-start="1">Try again</button></section>';}
      else{const q=e.questions[e.index], answered=e.answers[e.index]!==undefined;body='<section class="classroom-content"><div class="quiz-meta"><span>Question '+(e.index+1)+' / '+e.questions.length+'</span><span>'+safe(q.skill.toUpperCase())+'</span></div><div class="progress-track"><span style="width:'+e.index/e.questions.length*100+'%"></span></div>'+(q.skill==="listening"?'<div class="lab-audio">'+audioButton(q.text,"play listening question")+'<span>Listen to the Korean sentence</span></div>':'<div class="classroom-example"><strong class="korean" lang="ko">'+safe(q.text)+'</strong></div>')+'<h2>'+safe(q.prompt)+'</h2><div class="quiz-options">'+q.options.map((o,i)=>'<button class="quiz-option '+(answered?(i===q.answer?"correct":i===e.answers[e.index]?"wrong":""):"")+'" data-study-exam-answer="'+i+'" '+(answered?"disabled":"")+'>'+safe(o)+'</button>').join("")+'</div>'+(answered?'<div class="notice"><strong>'+safe(q.text)+'</strong><p>'+safe(q.why)+'</p></div><button class="btn" data-study-exam-next="1">'+(e.index===e.questions.length-1?"See result":"Next question →")+'</button>':'')+'</section>';}
    }
    return heading("TOPIK I · CLASSROOM","Learn by level","Study grammar, vocabulary and short reading/listening tests. Korean, English and Nepali are included throughout.")+'<div class="btn-row"><button class="btn btn-outline" data-go="topik">← Level roadmap</button>'+[1,2].map(n=>'<button class="tab '+(n===level?"active":"")+'" data-study-level="'+n+'" aria-pressed="'+(n===level)+'">Level '+n+'</button>').join("")+'</div><div class="dashboard-metrics"><article><small>Grammar mastered</small><strong>'+learned+'/'+lessons.length+'</strong></article><article><small>Vocabulary remembered</small><strong>'+known+'/'+vocab.length+'</strong></article><article><small>Best practice result</small><strong>'+(state.studyBest[level]===undefined?"—":state.studyBest[level]+"/10")+'</strong></article></div><div class="tabs">'+tabs.map(t=>'<button class="tab '+(t[0]===state.studyTab?"active":"")+'" data-study-tab="'+t[0]+'">'+t[1]+'</button>').join("")+'</div>'+body;
  }
  function numbersPage(){
    const sets=window.KOREAN_EXTRA.numbers;
    return heading("FOUNDATION · PRACTICAL NUMBERS","Numbers, dates and time","Korean has two number systems. Learn when to use each before memorizing larger numbers.")+
    '<div class="exercise-grid"><article class="explain-card"><h3>Native Korean · 고유어</h3><p>Use for hours and many counters. Before counters, 하나, 둘, 셋, 넷, 스물 become 한, 두, 세, 네, 스무.</p><p class="nepali">घण्टा र धेरै वस्तु गन्न स्थानीय कोरियन सङ्ख्या प्रयोग हुन्छ।</p></article><article class="explain-card"><h3>Sino-Korean · 한자어</h3><p>Use for minutes, prices, dates, phone numbers and many measurements.</p><p class="nepali">मिनेट, मूल्य, मिति र फोन नम्बरमा प्रायः चिनियाँ मूलका सङ्ख्या प्रयोग हुन्छन्।</p></article></div>'+
    sets.map(g=>'<div class="section-head"><h2>'+safe(g.title)+'</h2></div><div class="table-scroll"><table class="word-table"><thead><tr><th>Number</th><th>Korean</th><th>Romanization</th><th>English sound</th><th>नेपाली उच्चारण</th><th>Audio</th></tr></thead><tbody>'+g.rows.map(x=>'<tr><td>'+safe(x[0])+'</td><td class="korean">'+safe(x[1])+'</td><td>'+safe(x[2])+'</td><td>'+safe(x[3])+'</td><td>'+safe(x[4])+'</td><td>'+audioButton(x[1])+'</td></tr>').join("")+'</tbody></table></div>').join("")+
    '<div class="section-head"><h2>Use numbers in real situations</h2></div><div class="phrase-grid">'+window.KOREAN_EXTRA.numberExamples.map(phraseCard).join("")+'</div><div class="btn-row"><button class="btn" data-go="dialogues">Practice a shopping conversation →</button></div>';
  }
  function dialoguesPage(){
    const scenes=window.KOREAN_EXTRA.dialogues,scene=scenes[state.dialogueIndex],turn=scene.turns[state.dialogueTurn],done=!turn;
    return heading("REAL-LIFE PRACTICE","Conversation simulator","Choose a situation, listen to the other person and select a suitable Korean response. This is guided role-play, not speech recognition.")+
    '<div class="module-list">'+scenes.map((x,i)=>'<button class="module-row" data-dialogue="'+i+'" aria-pressed="'+(i===state.dialogueIndex)+'"><span class="module-no">'+(i+1)+'</span><span class="module-copy"><strong>'+safe(x.title)+'</strong><small>'+safe(x.np)+'</small></span><span class="module-status">'+(state.dialogueDone.has(x.id)?"Completed":x.turns.length+" turns")+'</span><span class="module-arrow">›</span></button>').join("")+'</div>'+
    '<section class="classroom-content dialogue-content"><div class="eyebrow">'+safe(scene.title)+'</div>'+(done?'<h2>Conversation completed!</h2><p>Repeat the dialogue aloud and try a different situation.</p><button class="btn" data-dialogue="'+state.dialogueIndex+'">Practice again</button>':'<div class="quiz-meta"><span>Turn '+(state.dialogueTurn+1)+' / '+scene.turns.length+'</span></div><div class="classroom-example"><small>THE OTHER PERSON</small><div class="row-example"><strong class="korean">'+safe(turn.prompt[0])+'</strong>'+audioButton(turn.prompt[0])+'</div><p>'+safe(turn.prompt[1])+' · '+safe(turn.prompt[2])+'</p></div><h3>Choose your response</h3><div class="quiz-options">'+turn.options.map((x,i)=>'<button class="quiz-option '+(state.dialogueChoice===i?(i===turn.answer?"correct":"wrong"):"")+'" data-dialogue-answer="'+i+'">'+safe(x[0])+'<small class="dialogue-meaning">'+safe(x[1])+' · '+safe(x[2])+'</small></button>').join("")+'</div>'+(state.dialogueChoice!==null?'<div class="notice">'+(state.dialogueChoice===turn.answer?'<strong>Correct!</strong> '+safe(turn.why)+' '+audioButton(turn.options[turn.answer][0]):'Try again. Choose the response that fits the situation.')+'</div>':'')+'<button class="btn" data-dialogue-next="1" '+(state.dialogueChoice!==turn.answer?"disabled":"")+'>Next →</button>')+'</section>';
  }
  function topikPage(){
    const levels=window.TOPIK_LEVELS, l=levels[state.topikLevel-1], done=l.units.filter((_,i)=>state.topikDone.has(l.n+"-"+i)).length;
    const checks=l.check.filter((_,i)=>state.topikDone.has(l.n+"-check-"+i)).length;
    const tick=(key,label)=>'<label class="topik-check"><input type="checkbox" data-topik-check="'+key+'" '+(state.topikDone.has(key)?"checked":"")+'><span>'+safe(label)+'</span></label>';
    return heading("EXAM PREPARATION","TOPIK learning roadmap","Choose your target level. See what to study, how to prepare, and track your own progress.")+
    '<section class="topik-intro"><div><div class="eyebrow">한국어능력시험 · TEST OF PROFICIENCY IN KOREAN</div><h2>From beginner to advanced</h2><p class="nepali">आफ्नो लक्ष्य छान्नुहोस् र स्तरअनुसार अध्ययन गर्नुहोस्।</p><p>TOPIK I covers Levels 1–2; TOPIK II covers Levels 3–6. The level is awarded according to exam scores, not this website’s checklist.</p></div><div class="topik-mark" aria-hidden="true">TOPIK<span>1—6</span></div></section>'+
    '<div class="topik-exams"><article><div class="eyebrow">BEGINNER</div><h3>TOPIK I</h3><p>Listening + reading</p><b>200 points · paper-based</b><small>Levels 1–2</small></article><article><div class="eyebrow">INTERMEDIATE / ADVANCED</div><h3>TOPIK II</h3><p>Listening + reading + writing</p><b>300 points · paper-based</b><small>Levels 3–6</small></article></div>'+
    '<div class="notice"><strong>Exam format:</strong> These score thresholds are for the paper-based test (PBT). Internet-based (IBT) scoring differs. Speaking is a separate assessment. Check the official test website before registration. The study syllabus below is a suggested curriculum, not an official exhaustive list of required words or grammar.</div>'+
    '<div class="section-head"><div><h2>Choose your target level</h2><p>Start at Level 1 if you are new to Korean.</p></div></div><div class="topik-levels">'+levels.map(x=>'<button class="topik-level '+(x.n===l.n?"active":"")+'" data-topik-level="'+x.n+'" aria-pressed="'+(x.n===l.n)+'"><small>TOPIK '+(x.n<=2?"I":"II")+'</small><strong>Level '+x.n+'</strong><span>'+safe(x.title)+'</span><b>'+x.score+'/'+x.max+' minimum</b></button>').join("")+'</div>'+
    (l.n<=2?'<div class="study-launch"><div><b>Start actual Level '+l.n+' lessons</b><p>Grammar, vocabulary and practice questions with explanations.</p></div><button class="btn" data-open-study="'+l.n+'">Open classroom →</button></div>':'')+
    '<section class="topik-detail"><div class="topik-detail-head"><div><div class="eyebrow">LEVEL '+l.n+' · '+(l.n<=2?"BEGINNER":l.n<=4?"INTERMEDIATE":"ADVANCED")+'</div><h2>'+safe(l.title)+'</h2><p class="nepali">'+safe(l.np)+'</p><p>'+safe(l.goal)+'</p><p class="nepali">'+safe(l.goalNp)+'</p></div><div class="topik-score"><small>PBT minimum score</small><strong>'+l.score+'<em>/'+l.max+'</em></strong></div></div><div class="topik-progress"><span>'+done+' / '+l.units.length+' study topics completed</span><div class="progress-track"><span style="width:'+done/l.units.length*100+'%"></span></div></div></section>'+
    '<div class="section-head"><div><h2>01 · What to study</h2><p>Recommended syllabus · अध्ययन विषयहरू</p></div></div><div class="topik-unit-list">'+l.units.map((u,i)=>'<article class="topik-unit"><span class="module-no">'+String(i+1).padStart(2,"0")+'</span><div class="topik-unit-copy"><h3>'+safe(u[0])+'</h3><small class="nepali">'+safe(u[1])+'</small><p>'+safe(u[2])+'</p>'+(u[3]?'<button class="inline-link" data-go="'+u[3]+'">Open related beginner practice →</button>':'<span class="micro">Use external learning resources below.</span>')+'</div>'+tick(l.n+"-"+i,"Studied")+'</article>').join("")+'</div>'+
    '<div class="section-head"><div><h2>02 · Example sentence</h2><p>Listen and compare Korean, English and Nepali.</p></div></div><article class="phrase-card topik-example"><div class="phrase-top"><span class="tag">LEVEL '+l.n+' EXAMPLE</span>'+audioButton(l.example[0])+'</div><h3 class="phrase-ko korean" lang="ko">'+safe(l.example[0])+'</h3><p class="phrase-rom">'+safe(l.example[1])+'</p><div class="translation-row"><small>English sound</small><span>'+safe(l.example[2])+'</span></div><div class="translation-row"><small>नेपाली उच्चारण</small><span class="nepali">'+safe(l.example[3])+'</span></div><div class="translation-row"><small>English</small><span>'+safe(l.example[4])+'</span></div><div class="translation-row"><small>नेपाली अर्थ</small><span class="nepali">'+safe(l.example[5])+'</span></div></article>'+
    '<div class="section-head"><div><h2>03 · Study roadmap</h2><p>Suggested stages. Advance when you are ready, not just when time passes.</p></div></div><div class="topik-road">'+l.road.map((r,i)=>'<article><span class="module-no">'+(i+1)+'</span><div><h3>'+safe(r[0])+'</h3><p>'+safe(r[1])+'</p></div></article>').join("")+'</div>'+
    '<div class="section-head"><div><h2>04 · Readiness checklist</h2><p>Self-assessment only · '+checks+'/'+l.check.length+' checked</p></div></div><div class="topik-checklist">'+l.check.map((x,i)=>tick(l.n+"-check-"+i,x)).join("")+'</div>'+
    '<div class="section-head"><div><h2>Official resources</h2><p>Exam information and additional study materials</p></div></div><div class="topik-resources"><a href="https://www.topik.go.kr/" target="_blank" rel="noopener noreferrer"><b>Official TOPIK website</b><small>Registration, past questions and test formats</small><span>↗</span></a><a href="https://www.studyinkorea.go.kr/mn/plan/examAndKoreanStudy.do" target="_blank" rel="noopener noreferrer"><b>Study in Korea · NIIED</b><small>Language requirements and exam guidance</small><span>↗</span></a><a href="https://www.iksi.or.kr/" target="_blank" rel="noopener noreferrer"><b>Online King Sejong Institute</b><small>Structured Korean language courses</small><span>↗</span></a></div><p class="micro">For current exam rules and cutoffs, consult the official TOPIK website. Advanced lessons are study plans, not complete teaching courses yet. Pronunciation spellings are approximate.</p>';
  }
  function render(section) {
    section = navNames[section] ? section : "home";
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    breadcrumb.textContent = navNames[section];
    document.querySelectorAll("[data-go].nav-item").forEach(el =>
      el.classList.toggle("active", el.dataset.go === section));
    const pages = {
      home: homePage, journey: journeyPage, alphabet: alphabetPage, letters: lettersPage, syllables: syllablesPage, batchim: batchimPage,
      phrases: phrasesPage, vocabulary: vocabularyPage, grammar: grammarPage,
      practice: practicePage, lab:labPage, saved:savedPage, progress:progressPage, plan: planPage, topik:topikPage, topikstudy:topikStudyPage,numbers:numbersPage,dialogues:dialoguesPage,intro:introPage,barakhari:chartPage,wordbuild:wordbuildPage,sentencebuild:sentencebuildPage
    };
    main.innerHTML = (section==="home"?"":'<button class="inline-link path-back" data-go="home">← Learning path</button>') + pages[section]() + (["intro","barakhari","wordbuild","sentencebuild"].includes(section)?"":completion(section)) + pathFooter(section);
    main.dataset.page=section; document.title=navNames[section]+" | Korean Sathi";
    document.querySelectorAll(".nav-item").forEach(el=>{if(el.dataset.go===section)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");});
    if (section === "letters") renderLetterResults();
    if (section === "alphabet") initPad();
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
    const gd=e.target.closest("[data-guide-action]");if(gd){const action=gd.dataset.guideAction;if(action==="open")openWelcomeGuide();else if(action==="skip"||action==="start")closeWelcomeGuide(action==="start");else if(action==="next"||action==="back"){state.guideStep=Math.min(3,Math.max(0,state.guideStep+(action==="next"?1:-1)));renderGuide();const d=document.getElementById("welcome-guide");const b=d&&typeof d.querySelector==="function"?d.querySelector('[data-guide-action="next"],[data-guide-action="start"]'):null;if(b)b.focus();}return;}
    const rp=e.target.closest("[data-roadmap-phase]");if(rp){openRoadmapPhase(Number(rp.dataset.roadmapPhase));return;}
    const po=e.target.closest("[data-path-open]");if(po){pathOpen(Number(po.dataset.pathOpen));return;}
    const pf=e.target.closest("[data-path-finish]");if(pf){const i=Number(pf.dataset.pathFinish);if(pathSteps[i]){state.pathDone.add(pathSteps[i][0]);recordStudy();pathOpen(i+1);}return;}
    const cr=e.target.closest("[data-chart-row]");if(cr){const n=Number(cr.dataset.chartRow);if(n>=0&&n<19){state.chartRow=n;state.chartGroup="basic";render("barakhari");}return;}
    const cg=e.target.closest("[data-chart-group]");if(cg){state.chartGroup=cg.dataset.chartGroup;render("barakhari");return;}
    if(e.target.closest("[data-chart-finish]")){state.chartDone.add(state.chartRow+"-"+state.chartGroup);recordStudy();if(state.chartGroup==="basic"){state.chartGroup="compound";render("barakhari");}else if(state.chartRow<18){state.chartRow++;state.chartGroup="basic";render("barakhari");}else go("batchim");return;}
    const bi=e.target.closest("[data-bridge-index]");if(bi){state.bridgeIndex=Number(bi.dataset.bridgeIndex);state.bridgeChoice=null;render(main.dataset.page);return;}
    const ba=e.target.closest("[data-bridge-answer]");if(ba){state.bridgeChoice=Number(ba.dataset.bridgeAnswer);render(main.dataset.page);return;}
    const bf=e.target.closest("[data-bridge-finish]");if(bf){const id=bf.dataset.bridgeFinish,list=window.BEGINNER_BRIDGES[id],a=list[state.bridgeIndex];if(a&&state.bridgeChoice===a.answer){state.bridgeDone.add(a.id);recordStudy();state.bridgeChoice=null;if(state.bridgeIndex<list.length-1){state.bridgeIndex++;render(id);}else pathOpen(pathSteps.findIndex(x=>x[0]===id)+1);}return;}
    const os=e.target.closest("[data-open-study]");if(os){state.studyLevel=Number(os.dataset.openStudy);state.studyLesson=0;state.studyChoice=null;state.studyTab="grammar";state.studyExam=null;go("topikstudy");return;}
    const sl=e.target.closest("[data-study-level]");if(sl){state.studyLevel=Number(sl.dataset.studyLevel);state.studyLesson=0;state.studyChoice=null;state.studyExam=null;render("topikstudy");return;}
    const st=e.target.closest("[data-study-tab]");if(st){state.studyTab=st.dataset.studyTab;render("topikstudy");return;}
    const sn=e.target.closest("[data-study-lesson]");if(sn){const n=Number(sn.dataset.studyLesson);if(n>=0&&n<window.TOPIK_STUDY.lessons.filter(x=>x.level===state.studyLevel).length){state.studyLesson=n;state.studyChoice=null;render("topikstudy");}return;}
    const sc=e.target.closest("[data-study-choice]");if(sc){state.studyChoice=Number(sc.dataset.studyChoice);render("topikstudy");return;}
    if(e.target.closest("[data-study-complete]")){const list=window.TOPIK_STUDY.lessons.filter(x=>x.level===state.studyLevel),l=list[state.studyLesson];if(l&&state.studyChoice===l.answer){state.studyMastered.add(l.id);recordStudy();if(state.studyLesson<list.length-1){state.studyLesson++;state.studyChoice=null;}else state.studyTab="vocab";render("topikstudy");}return;}
    if(e.target.closest("[data-study-start]")){state.studyExam={questions:window.TOPIK_STUDY.questions.filter(x=>x.level===state.studyLevel),index:0,answers:[],finished:false};render("topikstudy");return;}
    const sea=e.target.closest("[data-study-exam-answer]");if(sea&&state.studyExam){const ex=state.studyExam;if(ex.answers[ex.index]===undefined){ex.answers[ex.index]=Number(sea.dataset.studyExamAnswer);render("topikstudy");}return;}
    if(e.target.closest("[data-study-exam-next]")&&state.studyExam){const ex=state.studyExam;if(ex.answers[ex.index]!==undefined){if(ex.index===ex.questions.length-1){ex.finished=true;const score=ex.questions.filter((q,i)=>ex.answers[i]===q.answer).length;state.studyBest[state.studyLevel]=Math.max(state.studyBest[state.studyLevel]||0,score);recordStudy();}else ex.index++;render("topikstudy");}return;}
    const ds=e.target.closest("[data-dialogue]");if(ds){state.dialogueIndex=Number(ds.dataset.dialogue);state.dialogueTurn=0;state.dialogueChoice=null;render("dialogues");return;}
    const dc=e.target.closest("[data-dialogue-answer]");if(dc){state.dialogueChoice=Number(dc.dataset.dialogueAnswer);render("dialogues");return;}
    if(e.target.closest("[data-dialogue-next]")){const scene=window.KOREAN_EXTRA.dialogues[state.dialogueIndex],turn=scene.turns[state.dialogueTurn];if(turn&&state.dialogueChoice===turn.answer){state.dialogueTurn++;state.dialogueChoice=null;if(state.dialogueTurn===scene.turns.length){state.dialogueDone.add(scene.id);recordStudy();}render("dialogues");}return;}
    const tl=e.target.closest("[data-topik-level]");if(tl){state.topikLevel=Number(tl.dataset.topikLevel);persist();render("topik");return;}
    const build=e.target.closest("[data-build-kind]");if(build){state["builder"+build.dataset.buildKind]=Number(build.dataset.buildIndex);const panel=document.querySelector(".builder-panel");if(panel)panel.outerHTML=builder();return;}
    const fav=e.target.closest("[data-favorite]");if(fav){const k=fav.dataset.favorite;if(state.favorites.has(k))state.favorites.delete(k);else state.favorites.add(k);persist();if(location.hash==="#saved")render("saved");else{fav.textContent=state.favorites.has(k)?"★ Saved":"☆ Save";fav.setAttribute("aria-pressed",String(state.favorites.has(k)));}return;}
    const mode=e.target.closest("[data-lab-mode]");if(mode){state.labMode=mode.dataset.labMode;state.labIndex=0;state.labQuestion=null;state.labAnswer=null;state.labTyped="";render("lab");return;}
    const la=e.target.closest("[data-lab-answer]");if(la){gradeLab(la.dataset.labAnswer);return;}
    if(e.target.closest("[data-lab-next]")){if(state.labMode!=="review"||!state.labAnswer)state.labIndex++;state.labQuestion=null;state.labAnswer=null;state.labTyped="";render("lab");return;}
    const alpha=e.target.closest("[data-alpha-index]");
    if(alpha){openAlphabet(Number(alpha.dataset.alphaIndex));return;}
    const ans=e.target.closest("[data-alpha-answer]");
    if(ans){state.alphabetAnswer=ans.dataset.alphaAnswer;if(state.alphabetAnswer!==orderedLetters[state.alphabetIndex].k){state.missed.add(orderedLetters[state.alphabetIndex].k);persist();}const old=document.querySelector(".alphabet-options");if(old){old.querySelectorAll("button").forEach(b=>{b.classList.toggle("correct",b.dataset.alphaAnswer===state.alphabetAnswer&&state.alphabetAnswer===orderedLetters[state.alphabetIndex].k);b.classList.toggle("wrong",b.dataset.alphaAnswer===state.alphabetAnswer&&state.alphabetAnswer!==orderedLetters[state.alphabetIndex].k);});const ok=state.alphabetAnswer===orderedLetters[state.alphabetIndex].k;old.nextElementSibling.textContent=ok?"🎉 Correct! राम्रो गर्नुभयो!":"Try again! फेरि प्रयास गर्नुहोस्।";document.querySelector("[data-alpha-finish]").disabled=!ok;}return;}
    if(e.target.closest("[data-alpha-finish]")){const i=state.alphabetIndex,a=orderedLetters[i];if(state.alphabetAnswer!==a.k)return;const fresh=!state.alphabetDone.has(a.k);state.alphabetDone.add(a.k);recordStudy();toast(fresh?"🎉 Letter complete! +10 XP":"✓ Letter reviewed");if(i<39)openAlphabet(i+1);else pathOpen(5);return;}
    if(e.target.closest("[data-clear-pad]")){const c=document.getElementById("writing-pad");if(c)c.getContext("2d").clearRect(0,0,c.width,c.height);return;}
    if(e.target.closest("[data-replay-stroke]")){document.querySelectorAll(".animated-stroke").forEach(p=>{p.style.animation="none";p.getBoundingClientRect();p.style.animation="";});return;}
    const level=e.target.closest("[data-level]");
    if(level){openLevel(Number(level.dataset.level));return;}
    const js=e.target.closest("[data-journey-step]");
    if(js){state.journeyStep=Number(js.dataset.journeyStep);state.journeyAnswered=false;state.journeyCorrect=false;render("journey");return;}
    const ja=e.target.closest("[data-journey-answer]");
    if(ja&&!state.journeyCorrect){state.journeyAnswered=true;state.journeyCorrect=Number(ja.dataset.journeyAnswer)===journey[state.journeyLevel].q[3];render("journey");return;}
    if(e.target.closest("[data-journey-finish]")){finishLevel();return;}
    const nav = e.target.closest("[data-go]");
    if (nav) { if(nav.dataset.go==="alphabet"){pathOpen(nextPath());}else if(nav.dataset.go==="journey")openLevel(firstUnfinished());else go(nav.dataset.go); return; }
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
      if (answer === q.answer) state.quizScore++; else if(q.key)state.missed.add(q.key); recordStudy();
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
  document.addEventListener("submit",e=>{if(e.target.id==="typing-form"){e.preventDefault();state.labTyped=document.getElementById("korean-typing").value;gradeLab(state.labTyped);}});
  document.addEventListener("input", e => {
    if (e.target.id === "letter-search") renderLetterResults();
    if (e.target.id === "phrase-search") renderPhrases();
    if (e.target.id === "word-search") renderWords();
  });
  document.addEventListener("change", e => {
    if(e.target.matches("[data-study-word]")){const k=e.target.dataset.studyWord;if(e.target.checked)state.studyVocab.add(k);else state.studyVocab.delete(k);recordStudy();const y=window.scrollY;render("topikstudy");window.scrollTo({top:y,behavior:"instant"});return;}
    if(e.target.matches("[data-topik-check]")){const key=e.target.dataset.topikCheck;if(e.target.checked)state.topikDone.add(key);else state.topikDone.delete(key);persist();const y=window.scrollY;render("topik");window.scrollTo({top:y,behavior:"instant"});return;}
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
  state.alphabetIndex=firstLetter();
  state.journeyLevel=firstUnfinished();
  const requestedLesson=new URLSearchParams(location.search||"").get("lesson");
  const requestedIndex=requestedLesson===null?-1:Number(requestedLesson)-1;
  if(Number.isInteger(requestedIndex)&&requestedIndex>=0&&requestedIndex<pathSteps.length&&location.hash==="#"+(categories.some(c=>c[0]===pathSteps[requestedIndex][0])?"alphabet":pathSteps[requestedIndex][0]))pathOpen(requestedIndex);
  else render(location.hash.slice(1) || "home");
  const welcomeDialog=document.getElementById("welcome-guide");
  if(welcomeDialog){welcomeDialog.addEventListener("cancel",e=>{e.preventDefault();closeWelcomeGuide(false);});}
  if(main.dataset.page==="home"&&!state.welcomeSeen)openWelcomeGuide();
  window.addEventListener("storage", e=>{
    if(e.key!=="korean-sathi-v1"||!e.newValue)return;
    try{const latest=JSON.parse(e.newValue);if(latest.welcomeSeen)state.welcomeSeen=true;for(const key of ["pathDone","chartDone","bridgeDone","dialogueDone","studyMastered","studyVocab","topikDone","favorites","missed","studyDays","alphabetDone","journeyDone","complete","weeks"])if(Array.isArray(latest[key]))state[key]=new Set(latest[key]);if(latest.studyBest&&typeof latest.studyBest==="object")state.studyBest=latest.studyBest;
      if(main.dataset.page==="home"||main.dataset.page==="progress"){const y=window.scrollY;render(main.dataset.page);window.scrollTo({top:y||0,behavior:"instant"});}else updateProgress();
    }catch{/* Ignore invalid storage data. */}
  });
})();