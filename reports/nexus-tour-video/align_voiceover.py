"""Lays a trainer's own voice-over recording on the tour, each line on its screen.

    KOKORO=<folder with kokoro-v1.0.onnx and voices-v1.0.bin> python align_voiceover.py <recording.mp3>

The recording is one continuous read of VOICEOVER_SCRIPT.md. Each script line is spoken by Kokoro as a reference, the
reference is matched to the recording sound by sound (dynamic time warping on MFCCs), and each line's start is snapped
to the nearest pause (or the quietest moment, where the reader ran two lines together). Each line is then placed at the
moment its screen appears; a line longer than its screen is sped up by at most 8%. Writes tour/nexus-tour.mp4 with the
picture as it was and the aligned voice (AAC 96 kb/s mono, loudness -16 LUFS).
Needs ffmpeg and: pip install kokoro-onnx librosa soundfile numpy"""
import os, re, subprocess, sys, tempfile
import numpy as np, librosa, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
MP4 = os.path.join(ROOT, 'tour', 'nexus-tour.mp4')
SAY = [('LSH', 'L S H'), ('Elev8', 'Elevate'), ('CommX', 'Comm X'), ('CaseWorX', 'Case Works'), ('Devbox', 'Dev Box'), ('Medsum', 'Med Sum')]


def lines():
    md = open(os.path.join(HERE, 'VOICEOVER_SCRIPT.md'), encoding='utf8').read()
    return [(int(a) * 60 + int(b), t) for a, b, t in re.findall(r'\*\*(\d+):(\d+)–\d+:\d+\*\*(?: _\([^)]*\)_)?: (.*)', md)]


def pauses(y, sr):   # speech segments, between pauses of 0.45 s or more under -38 dB
    out = subprocess.run(['ffmpeg', '-v', 'info', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'silencedetect=noise=-38dB:d=0.45', '-f', 'null', '-'],
                         input=y.astype('<f4').tobytes(), capture_output=True).stderr.decode()
    segs, s0 = [], 0.0
    for k, v in re.findall(r'silence_(start|end): ([0-9.]+)', out):
        v = float(v)
        if k == 'start':
            if v - s0 > 0.3: segs.append((s0, v))
        else: s0 = v
    return segs


def main():
    from kokoro_onnx import Kokoro
    L = lines(); scr = [s for s, _ in L]
    k = Kokoro(os.environ['KOKORO'] + '/kokoro-v1.0.onnx', os.environ['KOKORO'] + '/voices-v1.0.bin')
    ref, bounds, t = [], [], 0.0
    for _, txt in L:
        for a, b in SAY: txt = re.sub(r'\b' + re.escape(a) + r'\b', b, txt)
        w, kr = k.create(txt, voice='af_heart', speed=1.0, lang='en-us')
        w = librosa.resample(w, orig_sr=kr, target_sr=16000)
        bounds.append(t); ref += [w, np.zeros(int(0.3 * 16000), dtype=w.dtype)]; t += len(w) / 16000 + 0.3
    y16, _ = librosa.load(sys.argv[1], sr=16000, mono=True)
    hop = 320
    def feat(x):
        m = librosa.feature.mfcc(y=x, sr=16000, n_mfcc=20, hop_length=hop)[1:]
        return (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-6)
    _, wp = librosa.sequence.dtw(X=feat(np.concatenate(ref)), Y=feat(y16), metric='cosine', global_constraints=True, band_rad=0.15)
    wp = wp[::-1]; fa, fb = wp[:, 0], wp[:, 1]
    starts = [float(fb[min(np.searchsorted(fa, int(b * 16000 / hop)), len(fb) - 1)] * hop / 16000) for b in bounds]

    sr = 48000; y, _ = librosa.load(sys.argv[1], sr=sr, mono=True)
    segs = pauses(y, sr); ss = [a for a, _ in segs]; ee = [b for _, b in segs]
    rms = librosa.feature.rms(y=y, frame_length=960, hop_length=480)[0]
    cuts = [0.0]
    for t in starts[1:]:
        j = min(range(len(ss)), key=lambda j: abs(ss[j] - t))
        if abs(ss[j] - t) <= 0.6: c = ss[j] - 0.08
        else: lo = int((t - 0.4) * 100); c = (lo + int(np.argmin(rms[lo:int((t + 0.4) * 100)]))) / 100
        cuts.append(max(c, cuts[-1] + 0.5))
    cuts.append(ee[-1] + 0.3)
    vid = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', MP4], capture_output=True, text=True).stdout)
    tl = np.zeros(int((vid + 0.5) * sr), dtype=np.float32); prev = 0.0
    for i in range(len(L)):
        a, b = cuts[i], cuts[i + 1]
        b = min(b, max([x for x in ee if a < x <= b + 0.01] or [b]) + 0.12)
        x = y[int(a * sr):int(b * sr)]
        at = max(scr[i], prev + 0.25); nxt = scr[i + 1] if i + 1 < len(scr) else vid - 0.3
        slot = nxt - 0.25 - at
        if len(x) / sr > slot > 0: x = librosa.effects.time_stretch(x, rate=min(1.08, len(x) / sr / slot))
        s = int(at * sr); tl[s:s + len(x)] += x[:len(tl) - s]; prev = at + len(x) / sr
        if at - scr[i] > 0.3: print(f'line {i + 1} starts {at - scr[i]:.1f} s after its screen')
    d = tempfile.mkdtemp(); wav, out = d + '/voice.wav', d + '/tour.mp4'
    sf.write(wav, np.clip(tl, -1, 1), sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', MP4, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
                    '-ar', '48000', '-ac', '1', '-c:a', 'aac', '-b:a', '96k', '-t', str(vid), '-movflags', '+faststart', out], check=True)
    os.replace(out, MP4); print('wrote', MP4)


if __name__ == '__main__':
    main()
