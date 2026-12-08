# EST-1 · Mezcla de cada muestra (sin voz, 0 créditos): cama SND + efectos del kit v2 en cada parte + audio circular para el loop.
# Uso: python3 audio_muestra.py <carpeta_estilo> (lee <carpeta>/audio.json: total, partes [[snd,ini,fin]], ev [[efecto,t,ganancia]])
import sys, os, json, subprocess, tempfile, wave
import numpy as np
ENG = '/home/claude/impulso-video-engine/engine/sonido'; sys.path.insert(0, ENG); from sonido import mix_sonido
C = os.path.abspath(sys.argv[1]); cfg = json.load(open(C + '/audio.json')); T = cfg['total']; X = 0.30
D = tempfile.mkdtemp()
json.dump({'total': T + 0.6, 'offset': 0}, open(D + '/timing.json', 'w'))
json.dump({'total': T + 0.6, 'gain_db': -6, 'partes': [{'snd': s, 'ini': a, 'fin': b} for s, a, b in cfg['partes']]}, open(D + '/musica_plan.json', 'w'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', str(T + 0.7), '-q:a', '9', D + '/voice.mp3'], check=True)
largo = D + '/larga.m4a'; info = mix_sonido(D, [tuple(e) for e in cfg['ev']], 3.0, largo)
t = D + '/t.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', largo, '-ar', '48000', '-ac', '2', '-f', 'wav', t], check=True)
with wave.open(t) as w: a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float32) / 32768
n, x = int(T * 48000), int(X * 48000); a = np.pad(a, ((0, max(0, n + x - len(a))), (0, 0)))
out = a[:n].copy(); r = np.linspace(0, 1, x)[:, None]; out[:x] = a[:x] * r + a[n:n + x] * (1 - r)
n2 = -(-(n + 2048) // 1024) * 1024; out = np.concatenate([out, out[:n2 - n]])
with wave.open(t, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(48000); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t, '-c:a', 'aac', '-b:a', '160k', C + '/hf/audio_mix.m4a'], check=True)
print(json.dumps({k: v for k, v in info.items() if k != 'cues'}, ensure_ascii=False))
