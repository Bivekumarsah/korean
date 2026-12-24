/* Supplemental beginner number systems and original guided conversations. */
window.KOREAN_EXTRA = {
  "numbers": [
    {
      "title": "Native Korean · 1–10",
      "rows": [
        [
          1,
          "하나",
          "hana",
          "ha-na",
          "हाना"
        ],
        [
          2,
          "둘",
          "dul",
          "dool",
          "दुल"
        ],
        [
          3,
          "셋",
          "set",
          "set",
          "सेत्"
        ],
        [
          4,
          "넷",
          "net",
          "net",
          "नेत्"
        ],
        [
          5,
          "다섯",
          "daseot",
          "da-sut",
          "दासोत्"
        ],
        [
          6,
          "여섯",
          "yeoseot",
          "yuh-sut",
          "योसोत्"
        ],
        [
          7,
          "일곱",
          "ilgop",
          "il-gop",
          "इल्गोप्"
        ],
        [
          8,
          "여덟",
          "yeodeol",
          "yuh-dul",
          "योदल्"
        ],
        [
          9,
          "아홉",
          "ahop",
          "a-hop",
          "आहोप्"
        ],
        [
          10,
          "열",
          "yeol",
          "yul",
          "योल्"
        ],
        [
          20,
          "스물",
          "seumul",
          "seu-mool",
          "सुमुल"
        ],
        [
          30,
          "서른",
          "seoreun",
          "suh-reun",
          "सोरुन"
        ],
        [
          40,
          "마흔",
          "maheun",
          "ma-heun",
          "माहुन"
        ],
        [
          50,
          "쉰",
          "swin",
          "shween",
          "श्विन"
        ],
        [
          60,
          "예순",
          "yesun",
          "yeh-soon",
          "येसुन"
        ],
        [
          70,
          "일흔",
          "ilheun",
          "il-heun",
          "इल्हुन"
        ],
        [
          80,
          "여든",
          "yeodeun",
          "yuh-deun",
          "योदुन"
        ],
        [
          90,
          "아흔",
          "aheun",
          "a-heun",
          "आहुन"
        ]
      ]
    },
    {
      "title": "Sino-Korean · 0–10 and larger units",
      "rows": [
        [
          0,
          "영",
          "yeong",
          "yung",
          "योङ"
        ],
        [
          1,
          "일",
          "il",
          "il",
          "इल्"
        ],
        [
          2,
          "이",
          "i",
          "ee",
          "इ"
        ],
        [
          3,
          "삼",
          "sam",
          "sam",
          "साम्"
        ],
        [
          4,
          "사",
          "sa",
          "sa",
          "सा"
        ],
        [
          5,
          "오",
          "o",
          "oh",
          "ओ"
        ],
        [
          6,
          "육",
          "yuk",
          "yook",
          "युक्"
        ],
        [
          7,
          "칠",
          "chil",
          "chil",
          "छिल्"
        ],
        [
          8,
          "팔",
          "pal",
          "pal",
          "पाल्"
        ],
        [
          9,
          "구",
          "gu",
          "goo",
          "गु"
        ],
        [
          10,
          "십",
          "sip",
          "ship",
          "शिप्"
        ],
        [
          100,
          "백",
          "baek",
          "baek",
          "बेक्"
        ],
        [
          1000,
          "천",
          "cheon",
          "chun",
          "छोन"
        ],
        [
          10000,
          "만",
          "man",
          "man",
          "मान"
        ]
      ]
    }
  ],
  "numberExamples": [
    {
      "topic": "numbers",
      "k": "두 개 주세요.",
      "roman": "du gae juseyo",
      "enSound": "doo geh joo-seh-yo",
      "npSound": "दु गे जुसेयो",
      "en": "Two, please.",
      "np": "दुई वटा दिनुहोस्।"
    },
    {
      "topic": "numbers",
      "k": "세 시 십 분이에요.",
      "roman": "se si sip bun-ieyo",
      "enSound": "seh shee ship boon-ee-eh-yo",
      "npSound": "से शि शिप् बुनिएयो",
      "en": "It is 3:10.",
      "np": "तीन बजेर दस मिनेट भएको छ।"
    },
    {
      "topic": "numbers",
      "k": "오천 원이에요.",
      "roman": "ocheon won-ieyo",
      "enSound": "oh-chun won-ee-eh-yo",
      "npSound": "ओछोन वनिएयो",
      "en": "It costs 5,000 won.",
      "np": "पाँच हजार वन पर्छ।"
    },
    {
      "topic": "numbers",
      "k": "삼월 십일일이에요.",
      "roman": "samwol sibilirieyo",
      "enSound": "sam-wol shi-bil-ee-ree-eh-yo",
      "npSound": "साम्वोल शिबिलिरिएयो",
      "en": "It is March 11.",
      "np": "मार्च ११ हो।"
    }
  ],
  "dialogues": [
    {
      "id": "airport",
      "title": "At the airport",
      "np": "विमानस्थलमा",
      "turns": [
        {
          "prompt": [
            "여권을 보여 주세요.",
            "Please show your passport.",
            "कृपया राहदानी देखाउनुहोस्।"
          ],
          "options": [
            [
              "물 주세요.",
              "Water, please.",
              "पानी दिनुहोस्।"
            ],
            [
              "여기 있습니다.",
              "Here it is.",
              "यहाँ छ।"
            ],
            [
              "안녕히 가세요.",
              "Goodbye.",
              "बिदा हुनुहोस्।"
            ]
          ],
          "answer": 1,
          "why": "여기 있습니다 is a polite way to hand something over."
        },
        {
          "prompt": [
            "한국에 왜 왔어요?",
            "Why did you come to Korea?",
            "कोरिया किन आउनुभयो?"
          ],
          "options": [
            [
              "공부하러 왔어요.",
              "I came to study.",
              "पढ्न आएको हुँ।"
            ],
            [
              "지금 세 시예요.",
              "It is three o'clock.",
              "तीन बजेको छ।"
            ],
            [
              "비싸요.",
              "It is expensive.",
              "महँगो छ।"
            ]
          ],
          "answer": 0,
          "why": "-러 왔어요 expresses purpose of coming."
        }
      ]
    },
    {
      "id": "university",
      "title": "At university",
      "np": "विश्वविद्यालयमा",
      "turns": [
        {
          "prompt": [
            "어느 나라에서 왔어요?",
            "Which country are you from?",
            "कुन देशबाट आउनुभयो?"
          ],
          "options": [
            [
              "학생이에요.",
              "I am a student.",
              "म विद्यार्थी हुँ।"
            ],
            [
              "네팔에서 왔어요.",
              "I came from Nepal.",
              "नेपालबाट आएको हुँ।"
            ],
            [
              "책이에요.",
              "It is a book.",
              "यो किताब हो।"
            ]
          ],
          "answer": 1,
          "why": "에서 왔어요 indicates origin."
        },
        {
          "prompt": [
            "이해했어요?",
            "Did you understand?",
            "बुझ्नुभयो?"
          ],
          "options": [
            [
              "다시 설명해 주세요.",
              "Please explain again.",
              "फेरि बुझाइदिनुहोस्।"
            ],
            [
              "두 개 주세요.",
              "Two please.",
              "दुई वटा दिनुहोस्।"
            ],
            [
              "잘 먹겠습니다.",
              "Thank you for the meal.",
              "खानाको लागि धन्यवाद।"
            ]
          ],
          "answer": 0,
          "why": "Use this when you need another explanation."
        }
      ]
    },
    {
      "id": "dorm",
      "title": "At the dormitory",
      "np": "छात्रावासमा",
      "turns": [
        {
          "prompt": [
            "무엇을 도와드릴까요?",
            "How can I help you?",
            "के सहयोग गरूँ?"
          ],
          "options": [
            [
              "방 열쇠가 필요해요.",
              "I need the room key.",
              "कोठाको साँचो चाहिन्छ।"
            ],
            [
              "맛있어요.",
              "It is delicious.",
              "मिठो छ।"
            ],
            [
              "일요일이에요.",
              "It is Sunday.",
              "आइतबार हो।"
            ]
          ],
          "answer": 0,
          "why": "필요해요 means need."
        },
        {
          "prompt": [
            "방 번호가 뭐예요?",
            "What is your room number?",
            "कोठा नम्बर कति हो?"
          ],
          "options": [
            [
              "네팔 사람이에요.",
              "I am Nepali.",
              "म नेपाली हुँ।"
            ],
            [
              "이백삼 호예요.",
              "It is room 203.",
              "कोठा २०३ हो।"
            ],
            [
              "사과 주세요.",
              "Apple please.",
              "स्याउ दिनुहोस्।"
            ]
          ],
          "answer": 1,
          "why": "호 is used for room numbers."
        }
      ]
    },
    {
      "id": "shopping",
      "title": "Shopping",
      "np": "किनमेल",
      "turns": [
        {
          "prompt": [
            "무엇을 찾으세요?",
            "What are you looking for?",
            "के खोज्दै हुनुहुन्छ?"
          ],
          "options": [
            [
              "가방을 찾고 있어요.",
              "I am looking for a bag.",
              "झोला खोज्दै छु।"
            ],
            [
              "학교에 가요.",
              "I go to school.",
              "विद्यालय जान्छु।"
            ],
            [
              "잘 자요.",
              "Sleep well.",
              "राम्ररी सुत्नुहोस्।"
            ]
          ],
          "answer": 0,
          "why": "찾고 있어요 means looking for."
        },
        {
          "prompt": [
            "이 가방은 만 원이에요.",
            "This bag is 10,000 won.",
            "यो झोला दस हजार वन हो।"
          ],
          "options": [
            [
              "어디에서 왔어요?",
              "Where are you from?",
              "कहाँबाट आउनुभयो?"
            ],
            [
              "카드로 계산할게요.",
              "I will pay by card.",
              "कार्डबाट तिर्छु।"
            ],
            [
              "병원이 어디예요?",
              "Where is the hospital?",
              "अस्पताल कहाँ छ?"
            ]
          ],
          "answer": 1,
          "why": "카드로 means by card."
        }
      ]
    },
    {
      "id": "restaurant",
      "title": "Ordering food",
      "np": "खाना अर्डर",
      "turns": [
        {
          "prompt": [
            "주문하시겠어요?",
            "Would you like to order?",
            "अर्डर गर्नुहुन्छ?"
          ],
          "options": [
            [
              "기차역이에요.",
              "It is a station.",
              "रेल स्टेसन हो।"
            ],
            [
              "비빔밥 하나 주세요.",
              "One bibimbap, please.",
              "एक बिबिम्बाप दिनुहोस्।"
            ],
            [
              "내일 만나요.",
              "See you tomorrow.",
              "भोलि भेटौँ।"
            ]
          ],
          "answer": 1,
          "why": "하나 counts one item."
        },
        {
          "prompt": [
            "더 필요한 것이 있어요?",
            "Do you need anything else?",
            "अरू केही चाहिन्छ?"
          ],
          "options": [
            [
              "물도 주세요.",
              "Water too, please.",
              "पानी पनि दिनुहोस्।"
            ],
            [
              "학교예요.",
              "It is a school.",
              "विद्यालय हो।"
            ],
            [
              "열 시예요.",
              "It is ten o'clock.",
              "दस बजेको छ।"
            ]
          ],
          "answer": 0,
          "why": "도 adds the meaning too."
        }
      ]
    },
    {
      "id": "transport",
      "title": "Taking a bus",
      "np": "बस यात्रा",
      "turns": [
        {
          "prompt": [
            "어디로 가세요?",
            "Where are you going?",
            "कहाँ जानुहुन्छ?"
          ],
          "options": [
            [
              "공항으로 가요.",
              "I am going to the airport.",
              "विमानस्थल जाँदै छु।"
            ],
            [
              "우유를 마셔요.",
              "I drink milk.",
              "दूध पिउँछु।"
            ],
            [
              "저는 학생이에요.",
              "I am a student.",
              "म विद्यार्थी हुँ।"
            ]
          ],
          "answer": 0,
          "why": "으로 marks direction here."
        },
        {
          "prompt": [
            "다음 정류장은 시청입니다.",
            "The next stop is city hall.",
            "अर्को बिसौनी नगर कार्यालय हो।"
          ],
          "options": [
            [
              "밥 주세요.",
              "Rice please.",
              "भात दिनुहोस्।"
            ],
            [
              "다음 정류장에서 내릴게요.",
              "I will get off at the next stop.",
              "अर्को बिसौनीमा ओर्लिन्छु।"
            ],
            [
              "오늘은 월요일이에요.",
              "Today is Monday.",
              "आज सोमबार हो।"
            ]
          ],
          "answer": 1,
          "why": "내리다 means get off."
        }
      ]
    },
    {
      "id": "work",
      "title": "At a workplace",
      "np": "कार्यस्थलमा",
      "turns": [
        {
          "prompt": [
            "오늘 몇 시에 시작해요?",
            "What time do you start today?",
            "आज कति बजे सुरु गर्नुहुन्छ?"
          ],
          "options": [
            [
              "아홉 시에 시작해요.",
              "I start at nine.",
              "नौ बजे सुरु गर्छु।"
            ],
            [
              "한국어를 배워요.",
              "I learn Korean.",
              "कोरियन सिक्छु।"
            ],
            [
              "저기 있어요.",
              "It is over there.",
              "त्यहाँ छ।"
            ]
          ],
          "answer": 0,
          "why": "아홉 시 means nine o'clock."
        },
        {
          "prompt": [
            "이 일을 할 수 있어요?",
            "Can you do this task?",
            "यो काम गर्न सक्नुहुन्छ?"
          ],
          "options": [
            [
              "만 원이에요.",
              "It is 10,000 won.",
              "दस हजार वन हो।"
            ],
            [
              "네, 할 수 있어요.",
              "Yes, I can.",
              "हो, सक्छु।"
            ],
            [
              "안녕히 주무세요.",
              "Good night.",
              "शुभरात्रि।"
            ]
          ],
          "answer": 1,
          "why": "할 수 있어요 expresses ability."
        }
      ]
    },
    {
      "id": "clinic",
      "title": "At the clinic",
      "np": "अस्पतालमा",
      "turns": [
        {
          "prompt": [
            "어디가 아프세요?",
            "Where does it hurt?",
            "कहाँ दुख्छ?"
          ],
          "options": [
            [
              "머리가 아파요.",
              "My head hurts.",
              "टाउको दुख्छ।"
            ],
            [
              "카드 있어요.",
              "I have a card.",
              "कार्ड छ।"
            ],
            [
              "버스를 타요.",
              "I take the bus.",
              "बस चढ्छु।"
            ]
          ],
          "answer": 0,
          "why": "아파요 describes pain or illness."
        },
        {
          "prompt": [
            "언제부터 아팠어요?",
            "Since when have you felt sick?",
            "कहिलेदेखि बिरामी हुनुहुन्छ?"
          ],
          "options": [
            [
              "물 주세요.",
              "Water please.",
              "पानी दिनुहोस्।"
            ],
            [
              "어제부터 아팠어요.",
              "Since yesterday.",
              "हिजोदेखि बिरामी छु।"
            ],
            [
              "학교에 가요.",
              "I go to school.",
              "विद्यालय जान्छु।"
            ]
          ],
          "answer": 1,
          "why": "부터 means since or from."
        }
      ]
    }
  ]
};
