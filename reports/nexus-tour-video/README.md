# 🎬 The Nexus Navigation Tour video

**The voice on the site is a trainer's own recording.** They read `VOICEOVER_SCRIPT.md` (every line with the minute and second its screen
appears, and how to say the names: Legal V A, L S H, Elevate, Comm X, Case Works) straight through, and `align_voiceover.py` lays it on the picture:
each line starts as its screen appears (`KOKORO=… python align_voiceover.py recording.mp3`). After `build.py` makes the video again, run it again on the
recording; a screen whose words changed needs that line recorded again.

Makes `tour/nexus-tour.mp4`, its captions (`.vtt`), poster (`.webp`) and `chapters.json`, which `nexus-tour.html` plays. Run by hand
when a screen changes enough that the video is wrong; it isn't part of the site or the Checks.

1. **`scenes.js`**: every sentence, the screen it is said over and what it points at. This is the file to edit.
2. **`capture.js`** photographs the screens. The Portal's pages come from this repository, with a made-up trainee (Jamie Cruz).
   Three screens are other sites, each run locally from its own repository, never the live ones:
   - `FT` (Foundational-Training): `node .github/scripts/server.mjs 8801`; set `FT_SIGNIN` to its `.github/scripts/sign-in.cjs`
   - `ATLAS` (LSH-Knowledge-Base): `npm run seed:local`, then `npx wrangler dev --port 8802 --var PORTAL_URL:http://127.0.0.1:8789`, and import the bundled guides as an admin
   - `COMMX` (lshringchannel): `npx wrangler dev --port 8803`, with `PORTAL_URL=http://127.0.0.1:8789` and `PORTAL_SSO_SECRET=portal-test-secret` in `.dev.vars`
   - on 8789, a stand-in for the Portal's `/api/verify-ticket` (LSH-Knowledge-Base's `tests/e2e.py` and lshringchannel's `tests/mock-gemini.js` each have one)

   `node capture.js` takes them all; `node capture.js prog hub` only those. The survey page shows TrainerPulse's live form (nothing is sent).
3. **`build.py`** speaks the lines (Kokoro, a synthetic voice, Apache 2.0), mixes in the music, moves the camera, and writes the files.
   `SAY` and `LETTERS` in it say how names and letters (V A, A I) are pronounced. **`music.py`** composes the music, so it needs no licence. Its header says what
   it needs. The mp4 must stay under 25 MiB, Cloudflare Pages' limit for a file; the last step encodes it to fit.

LSH CaseWorX is shown from the Index and from the Foundational Track's Know Your Tools page: its own site isn't in a repository here.
