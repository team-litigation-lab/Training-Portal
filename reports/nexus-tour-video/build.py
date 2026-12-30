"""Step 2 of 2: work/beats.json + work/shots/*.png -> tour/nexus-tour.mp4, .vtt, .webp and chapters.json.
   KOKORO=<folder with kokoro-v1.0.onnx and voices-v1.0.bin> FONT=<IBM Plex Sans Bold .ttf> python build.py
Needs ffmpeg and: pip install kokoro-onnx soundfile opencv-python-headless pillow numpy
RECORDING=<a person's reading of the script> python build.py   uses that voice (KOKORO isn't needed) and times the picture to it by cues.json.
Without it the narration is a synthetic voice (Kokoro, Apache 2.0). music.py plays the music."""
import hashlib, json, os, re, subprocess
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np, soundfile as sf
import music
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); WORK = HERE + '/work'; OUT = os.path.join(HERE, '../../tour')
W, H, FPS, VOICE = 1920, 1080, 30, 'af_heart'
GAP, CH_GAP, MOVE, FADE = .45, .75, .8, .35          # seconds: after a line, after a chapter, a camera move, a change of screen
INTRO, OUTRO = 2.2, 4.                                # seconds of music before the first word and after the last
UNDER, ALONE = -33, -24                               # the music's loudness in dB, under the voice (which is at -16) and without it
LIMIT = 25 * 1024 * 1024                              # Cloudflare Pages refuses a bigger file
SAY = [('LSH', 'L S H'), ('Elev8', 'Elevate'), ('CommX', 'Comm X'), ('CaseWorX', 'Case Works'), ('LOR', 'L O R'),
       ('PDF', 'P D F'), ('Batch ID', 'Batch I D'), ('E-Filing', 'E filing'), ('Medsum', 'Med Sum'), ('Devbox', 'Dev Box')]
# Said letter by letter, as sounds: written "V A", the voice reads the A as the word "a"
LETTERS = [('vˌiːˈeɪ', 'vˈiː ˈeɪ'), ('ˌeɪˈaɪ', 'ˈeɪ ˈaɪ')]; SPELLED = r'\b(VA|AI)\b'
beats = json.load(open(WORK + '/beats.json')); told = [b for b in beats if b.get('say')]      # the others are silent scenes

def speak():
    from kokoro_onnx import Kokoro
    k = None; os.makedirs(WORK + '/voice', exist_ok=True)
    for b in beats:
        if b not in told: b['voice'] = b['secs']; continue
        t = b['say'].replace('’', "'")
        for a, c in SAY: t = re.sub(r'\b' + re.escape(a) + r'\b', c, t)
        spell = re.findall(SPELLED, t); f = f"{WORK}/voice/{hashlib.sha1((VOICE + t + str(LETTERS if spell else '')).encode()).hexdigest()[:16]}.wav"
        if not os.path.exists(f):
            k = k or Kokoro(os.environ['KOKORO'] + '/kokoro-v1.0.onnx', os.environ['KOKORO'] + '/voices-v1.0.bin')
            sounds = k.tokenizer.phonemize(t, 'en-us')
            for a, c in LETTERS: sounds = sounds.replace(a, c)
            assert sum(sounds.count(c) for _, c in LETTERS) >= len(spell), 'not spelled out: ' + sounds
            s, r = k.create(sounds if spell else t, voice=VOICE, speed=1.0, lang='en-us', is_phonemes=bool(spell)); sf.write(f, s, r)
        b['wav'] = f; b['voice'] = sf.info(f).duration

def camera(b):   # the part of the 1600x900 page to show: (centre x, centre y, zoom)
    if not b.get('box'): return (800., 450., 1.)
    x, y, w, h = b['box']; z = min(2.3, max(1., min(1600 * .62 / w, 900 * .62 / h)))
    hw, hh = 800 / z, 450 / z
    return (min(max(x + w / 2, hw), 1600 - hw), min(max(y + h / 2, hh), 900 - hh), z)

def view(img, cam):
    cx, cy, z = cam; hw, hh = 1600 / z, 900 / z          # (the photographs are twice the page's size)
    x0, y0 = int(round(cx * 2 - hw)), int(round(cy * 2 - hh)); x0 = max(0, x0); y0 = max(0, y0)
    c = img[y0:y0 + int(round(2 * hh)), x0:x0 + int(round(2 * hw))]
    return cv2.resize(c, (W, H), interpolation=cv2.INTER_AREA if c.shape[1] > W else cv2.INTER_CUBIC)

def point(f, b, cam, a):   # everything but the box steps back, and a gold frame goes round it
    if not b.get('box') or a <= 0: return f
    cx, cy, z = cam; s = z * 1.2; x, y, w, h = b['box']; p = 7
    q = [(x - p - cx) * s + W / 2, (y - p - cy) * s + H / 2, (x + w + p - cx) * s + W / 2, (y + h + p - cy) * s + H / 2]
    q = [max(4, q[0]), max(4, q[1]), min(W - 5, q[2]), min(H - 5, q[3])]
    if q[2] - q[0] < 40 or q[3] - q[1] < 40: return (f * (1 - .42 * a)).astype(np.uint8)      # the camera is still on its way there
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).rounded_rectangle(q, 16, fill=255); m = np.asarray(m, np.float32)[..., None] / 255
    out = f * (m + (1 - m) * (1 - .42 * a))
    r = Image.new('L', (W, H), 0); ImageDraw.Draw(r).rounded_rectangle(q, 16, outline=255, width=6); r = np.asarray(r, np.float32)[..., None] / 255 * a
    return (out * (1 - r) + np.array([55, 160, 250], np.float32) * r).astype(np.uint8)

def chip(b):   # the label, lower left
    if not b.get('label'): return None
    font = ImageFont.truetype(os.environ['FONT'], 36); w = int(font.getlength(b['label'])) + 74
    im = Image.new('RGBA', (w, 74), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, 73), 20, fill=(18, 24, 52, 242), outline=(219, 132, 55, 255), width=3); d.rounded_rectangle((18, 20, 26, 53), 4, fill=(245, 196, 81, 255))
    d.text((44, 37), b['label'], font=font, fill=(255, 255, 255, 255), anchor='lm'); return np.asarray(im)

def put(f, c, a):
    if c is None: return f
    h, w = c.shape[:2]; y, x = H - h - 40, 40; m = c[..., 3:].astype(np.float32) / 255 * a
    f = f.copy(); f[y:y + h, x:x + w] = f[y:y + h, x:x + w] * (1 - m) + c[..., 2::-1] * m; return f

ease = lambda t: 0. if t <= 0 else 1. if t >= 1 else t * t * (3 - 2 * t)

def last(i):   # how beat i looks at its end
    b = beats[i]; cam = camera(b); return put(point(view(cv2.imread(f"{WORK}/shots/{b['shot']}.png"), cam), b, cam, 1), chip(b), 1)

def segment(i):
    b, prev = beats[i], beats[i - 1] if i else None; img = cv2.imread(f"{WORK}/shots/{b['shot']}.png"); n = b['frames']; out = f'{WORK}/seg/{i:03d}.mp4'
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation',
        '-crf', os.environ.get('CRF', '23'), '-g', '150', '-pix_fmt', 'yuv420p', '-threads', '1', out], stdin=subprocess.PIPE)
    to = camera(b); same = prev and prev['shot'] == b['shot']; start = camera(prev) if same else (800., 450., 1.); wait = 0 if same else FADE
    before = last(i - 1) if prev and not same else None; c = chip(b); still = None; moved = MOVE if start != to else 0
    for k in range(n):
        t = k / FPS
        if still is None:
            e = ease((t - wait) / moved) if moved else 1.; cam = tuple(s + (g - s) * e for s, g in zip(start, to)); a = ease((t - wait - moved * .7) / .35)
            f = put(point(view(img, cam), b, cam, a), c, ease((t - .1) / .3))
            if before is not None and t < FADE: q = ease(t / FADE); f = cv2.addWeighted(f, q, before, 1 - q, 0)
            elif i == 0 and t < .5: f = (f * ease(t / .5)).astype(np.uint8)
            if t > wait + moved + .5: still = f.tobytes()
        ff.stdin.write(still or f.tobytes())
    ff.stdin.close(); assert ff.wait() == 0; return out

def stamp(t): return f'{int(t // 3600):02d}:{int(t // 60) % 60:02d}:{t % 60:06.3f}'

def captions():   # two short lines at most, timed by their share of the sentence
    out = ['WEBVTT', '']
    for b in told:
        parts, cur = [], ''
        for w in b['say'].split():
            if cur and (len(cur) + len(w) > 78 or (re.search(r'[.!?:]$', cur) and len(cur) > 28)): parts.append(cur); cur = w
            else: cur = (cur + ' ' + w).strip()
        parts.append(cur); total = sum(map(len, parts)); t = b['start']
        for p in parts:
            d = b['voice'] * len(p) / total; out += [f'{stamp(t)} --> {stamp(t + d)}', p, '']; t += d
    return '\n'.join(out)

def level(x): return 20 * np.log10(np.sqrt(np.mean(np.square(x))) + 1e-9)

def mix(seconds):   # the voice at an even loudness, and the music, which steps back whenever someone speaks
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', WORK + '/voice.wav', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', str(music.RATE), '-ac', '1', WORK + '/even.wav'], check=True)
    voice, r = sf.read(WORK + '/even.wav', dtype='float32'); bed = music.bed(seconds); n = bed.shape[1]; voice = np.pad(voice[:n], (0, max(0, n - len(voice))))
    bed *= 10 ** (-level(bed) / 20); t = np.arange(0, seconds, .01); talk = np.zeros(len(t))
    for b in told: talk[(t > b['start'] - .5) & (t < b['start'] + b['voice'] + .5)] = 1     # (joins the short gaps, so it doesn't pump)
    talk = np.convolve(np.pad(talk, 30, 'edge'), np.hanning(61) / np.hanning(61).sum(), 'valid')
    gain = 10 ** (np.interp(np.arange(n) / r, t, ALONE + (UNDER - ALONE) * talk) / 20)
    out = voice + bed * gain; assert np.abs(out).max() < 1; sf.write(WORK + '/sound.wav', out.T, r)

def follow(recording):   # a person's own reading, played straight through: each screen changes as its line begins (cues.json: every line's start and end in it)
    cues = json.load(open(HERE + '/cues.json')); assert len(cues) == len(told), 'cues.json and scenes.js have different lines'
    rate = 48000; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', recording, '-ar', str(rate), '-ac', '1', WORK + '/read.wav'], check=True)
    read = sf.read(WORK + '/read.wav', dtype='float32')[0]; quiet = lambda secs: np.zeros(round(secs * rate), np.float32)
    parts = [quiet(INTRO)]; done = 0; later = INTRO; n = 0; end = 0.; at = []      # later: how much later than in the recording a line is heard
    for i, b in enumerate(beats):
        if b in told:
            s, e = cues[n]; n += 1; b['start'] = later + s; b['voice'] = e - s
            at.append(round(max(end, b['start'] - (.15 if i and beats[i - 1]['shot'] == b['shot'] else FADE)) * FPS) if i else 0); end = b['start'] + b['voice']
        else:       # the recording waits, in the pause after the line before
            if beats[i - 1] in told: cut = (cues[n - 1][1] + cues[n][0]) / 2; parts.append(read[round(done * rate):round(cut * rate)]); done = cut; end = later + cut
            at.append(round(end * FPS)); b['start'] = end; b['voice'] = b['secs']; parts.append(quiet(b['secs'])); later += b['secs']; end += b['secs']
    parts.append(read[round(done * rate):]); sf.write(WORK + '/voice.wav', np.concatenate(parts), rate); at.append(round((end + OUTRO) * FPS))
    for b, a, z in zip(beats, at, at[1:]): b['at'] = a / FPS; b['frames'] = z - a; assert z - a > 20, b
    return at[-1] / FPS

def read_aloud():
    speak(); t = 0.
    for i, b in enumerate(beats):
        lead = INTRO if i == 0 else FADE if beats[i - 1]['shot'] != b['shot'] else .15; end = i + 1 == len(beats)
        b['frames'] = round((lead + b['voice'] + (OUTRO if end else CH_GAP if beats[i + 1].get('ch') else GAP)) * FPS); b['at'] = t; b['start'] = t + lead; t += b['frames'] / FPS
    rate = 24000; track = np.zeros(int(t * rate) + rate, np.float32)
    for b in told: s, r = sf.read(b['wav'], dtype='float32'); assert r == rate; o = int(b['start'] * rate); track[o:o + len(s)] += s
    sf.write(WORK + '/voice.wav', track[:int(t * rate)], rate); return t

def main():
    t = follow(os.environ['RECORDING']) if os.environ.get('RECORDING') else read_aloud()
    print(f'{len(beats)} beats, {t / 60:.1f} minutes', flush=True); mix(t)
    os.makedirs(WORK + '/seg', exist_ok=True); os.makedirs(OUT, exist_ok=True); cv2.setNumThreads(1)
    with ProcessPoolExecutor(os.cpu_count()) as ex: segs = list(ex.map(segment, range(len(beats))))
    open(WORK + '/list.txt', 'w').write(''.join(f"file '{s}'\n" for s in segs)); mp4 = OUT + '/nexus-tour.mp4'
    # Two passes to a set size, so the whole video fits under the limit however long it gets
    rate = int(LIMIT * .9 * 8 / t) - 100000; two = ['-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-b:v', str(rate), '-g', '300', '-pix_fmt', 'yuv420p', '-passlogfile', WORK + '/pass']
    join = ['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', WORK + '/list.txt']
    subprocess.run([*join, *two, '-pass', '1', '-an', '-f', 'null', os.devnull], check=True)
    subprocess.run([*join, '-i', WORK + '/sound.wav', *two, '-pass', '2', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', mp4], check=True)
    open(OUT + '/nexus-tour.vtt', 'w').write(captions())
    json.dump([{'t': round(b['at'], 1), 'name': b['ch']} for b in beats if b.get('ch')], open(OUT + '/chapters.json', 'w'), indent=1)
    Image.open(WORK + '/shots/title.png').convert('RGB').resize((1280, 720), Image.LANCZOS).save(OUT + '/nexus-tour.webp', quality=82)
    size = os.path.getsize(mp4); print(f'{size / 1048576:.1f} MiB'); assert size < LIMIT, 'too big for Cloudflare Pages: shorten it'

if __name__ == '__main__': main()
