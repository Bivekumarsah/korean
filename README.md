# Korean Sathi · कोरियन सिक्ने साथी 🇳🇵 🇰🇷

A **free, beginner-friendly Korean learning website** designed especially for Nepali-speaking learners. Study Korean in **Korean + English + Nepali**, with romanization, English-style sound hints, Nepali-script pronunciation guides, and Korean text-to-speech.

**Try the app:** after GitHub Pages is enabled, it can be published at https://bivekumarsah.github.io/korean/

## What's included

- **40 modern Hangul letters**, divided into 10 basic vowels, 11 compound vowels, 14 basic consonants and 5 tense consonants
- **Syllable blocks**: CV, vowel-initial blocks with silent ㅇ, and CVC examples
- **Batchim**: common final-consonant sound groups and basic linking
- **31 survival phrases** for greetings, everyday use, transport, food and emergencies
- **40 vocabulary words** relevant to daily life and university
- **6 essential grammar patterns**
- **Click-to-hear Korean audio** using the browser's Web Speech API
- **Flashcards and a 10-question multiple-choice quiz**
- **12-week survival Korean study roadmap**
- **Saved course and week completion**, dark mode, searchable lessons and responsive mobile layout

## Current learning platform

The dashboard is a 14-stage, expandable learning map from Hangul introduction through TOPIK preparation. It recommends the next unfinished stage; stage completion is self-assessed or challenge-based, not a proficiency certificate. The Barakhari-inspired chart covers all 399 initial-consonant × vowel combinations, and beginner bridges provide eight word and six sentence exercises.


- Numbered consonant-first Hangul course with individual writing practice.
- Interactive Unicode syllable builder, five flashcard decks, listening and typing exercises, saved words and mistake revision.
- TOPIK Levels 1–6 preparation roadmaps; introductory Level 1–2 classrooms with 16 grammar lessons, 40 vocabulary entries and 20 original practice questions.
- Korean number systems, practical dates/time examples and eight guided conversation scenarios.
- Local progress tracking for Hangul, TOPIK lessons, vocabulary, conversations and weekly goals.

The TOPIK content is supplementary study material, not an official exhaustive syllabus or a full-length mock examination. Pronunciation cues and hand-drawn stroke guides require native-language review.

## Run locally

This project uses **plain HTML, CSS and JavaScript**. No Node.js installation, account, backend, database, API keys or paid hosting are needed.

1. Download or clone the repository.
2. Open `index.html` in a modern browser, or run a local web server:
   ```bash
   python3 -m http.server 8000
   ```
3. If using the server, open http://localhost:8000 in your browser.

## Publish free with GitHub Pages

1. Open the repository on GitHub.
2. Select **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch, choose **/`(root)`** and click **Save**.
5. Wait for GitHub to report the published site URL.

The website uses relative paths so it also works under the `/korean/` subpath.

## Pronunciation and audio disclaimer

English and Nepali pronunciation spellings are **approximate cues**, not phonetic equivalents. Korean consonants and vowels are affected by context and cannot be captured perfectly by either alphabet. Prefer **listening and repeating** to relying on spelling.

The 🔊 speaker buttons use the device/browser's built-in **speechSynthesis** support with the `ko-KR` language setting. Audio quality and availability vary by browser and installed system voices. If a Korean voice is missing, add a Korean text-to-speech voice in your device settings; otherwise the browser may pronounce Korean badly or fail to speak. Audio playback **does not record or evaluate your voice**.

The 12-week roadmap aims at **basic survival communication**, not full fluency, and learning outcomes vary by practice.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Accessible page shell and navigation |
| `styles.css` | Responsive design, mobile UI and dark mode |
| `data.js` | Hangul, phrases, vocabulary, grammar and study roadmap |
| `app.js` | Page rendering, search, audio, flashcards, quiz and progress storage |
| `favicon.svg` | Korean Sathi favicon |
| `topik-data.js` | Level-wise preparation roadmaps |
| `topik-study.js` | TOPIK I introductory study materials |
| `extra-data.js` | Number systems and conversation scenarios |
| `beginner-data.js` | Word and sentence formation exercises |

### Add more lessons

Edit the `window.KOREAN_DATA` object in `data.js`. Each phrase/word has:

- `k`: Korean text
- `roman`: standard-style romanization
- `enSound`: approximate English sound
- `npSound`: approximate Nepali-script pronunciation
- `en`: English meaning
- `np`: Nepali meaning
- `topic`: filter group

All user progress is saved locally in that browser using `localStorage`. It is **not synced across devices**.

---

Built as a practical starting point for learners preparing to communicate in South Korea.