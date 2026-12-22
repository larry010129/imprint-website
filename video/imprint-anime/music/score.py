"""Score for the anime ad: D major, 90 BPM, cut to story.js. Numpy only.
Instruments, reverb and mix bus are the ones in ../../imprint-reel/music/score.py; only the notes live here."""
from pathlib import Path

HERE = Path(__file__).resolve()
SRC = (HERE.parents[2] / "imprint-reel" / "music" / "score.py").read_text(encoding="utf-8")
exec(SRC.split("# ---------- harmony")[0])  # instruments; __file__ is this file, so OUT is this project's assets/

# (bar, length in bars, bass, pad notes, arpeggio, pad gain)
CH = [
    (0, 1, 35, [54, 57, 59, 62], [59, 66, 69, 74], 0.45),        # the box
    (1, 1, 43, [55, 59, 62, 66], [55, 62, 66, 71], 0.6),         # her face
    (2, .5, 38, [54, 57, 61, 62], [62, 66, 69, 73], 0.7),        # memory, music-box warmth
    (2.5, .5, 42, [54, 57, 61, 64], [61, 66, 69, 73], 0.7),
    (3, .5, 43, [55, 59, 62, 66], [59, 62, 66, 71], 0.75),
    (3.5, .5, 45, [57, 62, 64, 69], [57, 64, 69, 74], 0.75),
    (4, 1, 40, [55, 59, 62, 64], [64, 67, 71, 74], 0.7),         # strands rise
    (5, .5, 43, [55, 59, 62, 66], [62, 66, 71, 74], 0.8),
    (5.5, .5, 45, [57, 62, 64, 69], [64, 69, 74, 76], 0.9),
    (6, 1, 38, [50, 54, 57, 61, 64], [62, 69, 73, 78], 1.0),     # the diamond
    (7, .5, 43, [55, 59, 62, 66], [55, 62, 66, 71], 0.95),       # morning
    (7.5, .5, 45, [57, 61, 64, 69], [57, 64, 69, 73], 0.95),
    (8, .5, 35, [54, 57, 59, 62], [59, 66, 69, 74], 1.0),        # grandma beside her
    (8.5, .5, 45, [57, 62, 64, 69], [57, 64, 69, 74], 1.0),
    (9, 1.5, 38, [50, 54, 57, 61, 64], [62, 69, 73, 76], 1.0),   # end card
]
for b, n, lo, notes, arp, gain in CH:
    t0, d = b * BAR, n * BAR
    put(pad(notes, d + 0.15, attack=0.9 if b == 0 else 0.35), t0, send=0.5, gain=gain)
    if b >= 2:
        put(bass(lo, d), t0, send=0.05, gain=0.55 if b < 6 else 1.0)
    if 2 <= b < 9:
        for q in range(int(round(n * 8))):
            m, v = arp[[0, 1, 2, 3, 2, 1, 2, 3][q % 8]], 0.5 if q % 4 == 0 else 0.38
            put(piano(m, v * (0.8 if b < 6 else 1), 0.5), t0 + q * BEAT / 2, pan=-0.35 + 0.1 * (q % 8), send=0.35)
            if b < 4 and q % 2 == 0:
                put(bell(m + 12, 0.16), t0 + q * BEAT / 2, pan=0.3, send=0.7)

# melody: (bar, note, length)
for b, m, d in ((0.05, 78, 1.4), (.5, 74, 1.4), (1, 73, 1.2), (1.5, 69, 1.4), (2, 78, 1.2), (2.5, 81, .6), (2.75, 78, .6), (3, 83, 1.2), (3.5, 81, .6), (3.75, 76, .6),
                (6, 86, 2), (7, 83, 1.2), (7.5, 85, .6), (7.75, 81, .6), (8, 86, 1.2), (8.5, 85, .6), (8.75, 88, .6), (9, 86, 3), (9.5, 81, 1), (9.75, 78, 1.4)):
    put(piano(m, 0.55 if b < 4 else 0.74, d), b * BAR, pan=0.1, send=0.5)

# strands: bells thicken and climb, a low swell cut dead just before the reveal
SCALE = [74, 76, 78, 81, 83, 85, 86, 88, 90, 93, 95, 97, 98]
for _ in range(56):
    x = rng.random() ** 0.7
    put(bell(SCALE[int(rng.integers(0, 5) + x * 8)], 0.07 + 0.1 * x), 4 * BAR + 0.3 + x * 4.7, pan=rng.uniform(-0.8, 0.8), send=0.9)
n = int(SR * 2.9)
x = np.arange(n) / n
gate = np.minimum(1, (1 - x) / 0.02)
put(np.sin(2 * np.pi * np.cumsum(36 + 20 * x) / SR) * x**2 * 0.3 * gate, 6 * BAR - 2.96, send=0.2)
put(noise(2.9, 700, 6500)[:n] * x**3 * 0.08 * gate, 6 * BAR - 2.96, send=0.4)
for t0, g in ((6 * BAR, 1.0), (9 * BAR, 0.7)):
    tt = np.arange(int(SR * 1.6)) / SR
    put(np.sin(2 * np.pi * (48 * tt + 3.2 * (1 - np.exp(-tt / 0.05)))) * np.exp(-tt / 0.42) * 0.5 * g, t0, send=0.25)
    for k, m in enumerate((50, 57, 62, 66, 69, 73, 76)):
        put(piano(m, 0.6, 2.2), t0 + 0.03 * k, pan=-0.3 + 0.1 * k, send=0.5)
    for k, m in enumerate((86, 90, 93, 97, 100)):
        put(bell(m, 0.36), t0 + 0.05 + 0.08 * k, pan=-0.4 + 0.2 * k, send=0.75)
# breeze through the curtains: morning
y = noise(5.2, 400, 3000)
put(y * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 2 * 0.03, 7 * BAR, send=0.3)

exec("# ---------- shared reverb" + SRC.split("# ---------- shared reverb")[1])
