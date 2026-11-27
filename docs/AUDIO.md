# Audio: narration and sound effects

**Nobody has listened to these yet.** Every check below is objective (files, levels, timing, phonemes). Whether the voice sounds natural and the sounds are pleasant needs a person, using `#/gallery` → **Audio preview** in a development build (see docs/PLAYTEST.md).

## Narration clips
- **What:** 517 pre-made MP3 clips in `public/narration/`, one per fixed sentence the app can read aloud. Each is named by a hash of its text (`narrationKey` in `src/narration/clips.ts`).
- **Made with:** Kokoro-82M v1.0 (ONNX, q8) through kokoro-js 1.2.1. Voice `af_heart`, speed 0.95, 24 kHz mono. Encoded with lamejs 1.2.1 at **48 kbps**.
- **To regenerate:**
  1. `npx vite-node scripts/narration-text.ts > texts.json`
  2. In a separate folder with `kokoro-js` and `lamejs` installed, run `node scripts/narration-generate.mjs texts.json public/narration af_heart`.
  3. Existing clips are skipped. Delete one to re-make it.
- **Loading:** on demand only. A clip is requested when its sentence is read aloud; nothing is preloaded. If a clip is missing or fails, the narrator falls back to the device's own speech voice. In tests (jsdom), clips are skipped.
- **Playback rules (tested):** one voice at a time. A new sentence stops the previous one, leaving a screen stops it, and turning read-aloud off stops it and prevents new ones.
- **Coverage (tested):** every narrated sentence has a clip, there are no leftover clips, and every clip is larger than 1.5 KB.

### The silent-clip bug (found and fixed in the final pass)
The first 491 clips were encoded at 32 kbps. When the clips were decoded in the browser for waveform analysis, **every one was silent**, peaking at about −100 dBFS. In isolated tests:
- the raw Kokoro audio was fine (peak 0.51);
- a WAV of the same audio decoded fine;
- lamejs 1.2.1 at 24 kHz and 32 kbps wrote empty frames for speech, even though a pure test tone survived;
- 48 kbps (peak 0.46) and 64 kbps both worked.

All clips were re-made at 48 kbps. The live public beta never had clips, so it was not affected. The narrator had been treating silent clips as playing, so the device-voice fallback never started.

### Waveform measurements (all 517 clips, decoded in the browser)
Measured after the fix, by decoding every clip with the browser's own MP3 decoder:

| Measure | Lowest | Median | Highest |
|---|---|---|---|
| Length | 1.44 s | 4.61 s | 18.19 s |
| Peak level | −9.1 dBFS | −5.6 dBFS | −0.5 dBFS |
| Loudness (RMS) | −24.9 dBFS | −23.6 dBFS | −22.9 dBFS |
| Silence before speech | 0.33 s | 0.37 s | 0.45 s |
| Silence after speech | 0.43 s | 0.52 s | 0.64 s |

- **Clipping:** 0 clipped samples in all 517 clips.
- **Silence:** no silent clips.
- **Consistency:** loudness varies by only 2 dB between clips, so one clip won't sound much louder than the next.
- **Total:** 51 minutes of speech, 17.5 MB. Each lesson screen downloads only its own clip.
- **Start delay:** about a third of a second of silence at the start of each clip, partly from the encoder. That's noticeable but short; trimming it is a possible later improvement.
- The audio preview's "Check every clip loads" button checks that each file loads and has a length. It does **not** detect silence; this table came from a separate decoding run.

### Pronunciation fix after the first listen (27 November 2026)
The Project Director heard edamame pronounced badly. Two causes:
- **The respellings had never been applied.** An earlier edit turned `` in the generator's patterns into an invisible control character, so "edamame" and "umami" reached the voice unchanged.
- **Spelled-out respellings sound choppy.** "edda mah may" comes out as three separately stressed words.

**Fix:** the generator respells the word, then swaps the resulting sounds for the dictionary pronunciation as one word: edamame ˌɛdəmˈɑːmeɪ, umami uːmˈɑːmi. It also splits the word off when the phonemizer glues it to the next one ("may have"). All 7 affected clips were re-made, and the phonemes were checked in a log.

**Human listening (27 November 2026):** the Project Director listened to the corrected edamame clip and the sound effects in the audio preview and said they sound good. The rest of the 12-clip listening test has not been reported clip by clip.

### Pronunciation
Checked with the same phonemizer Kokoro uses (espeak-style output, en-us). Words it gets wrong are respelled before speaking; the on-screen text and clip key don't change:

| Word | Phonemizer alone | Respelled as | Result |
|---|---|---|---|
| umami | juːmˈɑːmi ("you-MAH-mee") | "oo mahmee" | ˈuː mˈɑːmiː (oo-MAH-mee) |
| edamame | ˈɛdɐmˌeɪm ("ED-a-mame") | "edda mah may" | ˈɛdə mˈɑː mˈeɪ |
| quinoa | kwɪnˈoʊə ("kwin-OH-a") | "keen wah" | kˈiːn wˈɑː |

Checked and left as is (the phonemes look right): amino acids, hemoglobin, enzyme, antibodies, glucose, carbohydrate, collagen, esophagus, scurvy, rickets, anemia, saturated, intestine, pancreas, calcium, sodium, vitamin, hummus, tofu, lentils, tortilla, yogurt, aroma, saliva, bile.

**Still needs a listener:** phonemes are not sound. The respelled words and the long science sentences should be checked by ear in the audio preview.

## Sound effects
- Made live with the Web Audio API (`src/audio/sound.ts`). No sound files and nothing downloaded.
- Every voice is low-pass filtered with a soft attack.
- Notes come from one C-major pentatonic scale.
- Output passes through a 0.55 master gain and a gentle compressor.
- "Not quite" is a falling two-note sound, never a buzzer.
- Measured by rendering each cue offline at 44.1 kHz through the master gain (the live compressor can only lower peaks):

| Cue | Peak (dBFS) | RMS (dBFS) | Clipped samples |
|---|---|---|---|
| tap | −36.8 | −47.5 | 0 |
| pop | −31.5 | −42.6 | 0 |
| flip | −38.9 (was −43.7) | −55.8 | 0 |
| whoosh | −41.3 (was −44.0) | −56.6 | 0 |
| right | −27.7 | −40.5 | 0 |
| nudge | −33.6 | −46.5 | 0 |
| complete | −27.7 | −40.5 | 0 |
| sticker | −34.8 | −46.1 | 0 |
| unlock | −31.2 | −42.7 | 0 |
| levelup | −29.3 | −41.4 | 0 |
| cheer | −29.3 | −41.6 | 0 |
| chop | −28.9 | −41.5 | 0 |
| stir | −44.3 (was −53.4) | −56.8 | 0 |
| toss | −33.3 | −44.1 | 0 |
| sizzle | −43.5 | −59.0 | 0 |
| serve | −32.6 | −45.0 | 0 |
| ding | −32.2 | −44.4 | 0 |
| scan | −35.9 | −46.9 | 0 |
| blast | −30.3 | −42.0 | 0 |
| combo | −34.0 | −45.9 | 0 |
| power | −33.0 | −44.2 | 0 |

- **Change in the final pass:** "stir" was about 25 dB quieter than "chop" and probably inaudible, so stir, flip and whoosh were raised. Noise-based cues vary a little each time they play.
- Effects sit well below the narration (narration peaks around −7 dBFS), so they shouldn't drown out the voice. Whether the balance feels right needs a listener.
- **Mute:** the sound setting turns every effect off. Read-aloud has its own switch.

## Licensing (facts, not legal advice)
- **Kokoro-82M model weights:** Apache-2.0, per the model card on Hugging Face (hexgrad/Kokoro-82M).
- **kokoro-js 1.2.1:** Apache-2.0. Used only on a development machine to make the clips; it isn't part of the app.
- **lamejs 1.2.1:** LGPL-3.0. Also only a development tool to encode the clips, not shipped in the app.
- **The voice:** the model card and VOICES.md give no separate terms for individual voices or for the audio they produce. The training data credits CC BY datasets for some other voices, but not for af_heart.
- **Not verified:** that the clips may be used in a competition entry without attribution. As a cautious default, the grown-ups page now has a Credits section naming Kokoro-82M (Apache-2.0), voice af_heart, and the fonts (OFL-1.1). Whether a credit is required is a question for the Project Director, not something established here.
- **Sound effects:** synthesized in code written for this project, with no third-party audio.
