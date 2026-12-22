"""Score for the anime ad: D major, 90 BPM, cut to story.js. Numpy only.
Instruments, reverb and mix bus are the ones in ../../imprint-reel/music/score.py; only the notes live here."""
from pathlib import Path

HERE = Path(__file__).resolve()
SRC = (HERE.parents[2] / "imprint-reel" / "music" / "score.py").read_text(encoding="utf-8")
exec(SRC.split("# ---------- harmony")[0])  # instruments; __file__ is this file, so OUT is this project's assets/

SRC_TAIL = SRC.split("# ---------- shared reverb")[1]
DUR = 15 * BAR
N = int(SR * DUR)
L, R, SL, SRv = (np.zeros(N) for _ in range(4))
Bm, G, D, Fs, As, A, Em = (([54, 57, 59, 62], [59, 66, 69, 74], 35), ([55, 59, 62, 66], [55, 62, 66, 71], 43), ([54, 57, 61, 62], [62, 66, 69, 73], 38), ([54, 57, 61, 64], [61, 66, 69, 73], 42),
                           ([57, 62, 64, 69], [57, 64, 69, 74], 45), ([57, 61, 64, 69], [57, 64, 69, 73], 45), ([55, 59, 62, 64], [64, 67, 71, 74], 40))
# (bar, length in bars, chord, pad gain)
CH = [(0, 1, Bm, .45), (1, .5, G, .5), (1.5, .5, Em, .6), (2, .5, As, .6),            # box, her face
      (2.5, .5, D, .85), (3, .5, G, .85),                                             # the run and the hug
      (3.5, .75, D, .6), (4.25, .5, Fs, .6), (4.75, .5, G, .6), (5.25, .5, A, .65), (5.75, .5, Bm, .65), (6.25, .5, G, .7), (6.75, .25, As, .7),  # comb, promise, pat
      (7, 1, Em, .7), (8, .5, G, .8), (8.5, .5, As, .9), (9, 1, D, 1.0),              # strands, diamond
      (10, .75, G, .8), (10.75, .5, A, .8), (11.25, .5, Fs, .85), (11.75, .5, Bm, .9), (12.25, .5, G, .95), (12.75, .25, As, .95), (13, 2, D, 1.0)]
for b, n, (notes, arp, lo), gain in CH:
    t0, d = b * BAR, n * BAR
    put(pad(notes, d + 0.15, attack=0.9 if b == 0 else 0.35), t0, send=0.5, gain=gain)
    if b >= 2.5:
        put(bass(lo, d), t0, send=0.05, gain=0.55 if b < 9 else 0.9)
        for q in range(0 if b >= 13 else int(round(n * 8))):
            m, v = arp[[0, 1, 2, 3, 2, 1, 2, 3][q % 8]], 0.5 if q % 4 == 0 else 0.38
            put(piano(m, v * (0.8 if b < 9 else 0.95), 0.5), t0 + q * BEAT / 2, pan=-0.35 + 0.1 * (q % 8), send=0.35)
            if b < 7 and q % 2 == 0:
                put(bell(m + 12, 0.15), t0 + q * BEAT / 2, pan=0.3, send=0.7)

# melody sits in the gaps between spoken lines: (bar, note, length)
for b, m, d in ((0.02, 78, 1), (1.25, 73, 1), (2.2, 69, .8), (2.5, 78, .5), (2.75, 81, .5), (3, 83, .5), (3.25, 86, .8), (4.5, 81, .5), (4.625, 78, .5), (5.5, 83, .5), (5.625, 81, .5), (6.625, 81, .5), (6.75, 76, .8),
                (9, 86, 1.6), (9.75, 81, .5), (10, 83, .6), (11, 85, .5), (11.25, 81, .8), (12.5, 83, .5), (12.625, 85, .5), (12.75, 88, .6), (13, 86, 2), (14.625, 81, .8), (14.75, 78, 1)):
    put(piano(m, 0.52 if b < 9 else 0.68, d), b * BAR, pan=0.1, send=0.5)

# strands: bells thicken and climb, a low swell cut dead just before the reveal
SCALE = [74, 76, 78, 81, 83, 85, 86, 88, 90, 93, 95, 97, 98]
for _ in range(56):
    x = rng.random() ** 0.7
    put(bell(SCALE[int(rng.integers(0, 5) + x * 8)], 0.07 + 0.1 * x), 7 * BAR + 0.3 + x * 4.7, pan=rng.uniform(-0.8, 0.8), send=0.9)
n = int(SR * 2.9)
x = np.arange(n) / n
gate = np.minimum(1, (1 - x) / 0.02)
put(np.sin(2 * np.pi * np.cumsum(36 + 20 * x) / SR) * x**2 * 0.3 * gate, 9 * BAR - 2.96, send=0.2)
put(noise(2.9, 700, 6500)[:n] * x**3 * 0.08 * gate, 9 * BAR - 2.96, send=0.4)
for t0, g in ((9 * BAR, 0.9), (13 * BAR, 0.6)):
    tt = np.arange(int(SR * 1.6)) / SR
    put(np.sin(2 * np.pi * (48 * tt + 3.2 * (1 - np.exp(-tt / 0.05)))) * np.exp(-tt / 0.42) * 0.5 * g, t0, send=0.25)
    for k, m in enumerate((50, 57, 62, 66, 69, 73, 76)):
        put(piano(m, 0.55, 2.2), t0 + 0.03 * k, pan=-0.3 + 0.1 * k, send=0.5)
    for k, m in enumerate((86, 90, 93, 97, 100)):
        put(bell(m, 0.32), t0 + 0.05 + 0.08 * k, pan=-0.4 + 0.2 * k, send=0.75)
for b, d in ((2.5, 2.7), (10, 7.5)):  # wind on the hill, breeze through the curtains
    y = noise(d, 400, 3000)
    put(y * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 2 * 0.03, b * BAR, send=0.3)

exec("# ---------- shared reverb" + SRC_TAIL)
