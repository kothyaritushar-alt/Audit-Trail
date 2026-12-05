"""Synthesised sound set for AUDIT TRAIL (original, licence-free).

Every sound here is generated from scratch with numpy, so the files can live in a
public repo with no third-party licence attached. They can later be swapped for
AI-generated takes with the same file names.
"""
import os
import subprocess
import sys

import numpy as np
from scipy import signal

SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else "out"
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(42)


def t(sec):
    return np.arange(int(SR * sec)) / SR


def env(n, a=0.005, d=0.2, curve=4.0):
    x = np.arange(n) / SR
    att = np.clip(x / max(a, 1e-4), 0, 1)
    dec = np.exp(-curve * np.maximum(x - a, 0) / max(d, 1e-4))
    return att * dec


def lp(x, fc, order=4):
    b, a = signal.butter(order, fc / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def hp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), "high")
    return signal.lfilter(b, a, x)


def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], "band")
    return signal.lfilter(b, a, x)


def noise(sec):
    return rng.standard_normal(int(SR * sec))


def pink(sec):
    n = int(SR * sec)
    w = rng.standard_normal(n)
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    return signal.lfilter(b, a, w)


def bell(freq, sec, partials=((1, 1), (2.76, 0.4), (5.4, 0.18), (8.93, 0.08)), decay=1.2):
    x = t(sec)
    out = np.zeros_like(x)
    for ratio, amp in partials:
        out += amp * np.sin(2 * np.pi * freq * ratio * x) * np.exp(-x * decay * ratio ** 0.6 * 3)
    return out


def room(x, wet=0.18, size=0.08):
    """Tiny feedback-delay reverb for a sense of space."""
    y = x.copy()
    for d, g in ((size, 0.5), (size * 1.37, 0.42), (size * 1.83, 0.33), (size * 2.41, 0.25)):
        k = int(SR * d)
        z = np.zeros(len(x) + k * 6)
        z[: len(x)] += x
        for i in range(1, 6):
            z[k * i: k * i + len(x)] += x * (g ** i)
        y = np.pad(y, (0, len(z) - len(y))) + wet * lp(z, 5000)[: len(z)] * 0.5
    return y


def stereo(x, width=0.0, delay_ms=0.0):
    k = int(SR * delay_ms / 1000)
    l = x
    r = np.concatenate([np.zeros(k), x])[: len(x)] if k else x
    if width:
        r = r * (1 - width) + lp(x, 3000) * width
    return np.stack([l, r], axis=1)


def save(name, x, gain_db=-1.0, fade=0.01):
    if x.ndim == 1:
        x = stereo(x)
    n = len(x)
    f = int(SR * fade)
    if f:
        x[-f:] *= np.linspace(1, 0, f)[:, None]
    peak = np.max(np.abs(x)) or 1
    x = x / peak * (10 ** (gain_db / 20))
    wav = os.path.join(OUT, name + ".wav")
    from scipy.io import wavfile
    wavfile.write(wav, SR, (x * 32767).astype(np.int16))
    mp3 = os.path.join(OUT, name + ".mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-codec:a", "libmp3lame", "-q:a", "3", mp3], check=True)
    os.remove(wav)
    print("wrote", mp3, f"{n / SR:.2f}s")


# ---------------------------------------------------------------- UI
def ui_click():
    n = noise(0.05)
    x = bp(n, 1800, 6500) * env(len(n), 0.0005, 0.012, 5)
    body = np.sin(2 * np.pi * 900 * t(0.05)) * env(len(n), 0.0005, 0.02, 6) * 0.5
    return x + body


def ui_select():
    x = bell(1320, 0.25, decay=2.5) * 0.6
    c = ui_click()
    x[: len(c)] += c
    return x


def correct():
    a = bell(1046.5, 0.9, decay=1.1)          # C6
    b = bell(1568.0, 0.9, decay=1.0)          # G6
    pad = int(SR * 0.085)
    b = np.concatenate([np.zeros(pad), b])[: len(a)]
    pencil = bp(noise(0.9), 2500, 8000) * env(int(SR * 0.9), 0.002, 0.05, 6) * 0.15
    return room(a * 0.8 + b * 0.7 + pencil, wet=0.25)


def wrong():
    x = t(0.45)
    tone = (np.sin(2 * np.pi * 196 * x) + 0.5 * np.sin(2 * np.pi * 185 * x)) * env(len(x), 0.004, 0.16, 4)
    tone2 = np.concatenate([np.zeros(int(SR * 0.13)), tone])[: len(x)]
    thud = lp(noise(0.45), 400) * env(len(x), 0.001, 0.05, 5) * 2
    return lp(tone * 0.6 + tone2 * 0.5 + thud, 2200)


def xp_gain():
    notes = [1318.5, 1568.0, 2093.0, 2637.0]
    out = np.zeros(int(SR * 0.9))
    for i, f in enumerate(notes):
        b = bell(f, 0.6, partials=((1, 1), (3.0, 0.2)), decay=2.0) * (0.7 - i * 0.08)
        s = int(SR * 0.055 * i)
        out[s: s + len(b)] += b[: len(out) - s]
    shimmer = hp(noise(0.9), 6000) * env(int(SR * 0.9), 0.05, 0.4, 3) * 0.08
    return room(out + shimmer, wet=0.3)


def rank_up():
    x = t(2.6)
    chord = [261.63, 329.63, 392.0, 523.25, 659.25]
    out = np.zeros_like(x)
    for i, f in enumerate(chord):
        det = 1 + (rng.random() - 0.5) * 0.004
        saw = signal.sawtooth(2 * np.pi * f * det * x) + 0.6 * signal.sawtooth(2 * np.pi * f * 1.003 * x)
        out += saw * (0.9 - i * 0.1)
    cutoff_env = np.clip(x / 0.6, 0, 1)
    sweep = np.zeros_like(out)
    seg = int(SR * 0.05)
    for k in range(0, len(out), seg):
        fc = 400 + 4200 * cutoff_env[k]
        sweep[k: k + seg] = lp(out[max(0, k - 2000): k + seg], fc, 2)[-len(out[k: k + seg]):]
    amp = np.clip(x / 0.35, 0, 1) * np.exp(-np.maximum(x - 1.4, 0) * 2.2)
    sparkle = xp_gain()
    s = np.zeros_like(out)
    s[int(SR * 0.4): int(SR * 0.4) + len(sparkle)] += sparkle[: len(s) - int(SR * 0.4)]
    return room(sweep * amp * 0.35 + s * 0.6, wet=0.3, size=0.1)


def stamp():
    x = t(0.7)
    thump = np.sin(2 * np.pi * (70 + 60 * np.exp(-x * 40)) * x) * env(len(x), 0.001, 0.12, 4)
    slap = bp(noise(0.7), 300, 3000) * env(len(x), 0.0008, 0.035, 6) * 1.4
    wood = (np.sin(2 * np.pi * 220 * x) + 0.4 * np.sin(2 * np.pi * 543 * x)) * env(len(x), 0.001, 0.09, 5) * 0.35
    lift = np.concatenate([np.zeros(int(SR * 0.32)), bp(noise(0.38), 1500, 6000) * env(int(SR * 0.38), 0.01, 0.06, 4) * 0.12])
    return room(thump * 1.2 + slap + wood + lift[: len(x)], wet=0.15)


def paper():
    sec = 0.6
    n = bp(noise(sec), 1200, 9000)
    am = np.abs(lp(rng.standard_normal(int(SR * sec)), 30)) * 6
    shape = np.sin(np.linspace(0, np.pi, len(n))) ** 0.8
    return n * am * shape


def message():
    a = bell(1760, 0.5, partials=((1, 1), (2, 0.15)), decay=2.4)
    b = bell(2349.3, 0.6, partials=((1, 1), (2, 0.15)), decay=2.0)
    pad = int(SR * 0.11)
    out = np.zeros(pad + len(b))
    out[: len(a)] += a
    out[pad:] += b * 0.9
    return room(out * 0.8, wet=0.25)


def alarm():
    x = t(2.4)
    lfo = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 2.0 * x))
    f = 440 + 120 * lfo
    phase = 2 * np.pi * np.cumsum(f) / SR
    tone = signal.square(phase, 0.5) * 0.4 + np.sin(phase) * 0.6
    tone = lp(tone, 2400) * np.clip(x / 0.05, 0, 1) * np.exp(-np.maximum(x - 1.9, 0) * 8)
    return room(tone * 0.6, wet=0.2)


def elevator():
    x = t(1.6)
    sweep = bp(noise(1.6), 200, 1800) * np.sin(np.linspace(0, np.pi, len(x))) ** 2 * 0.5
    ding = np.zeros_like(x)
    d = bell(1396.9, 1.0, decay=0.9)
    s = int(SR * 0.62)
    ding[s: s + len(d)] += d[: len(x) - s]
    return room(sweep + ding * 0.9, wet=0.35, size=0.11)


def typing():
    sec = 0.9
    out = np.zeros(int(SR * sec))
    pos = 0.0
    while pos < sec - 0.06:
        k = int(SR * pos)
        click = bp(noise(0.03), 1500, 7000) * env(int(SR * 0.03), 0.0003, 0.008, 5)
        click += lp(noise(0.03), 600) * env(int(SR * 0.03), 0.0005, 0.012, 5) * 0.6
        out[k: k + len(click)] += click * rng.uniform(0.5, 1.0)
        pos += rng.uniform(0.055, 0.12)
    return out


def boss_hit():
    x = t(1.4)
    boom = np.sin(2 * np.pi * (45 + 80 * np.exp(-x * 18)) * x) * env(len(x), 0.002, 0.5, 3)
    crack = hp(noise(1.4), 1500) * env(len(x), 0.0005, 0.05, 6) * 0.5
    return room(boom + crack, wet=0.3, size=0.12)


def unlock():
    x = t(1.0)
    clunk = lp(noise(1.0), 900) * env(len(x), 0.001, 0.04, 6)
    clunk2 = np.concatenate([np.zeros(int(SR * 0.09)), clunk])[: len(x)] * 0.8
    hum = np.sin(2 * np.pi * 110 * x) * np.clip((x - 0.15) / 0.2, 0, 1) * np.exp(-np.maximum(x - 0.3, 0) * 3) * 0.3
    chime = np.zeros_like(x)
    c = bell(880, 0.8, decay=1.4)
    s = int(SR * 0.2)
    chime[s: s + len(c)] += c[: len(x) - s] * 0.5
    return room(clunk + clunk2 + hum + chime, wet=0.25)


# ---------------------------------------------------------------- ambience (seamless loops)
def loopify(x, xf=2.0):
    k = int(SR * xf)
    head, body, tail = x[:k], x[k:-k], x[-k:]
    ramp = np.linspace(0, 1, k)[:, None] if x.ndim == 2 else np.linspace(0, 1, k)
    seam = tail * (1 - ramp) + head * ramp
    return np.concatenate([body, seam])


def ambience_night(sec=32):
    # rain on glass
    rain = lp(hp(pink(sec + 2), 400), 6000) * 0.35
    drops = np.zeros(int(SR * (sec + 2)))
    for _ in range(int((sec + 2) * 60)):
        k = rng.integers(0, len(drops) - 2000)
        f = rng.uniform(1800, 5200)
        d = np.sin(2 * np.pi * f * t(0.02)) * env(int(SR * 0.02), 0.0003, 0.006, 6)
        drops[k: k + len(d)] += d * rng.uniform(0.05, 0.25)
    # building hum: 50 Hz mains (Indian grid) + harmonics, plus HVAC air
    x = t(sec + 2)
    hum = (np.sin(2 * np.pi * 50 * x) * 0.5 + np.sin(2 * np.pi * 100 * x) * 0.3 + np.sin(2 * np.pi * 150 * x) * 0.1)
    hum *= 0.9 + 0.1 * np.sin(2 * np.pi * 0.07 * x)
    air = lp(pink(sec + 2), 500) * 0.25
    traffic = lp(pink(sec + 2), 180) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.03 * x + 1)) * 0.6
    l = rain + drops + hum * 0.05 + air + traffic
    r = lp(hp(pink(sec + 2), 400), 6000) * 0.35 + np.roll(drops, 9000) + hum * 0.05 + air + traffic
    st = np.stack([l, r], axis=1)
    return loopify(st)


def ambience_tension(sec=24):
    x = t(sec + 2)
    drone = np.zeros_like(x)
    for f, a in ((55, 1.0), (82.4, 0.5), (110.3, 0.35), (164.8, 0.15)):
        drone += a * np.sin(2 * np.pi * f * x + np.sin(2 * np.pi * 0.11 * x) * 0.8)
    pulse = np.zeros_like(x)
    beat = 60 / 72
    k = 0.0
    while k < sec + 1.5:
        for off, amp in ((0, 1.0), (0.22, 0.6)):
            s = int(SR * (k + off))
            thump = np.sin(2 * np.pi * (48 + 30 * np.exp(-t(0.25) * 30)) * t(0.25)) * env(int(SR * 0.25), 0.003, 0.09, 4)
            pulse[s: s + len(thump)] += thump[: max(0, len(pulse) - s)] * amp
        k += beat
    air = lp(pink(sec + 2), 900) * 0.2
    mono = drone * 0.25 + pulse * 0.6 + air
    st = np.stack([mono + lp(pink(sec + 2), 300) * 0.05, mono], axis=1)
    return loopify(st)


def ambience_office(sec=30):
    x = t(sec + 2)
    room_tone = lp(pink(sec + 2), 700) * 0.4
    hvac = bp(pink(sec + 2), 120, 900) * 0.3
    keys = np.zeros_like(x)
    pos = 0.5
    while pos < sec:
        if rng.random() < 0.35:
            burst = typing()[: int(SR * rng.uniform(0.3, 0.9))] * 0.12
            k = int(SR * pos)
            keys[k: k + len(burst)] += burst[: len(keys) - k]
        pos += rng.uniform(1.2, 3.5)
    l = room_tone + hvac + keys
    r = lp(pink(sec + 2), 700) * 0.4 + hvac + np.roll(keys, 4000)
    return loopify(np.stack([l, r], axis=1))


def ambience_clock(sec=24):
    """Floor 3 siege room: quiet office air, a wall clock (tick-tock every second) and a slow low swell."""
    x = t(sec + 2)
    room_tone = lp(pink(sec + 2), 600) * 0.35
    hvac = bp(pink(sec + 2), 110, 800) * 0.22
    ticks = np.zeros_like(x)
    for k in range(int(sec + 2)):
        f = 2600 if k % 2 == 0 else 2150  # tick, tock
        n = int(SR * 0.035)
        click = (np.sin(2 * np.pi * f * t(0.035)) + 0.5 * np.sin(2 * np.pi * f * 1.51 * t(0.035))) * env(n, 0.0005, 0.012, 7)
        click = hp(click + noise(0.035) * env(n, 0.0002, 0.004, 9) * 0.6, 900)
        s0 = int(SR * k)
        ticks[s0: s0 + n] += click[: max(0, len(ticks) - s0)] * 0.32
    swell = np.sin(2 * np.pi * 49 * x) * (0.5 + 0.5 * np.sin(2 * np.pi * x / (sec / 2) - np.pi / 2)) * 0.06
    l = room_tone + hvac + room(ticks, wet=0.25, size=0.06)[: len(x)] + swell
    r = lp(pink(sec + 2), 600) * 0.35 + hvac + room(np.roll(ticks, 60), wet=0.25, size=0.06)[: len(x)] + swell
    return loopify(np.stack([l, r], axis=1))


# ---------------------------------------------------------------- player-journey set (Dec 2026)
def ui_hover():
    n = noise(0.03)
    return bp(n, 2500, 7000) * env(len(n), 0.0004, 0.006, 5) + np.sin(2 * np.pi * 1600 * t(0.03)) * env(len(n), 0.0004, 0.008, 6) * 0.25


def swish(sec, f0, f1, level=1.0):
    n = noise(sec)
    out = np.zeros_like(n)
    seg = int(SR * 0.01)
    for k in range(0, len(n), seg):
        u = k / len(n)
        fc = f0 * (f1 / f0) ** u
        lo, hi = max(120, fc * 0.6), min(SR / 2 - 200, fc * 1.6)
        out[k: k + seg] = bp(n[max(0, k - 1500): k + seg], lo, hi)[-len(n[k: k + seg]):]
    shape = np.sin(np.linspace(0, np.pi, len(n))) ** 1.6
    return out * shape * level


def panel_open():
    return room(swish(0.3, 500, 3200) + paper()[: int(SR * 0.3)] * 0.15, wet=0.2)


def panel_close():
    return room(swish(0.22, 3000, 450) * 0.9, wet=0.15)


def streak():
    sec = 1.5
    x = t(sec)
    whoosh = swish(0.5, 180, 1400, 1.4)
    fire = np.zeros_like(x)
    fire[: len(whoosh)] += whoosh
    crackle = np.zeros_like(x)
    for _ in range(26):
        k = int(SR * rng.uniform(0.15, 1.2))
        c = bp(noise(0.012), 2000, 8000) * env(int(SR * 0.012), 0.0002, 0.003, 5)
        crackle[k: k + len(c)] += c * rng.uniform(0.2, 0.6)
    chime = np.zeros_like(x)
    for i, f in enumerate((1318.5, 1975.5)):      # E6, B6
        b = bell(f, 1.1, decay=1.0)
        s = int(SR * (0.32 + 0.11 * i))
        chime[s: s + len(b)] += b[: len(x) - s] * (0.75 - 0.15 * i)
    return room(fire * 0.55 + crackle * 0.5 + chime, wet=0.28)


def reward():
    sec = 2.4
    x = t(sec)
    out = np.zeros_like(x)
    for i, f in enumerate((523.25, 659.25, 783.99, 1046.5, 1318.5)):   # C5 E5 G5 C6 E6
        b = bell(f, 1.6, decay=0.8) * (0.8 - i * 0.06)
        s = int(SR * 0.075 * i)
        out[s: s + len(b)] += b[: len(x) - s]
    sub = np.sin(2 * np.pi * (55 + 40 * np.exp(-x * 14)) * x) * env(len(x), 0.002, 0.45, 3) * 0.7
    shimmer = hp(noise(sec), 7000) * env(len(x), 0.25, 0.9, 3) * 0.1
    pad = np.zeros_like(x)
    for f in (261.63, 329.63, 392.0):
        pad += np.sin(2 * np.pi * f * x) * np.clip((x - 0.35) / 0.3, 0, 1) * np.exp(-np.maximum(x - 0.8, 0) * 1.6) * 0.18
    return room(out + sub + shimmer + pad, wet=0.32, size=0.1)


def freeze():
    sec = 1.2
    x = t(sec)
    out = np.zeros_like(x)
    for i, f in enumerate((4186.0, 3520.0, 3135.9, 2637.0, 2349.3)):
        b = bell(f, 0.7, partials=((1, 1), (2.01, 0.25)), decay=2.2) * (0.6 - i * 0.05)
        s = int(SR * 0.06 * i)
        out[s: s + len(b)] += b[: len(x) - s]
    trem = 0.75 + 0.25 * np.sin(2 * np.pi * 14 * x)
    frost = bp(noise(sec), 5000, 12000) * env(len(x), 0.05, 0.5, 3) * 0.12
    return room(out * trem + frost, wet=0.35, size=0.09)


def blip():
    x = t(0.035)
    return (signal.square(2 * np.pi * 620 * x, 0.4) * 0.35 + np.sin(2 * np.pi * 620 * x) * 0.65) * env(len(x), 0.001, 0.016, 4)


def save_chime():
    a = bell(783.99, 0.55, partials=((1, 1), (2, 0.2)), decay=2.0)   # G5
    b = bell(1174.7, 0.7, partials=((1, 1), (2, 0.2)), decay=1.8)   # D6
    pad = int(SR * 0.09)
    out = np.zeros(pad + len(b))
    out[: len(a)] += a * 0.8
    out[pad:] += b
    return room(out, wet=0.22)


ONLY = set(filter(None, os.environ.get("ONLY", "").split(",")))
if ONLY:
    _real_save = save

    def save(name, x, gain_db=-1.0, fade=0.01):  # noqa: F811
        if name in ONLY:
            _real_save(name, x, gain_db, fade)


save("ui-click", ui_click(), -6)
save("ui-select", ui_select(), -8)
save("correct", correct(), -4)
save("wrong", wrong(), -6)
save("xp", xp_gain(), -6)
save("rank-up", rank_up(), -3)
save("stamp", stamp(), -2)
save("paper", paper(), -8)
save("message", message(), -7)
save("alarm", alarm(), -8)
save("elevator", elevator(), -5)
save("typing", typing(), -12)
save("boss-hit", boss_hit(), -3)
save("unlock", unlock(), -4)
save("amb-night", ambience_night(), -14, fade=0)
save("amb-tension", ambience_tension(), -12, fade=0)
save("amb-office", ambience_office(), -16, fade=0)
save("amb-clock", ambience_clock(), -7.5, fade=0)
save("ui-hover", ui_hover(), -20)
save("panel-open", panel_open(), -14)
save("panel-close", panel_close(), -16)
save("streak", streak(), -4)
save("reward", reward(), -3)
save("freeze", freeze(), -8)
save("blip", blip(), -16)
save("save", save_chime(), -8)
