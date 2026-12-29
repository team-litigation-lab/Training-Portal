"""The soft music under the narration. It is composed and played by this file, so there is nothing to license or credit."""
import numpy as np

RATE, BEAT = 48000, 60 / 76                           # samples a second, seconds a beat
# eight chords, two bars each: bass, the held notes, the notes the keys pick from (MIDI numbers)
CHORDS = [(36, (55, 59, 64, 67), (72, 74, 76, 79, 83)), (45, (55, 60, 64, 67), (72, 74, 76, 79, 81)), (41, (57, 60, 64, 67), (72, 76, 77, 79, 84)), (43, (55, 60, 62, 67), (72, 74, 79, 81, 86)),
          (40, (55, 59, 62, 67), (71, 74, 76, 79, 83)), (45, (55, 59, 60, 64), (72, 74, 76, 81, 83)), (38, (57, 60, 65, 69), (72, 74, 77, 81, 84)), (43, (57, 60, 62, 65), (72, 74, 77, 79, 81))]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def pad(m, n):   # a held note: slightly detuned voices, few overtones, a slow swell
    t = np.arange(n) / RATE; env = np.minimum(1, t / 1.6) * np.minimum(1, (n / RATE - t) / 1.9); env = np.sin(env * np.pi / 2) ** 2
    side = lambda d: sum(a * np.sin(2 * np.pi * hz(m) * k * (1 + d) * t + k * m) for k, a in ((1, 1), (2, .28), (3, .09)))
    return np.stack([side(.0011) + .5 * side(-.0004), side(-.0011) + .5 * side(.0004)]) * env

def key(m, vol):   # a soft electric piano note
    t = np.arange(int(2.6 * RATE)) / RATE; f = hz(m); ring = np.exp(-t * 1.9) * np.minimum(1, t / .006) * np.minimum(1, (2.6 - t) / .2)
    return np.sin(2 * np.pi * f * t + .9 * np.exp(-t * 5) * np.sin(2 * np.pi * f * 2 * t)) * ring * vol

def bed(seconds):   # stereo, peak 1, faded in and out
    rng = np.random.default_rng(76); n = int(seconds * RATE); room = 3 * RATE; out = np.zeros((2, n + 14 * RATE)); step = BEAT * 8
    for i in range(int(seconds / step) + 1):
        at = int(i * step * RATE); bass, hold, pick = CHORDS[i % 8]; long = int((step + 1.7) * RATE)
        for m in hold: out[:, at:at + long] += pad(m, long) * .10
        out[:, at:at + long] += pad(bass, long) * .14
        if (i // 8) % 3 == 2: continue                # every third round rests on the held notes alone
        last = None
        for half in sorted(rng.choice(np.arange(1, 16), 6, replace=False)):
            m = rng.choice([p for p in pick if p != last]); last = m; s = key(m, rng.uniform(.13, .2)); a = at + int(half * BEAT / 2 * RATE); where = rng.uniform(.3, .7)
            out[0, a:a + len(s)] += s * (1 - where) * 1.4; out[1, a:a + len(s)] += s * where * 1.4
    t = np.arange(room) / RATE; size = 1 << int(np.ceil(np.log2(out.shape[1] + room)))
    f = np.fft.rfftfreq(size, 1 / RATE); soft = 1 / np.sqrt(1 + (f / 2600) ** 4)      # nothing sharp to compete with the voice
    for c in (0, 1):
        echo = rng.standard_normal(room) * np.exp(-t * 2.4); echo *= .55 / np.sqrt((echo ** 2).sum()); echo[0] += 1
        out[c] = np.fft.irfft(np.fft.rfft(out[c], size) * np.fft.rfft(echo, size) * soft, size)[:out.shape[1]]
    out = out[:, :n]; t = np.arange(n) / RATE; out *= np.minimum(1, t / 1.2) * np.minimum(1, (seconds - t) / 3)
    return (out / np.abs(out).max()).astype(np.float32)
