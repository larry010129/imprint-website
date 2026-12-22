"""Score for the 9:16 ad, numpy only. D major, 90 BPM, bar = 8/3 s, cut to scene.js.
Instruments and mix bus come from ../imprint-shop-demo/music/score.py."""

import wave
from pathlib import Path

import numpy as np

SR = 44100
BAR = 8 / 3
BEAT = BAR / 4
DUR = 10.5 * BAR
N = int(SR * DUR)
rng = np.random.default_rng(7)
OUT = Path(__file__).resolve().parent.parent / "assets" / "audio" / "score.wav"


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lowpass(x, fc, order=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / fc) ** order), len(x))


L = np.zeros(N)
R = np.zeros(N)
SL = np.zeros(N)  # reverb send
SRv = np.zeros(N)


def put(sig, t0, pan=0.0, send=0.3, gain=1.0):
    i = int(round(t0 * SR))
    if i >= N:
        return
    s = sig[: N - i] * gain
    gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i : i + len(s)] += s * gl
    R[i : i + len(s)] += s * gr
    SL[i : i + len(s)] += s * gl * send
    SRv[i : i + len(s)] += s * gr * send


# ---------- instruments ----------
def piano(m, vel=0.6, dur=0.9):
    """Felt piano: slightly inharmonic partials, two detuned strings, soft hammer."""
    f = hz(m)
    n = int(SR * (dur + 1.6))
    t = np.arange(n) / SR
    base_tau = float(np.clip(1.8 * (440 / f) ** 0.35, 0.5, 3.0))
    s = np.zeros(n)
    bright = 0.6 + 0.6 * vel
    for h in range(1, 11):
        fh = f * h * np.sqrt(1 + 0.0004 * h * h)
        if fh > 9000:
            break
        amp = (1 / h ** (1.6 - 0.5 * bright)) * (1.0 if h == 1 else 0.8)
        tau = base_tau / (1 + 0.45 * (h - 1))
        for det in (-0.0006, 0.0006):
            s += amp * np.sin(2 * np.pi * fh * (1 + det) * t + rng.uniform(0, 6.28)) * np.exp(-t / tau)
    s /= 2
    hammer = lowpass(rng.normal(size=n), 1800) * np.exp(-t / 0.008) * 0.15
    env = np.minimum(1, t / 0.004) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.35))
    return lowpass((s + hammer) * env, 2200 + 3000 * vel) * vel * 0.32


def pad(midis, dur, attack=0.6, release=0.9):
    """String-like pad: detuned saws, darkened."""
    n = int(SR * (dur + release * 3))
    t = np.arange(n) / SR
    out = np.zeros(n)
    for m in midis:
        f = hz(m)
        for det in (-0.08, 0.0, 0.08):
            ff = f * 2 ** (det / 12)
            ph = rng.uniform(0, 6.28)
            for h in range(1, max(2, min(12, int(5000 / ff)))):
                out += np.sin(2 * np.pi * ff * h * t + ph * h) / h
    out /= 3 * len(midis)
    out = lowpass(out, 1300)
    env = np.minimum(1, t / attack) * np.where(t < dur, 1.0, np.exp(-(t - dur) / release))
    vib = 1 + 0.03 * np.sin(2 * np.pi * 4.8 * t)
    return out * env * vib * 0.38


def bass(m, dur):
    n = int(SR * (dur + 0.6))
    t = np.arange(n) / SR
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    env = np.minimum(1, t / 0.03) * np.where(t < dur, np.exp(-t * 0.35), np.exp(-dur * 0.35) * np.exp(-(t - dur) / 0.2))
    return s * env * 0.34


def bell(m, vel=0.5):
    n = int(SR * 3.5)
    t = np.arange(n) / SR
    f = hz(m)
    s = np.zeros(n)
    for r, a, d in ((1, 1.0, 1.0), (2.0, 0.3, 0.6), (3.0, 0.12, 0.45), (4.07, 0.05, 0.3)):
        s += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (1.2 * d))
    return s * np.minimum(1, t / 0.002) * vel * 0.16


def noise(dur, lo, hi):
    x = rng.normal(size=int(SR * dur))
    return lowpass(x, hi, 4) - lowpass(x, lo, 4)


# ---------- harmony: (bar, length in bars, bass, pad, arpeggio) ----------
CH = [
    (0, 1, 35, [54, 57, 59, 62], [59, 66, 69, 74]),        # Bm7   the lock of hair
    (1, 1, 43, [55, 59, 62, 66], [55, 62, 66, 71]),        # Gmaj7 breaks into particles
    (2, .5, 40, [55, 59, 62, 64], [64, 67, 71, 74]),       # Em7   the lattice grows
    (2.5, .5, 45, [57, 62, 64, 69], [57, 64, 69, 74]),     # Asus4
    (3, 1, 38, [50, 54, 57, 61, 64], [62, 69, 73, 78]),    # Dmaj9 the diamond
    (4, .5, 43, [55, 59, 62, 66], [55, 62, 66, 71]),       # baby
    (4.5, .5, 45, [57, 61, 64, 69], [57, 64, 69, 73]),
    (5, .5, 42, [54, 57, 61, 62], [54, 61, 66, 69]),       # cat
    (5.5, .5, 35, [54, 57, 59, 62], [59, 66, 69, 74]),
    (6, .5, 43, [55, 59, 62, 66], [55, 62, 66, 71]),       # couple
    (6.5, .5, 45, [57, 62, 64, 69], [57, 64, 69, 74]),
    (7, .5, 40, [55, 59, 62, 64], [64, 67, 71, 74]),       # grandmother
    (7.5, .5, 45, [57, 62, 64, 69], [57, 64, 69, 74]),
    (8, .5, 35, [54, 57, 59, 62], [59, 66, 69, 74]),       # price
    (8.5, .5, 45, [57, 61, 64, 69], [57, 64, 69, 73]),
    (9, 1.5, 38, [50, 54, 57, 61, 64], [62, 69, 73, 76]),  # end card
]
for b, n, lo, notes, arp in CH:
    t0, d = b * BAR, n * BAR
    put(pad(notes, d + 0.15, attack=0.9 if b == 0 else 0.35), t0, send=0.5, gain=[0.5, 0.6, 0.75, 1, 0.8, 0.8, 0.9, 0.7, 0.85, 1, 1][int(b)])
    if b >= 1:
        put(bass(lo, d), t0, send=0.05, gain=0.6 if b < 3 else 1.0)
    if 3 <= b < 9:  # flowing eighths from the reveal to the end card
        for q in range(int(round(n * 8))):
            put(piano(arp[[0, 1, 2, 3, 2, 1, 2, 3][q % 8]], 0.52 if q % 4 == 0 else 0.4, 0.5), t0 + q * BEAT / 2, pan=-0.35 + 0.1 * (q % 8), send=0.35)

# Hook: four sparse notes, one per beat, asking a question.
for k, (m, v) in enumerate(((78, 0.6), (74, 0.5), (73, 0.5), (69, 0.55))):
    put(piano(m, v, 1.2), 0.05 + k * BEAT, pan=0.1, send=0.6)
# Particles: a scatter of tiny in-key bells that thickens, then climbs with the lattice.
SCALE = [74, 76, 78, 81, 83, 85, 86, 88, 90, 93, 95, 97, 98]
for _ in range(46):
    x = rng.random() ** 0.7
    put(bell(SCALE[int(rng.integers(0, 5) + x * 8)], 0.07 + 0.1 * x), 2.8 + x * 4.9, pan=rng.uniform(-0.8, 0.8), send=0.9)
for q in range(8):
    put(piano([64, 67, 71, 74, 69, 74, 76, 81][q], 0.34 + 0.035 * q, 0.5), 2 * BAR + q * BEAT / 2, pan=-0.3 + 0.08 * q, send=0.45)
# Pressure: a low swell and rising air, cut dead just before the reveal.
n = int(SR * 2.9)
x = np.arange(n) / n
gate = np.minimum(1, (1 - x) / 0.02)
put(np.sin(2 * np.pi * np.cumsum(36 + 20 * x) / SR) * x**2 * 0.32 * gate, 3 * BAR - 2.96, send=0.2)
put(noise(2.9, 700, 6500)[:n] * x**3 * 0.085 * gate, 3 * BAR - 2.96, send=0.4)
# Reveal and end card: soft low hit, rolled chord, bells.
for t0, g in ((3 * BAR, 1.0), (9 * BAR, 0.8)):
    tt = np.arange(int(SR * 1.6)) / SR
    put(np.sin(2 * np.pi * (48 * tt + 3.2 * (1 - np.exp(-tt / 0.05)))) * np.exp(-tt / 0.42) * 0.5 * g, t0, send=0.25)
    for k, m in enumerate((50, 57, 62, 66, 69, 73, 76)):
        put(piano(m, 0.62, 2.2), t0 + 0.03 * k, pan=-0.3 + 0.1 * k, send=0.5)
    for k, m in enumerate((86, 90, 93, 97, 100)):
        put(bell(m, 0.36), t0 + 0.05 + 0.08 * k, pan=-0.4 + 0.2 * k, send=0.75)
# Facet bursts: a short breath of air and a glass chime on each cut; melody on top.
for k, m in enumerate((86, 85, 83, 81, 86)):
    t0 = (4 + k) * BAR
    y = noise(0.5, 1500, 9000)
    e = np.linspace(0, 1, len(y))
    put(y * np.sin(np.pi * e**0.5) ** 2 * 0.05, t0 - 0.06, pan=0.2 * (-1) ** k, send=0.4)
    put(bell(m + 12, 0.24), t0 + 0.03, pan=0.3 * (-1) ** k, send=0.8)
for b, m, d in ((3.5, 81, 1.2), (4, 83, 1.2), (4.5, 85, .6), (4.75, 81, .6), (5, 78, 1.2), (5.5, 81, .6), (5.75, 78, .6), (6, 83, 1.2), (6.5, 86, .6), (6.75, 85, .6), (7, 79, 1.6), (7.5, 76, .6), (7.75, 78, .6), (8, 78, 1.2), (8.5, 81, .6), (8.75, 85, .6), (9, 86, 3)):
    put(piano(m, 0.72, d), b * BAR, pan=0.1, send=0.45)
for k, m in enumerate((73, 69, 76, 74)):
    put(piano(m, 0.4 - 0.05 * k, 1.0), 9.5 * BAR + 0.5 * k, pan=0.2, send=0.55)

# ---------- shared reverb ----------
irn = int(SR * 2.6)
ti = np.arange(irn) / SR


def make_ir():
    h = lowpass(rng.normal(size=irn) * np.exp(-ti / 0.75), 4500)
    h[: int(0.015 * SR)] *= np.linspace(0, 1, int(0.015 * SR))
    return h / np.sqrt((h ** 2).sum())


def conv(x, h):
    n = len(x) + len(h)
    m = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)[: len(x)]


rl = conv(SL, make_ir())  # two decorrelated tails for width
rr = conv(SRv, make_ir())

# ---------- mix ----------
mix = np.stack([L * 0.85 + rl * 0.55, R * 0.85 + rr * 0.55], 1)
for c in (0, 1):
    mix[:, c] = lowpass(mix[:, c], 12000)
    mix[:, c] -= lowpass(mix[:, c], 35)  # keep the sub clean
t = np.arange(N) / SR
fade = np.minimum(1, t / 0.05) * np.clip((DUR - t) / 1.2, 0, 1) ** 1.5
mix *= fade[:, None]
mix = np.tanh(mix * 1.3) / np.tanh(1.3)
mix = mix / np.abs(mix).max() * 0.85  # about -1.4 dBFS peak
pcm = (mix * 32767).astype(np.int16)
OUT.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(OUT), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", OUT, "peak", float(np.abs(mix).max()), "rms", float(np.sqrt((mix ** 2).mean())))
