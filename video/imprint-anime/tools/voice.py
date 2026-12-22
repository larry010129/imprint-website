"""Dialogue for the anime ad, spoken by Kokoro-82M (Apache-2.0) on this machine; nothing is sent anywhere.
Run: python tools/voice.py MODEL.onnx VOICES_DIR VOCAB_CONFIG.json [info]   (needs onnxruntime, misaki[zh], numpy)
Writes assets/audio/voice.wav and voice.js, or voice-info.* for the hook-and-facts ad (subtitles plus mouth-opening curves at 30 fps)."""
import json, sys, wave
from pathlib import Path
import numpy as np, onnxruntime as ort
from misaki import zh

HERE, SR, INFO = Path(__file__).resolve().parent.parent, 44100, "info" in sys.argv[4:]
DUR, TAG = (60.0, "-info") if INFO else (40.0, "")
VOCAB, NET, G2P = json.load(open(sys.argv[3]))["vocab"], ort.InferenceSession(sys.argv[1]), zh.ZHG2P()
# who: voice, speed, pitch factor, level
CAST = {"girl": ("zf_xiaoxiao", .82, 1.0, 1.0), "child": ("zf_xiaoyi", .8, 1.17, .95), "granny": ("zf_xiaobei", .92, .9, 1.05), "narr": ("zf_xiaoxiao", .88, .97, 1.0)}
if INFO:
    CAST.update(girl=("zf_xiaoxiao", 1.0, 1.0, 1.0), friend=("zf_xiaoyi", 1.0, 1.05, 1.0), narr=("zf_xiaoxiao", .95, .97, 1.0))
# start second, speaker, subtitle, text to read
LINES = [
    (1.0, "girl", "阿嬤，我找到妳的頭髮了。", "阿嬷，我找到你的头发了。"),
    (4.55, "girl", "我好想妳。", "我好想你。"),
    (7.1, "child", "阿嬤！", "阿嬷！"),
    (9.75, "granny", "來，阿嬤幫妳梳頭髮。", "来，阿嬷帮你梳头发。"),
    (12.8, "child", "阿嬤，妳要一直陪我喔！", "阿嬷，你要一直陪我喔！"),
    (15.6, "granny", "好，阿嬤一直陪著妳。", "好，阿嬷一直陪着你。"),
    (19.5, "narr", "一縷髮絲，在台灣慢慢長成晶體。", "一缕发丝，在台湾，慢慢长成晶体，"),
    (24.4, "narr", "成為一顆真鑽石。", "成为一颗真钻石。"),
    (27.3, "girl", "阿嬤，妳看，好漂亮。", "阿嬷，你看，好漂亮。"),
    (30.9, "granny", "傻孩子，阿嬤一直都在。", "傻孩子，阿嬷一直都在。"),
    (35.3, "narr", "", "铭印钻石。把最深的情感，铭印成永恒。"),
]
if INFO:  # first number is the pause before the line; scenes take their cues from the real timings
    LINES = [
        (.12, "girl", "這顆鑽石，是我阿嬤。", "这颗钻石，是我阿嬷。"),
        (.12, "friend", "蛤？鑽石是妳阿嬤？", "啊？钻石是你阿嬷？"),
        (.15, "girl", "用她的頭髮做的，真鑽石。", "用她的头发做的，真钻石。"),
        (.12, "friend", "頭髮怎麼變鑽石？", "头发怎么变钻石？"),
        (.2, "girl", "先準備一顆雞蛋大小的頭髮，", "先准备一颗鸡蛋大小的头发，"),
        (.12, "girl", "萃取裡面的碳元素，", "萃取里面的碳元素，"),
        (.12, "girl", "在台灣的實驗室，長七十到九十天。", "在台湾的实验室，长七十到九十天。"),
        (.2, "friend", "我怎麼知道是真的？", "我怎么知道是真的？"),
        (.12, "girl", "每顆都有保證卡，還能預約，親眼看它長大。", "每颗都有保证卡，还能预约，亲眼看它长大。"),
        (.15, "friend", "那一定很貴吧？", "那一定很贵吧？"),
        (.12, "girl", "兩萬四起。", "两万四起。"),
        (.45, "girl", "現在，她每天都陪著我。", "现在，她每天都陪着我。"),
        (.5, "narr", "", "铭印钻石。上网，马上试算价格。"),
    ]
# Taiwan readings and tone sandhi the G2P misses
FIX = [("a→ma→", "a→ma↘"), ("tʰou↗fa↘", "tʰou↗fa↓"), ("fa→sɨ→", "fa↓sɨ→"), ("i→ly↓", "i↘ly↓"), ("i→kʰɤ→", "i↘kʰɤ→"), ("ʨi→ʨʰi↗", "ʨi↗ʨʰi↗"), ("xau↓ɕja↓ŋni↓", "xau↗ɕja↗ŋni↓"), ("，", ", "), ("。", ". "), ("！", "! ")]


def speak(text, who):
    voice, speed, pitch, level = CAST[who]
    p = G2P(text); p = p[0] if isinstance(p, tuple) else p
    for a, b in FIX: p = p.replace(a, b)
    ids = [VOCAB[c] for c in p.strip() if c in VOCAB]
    st = np.fromfile(f"{sys.argv[2]}/{voice}.bin", np.float32).reshape(-1, 1, 256)[len(ids)]
    a = NET.run(None, {"input_ids": np.array([[0, *ids, 0]]), "style": st, "speed": np.array([speed / 1], np.float32)})[0].ravel()
    loud = np.flatnonzero(np.abs(a) > .012); a = a[max(0, loud[0] - 700): loud[-1] + 2400]
    a = np.interp(np.arange(0, len(a), 24000 * pitch / SR), np.arange(len(a)), a)  # pitch shift with the resample
    a[-1500:] *= np.linspace(1, 0, 1500); a[:200] *= np.linspace(0, 1, 200)
    v = a[np.abs(a) > .02]
    return a / np.sqrt((v ** 2).mean()) * .17 * level


track, curves, subs = np.zeros(int(SR * DUR)), {k: np.zeros(int(DUR * 30)) for k in CAST}, []
end = 0
for t, who, sub, text in LINES:
    t = t + end if INFO else t
    a = speak(text, who); end = t + len(a) / SR; i = int(t * SR); track[i:i + len(a)] += a
    n = SR // 30; e = np.array([np.sqrt((a[k * n:(k + 1) * n] ** 2).mean()) for k in range(len(a) // n)]); e = np.clip(e / np.percentile(e, 88), 0, 1)
    f = int(t * 30); curves[who][f:f + len(e)] = np.maximum(curves[who][f:f + len(e)], np.convolve(e, [.2, .6, .2], "same"))
    subs.append([round(t, 2), round(t + len(a) / SR, 2), who, sub]); print(subs[-1])
if INFO:
    DUR = round(end + 2.4, 1); track = track[:int(SR * DUR)]; curves = {k: v[:int(DUR * 30)] for k, v in curves.items()}
track = np.tanh(track * 1.1) / 1.1
(HERE / "assets/audio").mkdir(parents=True, exist_ok=True)
with wave.open(str(HERE / f"assets/audio/voice{TAG}.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(track, -1, 1) * 32767).astype(np.int16).tobytes())
js = {k: "".join(chr(48 + int(round(9 * x))) for x in v) for k, v in curves.items()}
(HERE / f"voice{TAG}.js").write_text("// Written by tools/voice.py: [start, end, speaker, subtitle] and mouth opening 0-9 per frame.\nconst SUBS = " + json.dumps(subs, ensure_ascii=False) + ";\nconst MOUTH = " + json.dumps(js) + ";\n" + (f"const LEN = {DUR};\n" if INFO else ""), encoding="utf-8")
