"""Upbeat bed for the hook-and-facts ad (info.html). Accents land on the scene cuts read from voice-info.js.
Instruments, reverb and mix bus come from ../../imprint-reel/music/score.py."""
import json, re
from pathlib import Path

HERE = Path(__file__).resolve()
SRC = (HERE.parents[2] / "imprint-reel" / "music" / "score.py").read_text(encoding="utf-8")
exec(SRC.split("# ---------- harmony")[0])
SRC_TAIL = SRC.split("# ---------- shared reverb")[1]
JS = (HERE.parents[1] / "voice-info.js").read_text(encoding="utf-8")
CUES = [s[0] - 0.06 for s in json.loads(re.search(r"SUBS = (\[.*?\]);\n", JS, re.S).group(1))]
OUT = OUT.with_name("score-info.wav")
DUR = float(re.search(r"LEN = ([\d.]+)", JS).group(1))
BEAT = 60 / 112
N = int(SR * DUR)
L, R, SL, SRv = (np.zeros(N) for _ in range(4))
CH = [([54, 57, 62, 66], 38), ([57, 61, 64, 69], 45), ([54, 59, 62, 66], 35), ([55, 59, 62, 67], 43)]  # D A Bm G
WARM, END = CUES[11], CUES[12]


def thump(t0, g):
    tt = np.arange(int(SR * 0.5)) / SR
    put(np.sin(2 * np.pi * (50 * tt + 2.6 * (1 - np.exp(-tt / 0.04)))) * np.exp(-tt / 0.13) * g, t0, send=0.05)


def tick(t0, g, d=0.06):
    y = noise(d, 5000, 11000)
    put(y * np.linspace(1, 0, len(y)) ** 3 * g, t0, pan=0.25, send=0.1)


k = 0
while k * BEAT < DUR - 1.2:
    t, (notes, lo) = k * BEAT, CH[(k // 4) % 4]
    busy = CUES[1] <= t < WARM
    if k % 4 == 0:
        put(pad(notes, 4 * BEAT + 0.15, attack=0.2), t, send=0.5, gain=0.35 if busy else 0.75)
    if k % 2 == 0:
        put(bass(lo, 1.6 * BEAT), t, send=0.05, gain=0.7)
    if busy:
        thump(t, 0.32 if k % 2 == 0 else 0.0)
        if k % 2 == 1:
            tick(t, 0.09, 0.12)
        tick(t + BEAT / 2, 0.05)
    for h in range(2):
        put(piano(notes[(k * 2 + h * 3) % 4] + 12, 0.42 if h == 0 else 0.32, 0.3), t + h * BEAT / 2, pan=-0.25 + 0.5 * h, send=0.25)
    k += 1

for i, c in enumerate(CUES[1:], 1):  # a small sparkle on each cut
    put(bell(86 + [0, 4, 7][i % 3], 0.16), c, pan=0.3, send=0.6)
for t0, g in ((0, 0.8), (CUES[10], 1.0), (END, 0.8)):  # hook, price, logo
    thump(t0, 0.7 * g)
    for j, m in enumerate((62, 66, 69, 74, 78)):
        put(piano(m, 0.5 * g, 1.6), t0 + 0.02 * j, pan=-0.3 + 0.15 * j, send=0.45)
    for j, m in enumerate((86, 90, 93, 98)):
        put(bell(m, 0.28 * g), t0 + 0.05 * j, pan=-0.4 + 0.25 * j, send=0.7)
a, b = CUES[6], CUES[7]  # the diamond grows: rising bells
for j in range(18):
    put(bell([74, 76, 78, 81, 83, 86][j % 6] + 12 * (j // 9), 0.06 + 0.006 * j), a + 0.3 + (b - a - 0.5) * j / 18, pan=(-1) ** j * 0.5, send=0.7)

exec("# ---------- shared reverb" + SRC_TAIL)
