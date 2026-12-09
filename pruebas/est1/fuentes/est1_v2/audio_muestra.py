#!/usr/bin/env python3
"""Audio de una muestra EST-1 (sin voz): cama SND por parte (musica_fondo.construir) + efectos del kit v2 en su tiempo,
-14 LUFS, pico <= -1.5 dBTP, largo exacto = total. Uso: python3 audio_muestra.py <carpeta_muestra>  (lee audio.json; escribe hf/audio_mix.m4a)"""
import sys, json, subprocess, wave, os, re, numpy as np
R='/home/claude/impulso-video-engine'; sys.path.insert(0, R+'/engine/sonido')
import musica_fondo
D=sys.argv[1]; A=json.load(open(D+'/audio.json')); T=A['total']; SR=48000; N=int(round(T*SR))
json.dump({'gain_db':A.get('gain_db',-6),'partes':A['musica']}, open(D+'/musica_plan.json','w'))
def load(p):
    t='/tmp/_a.wav'; subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-ac','2','-ar','48000','-f','wav',t],check=True)
    with wave.open(t) as w: return np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float32)/32768
musica_fondo.construir(D, T, '/tmp/_cama.wav'); mix=np.zeros((N,2),np.float32); c=load('/tmp/_cama.wav')[:N]; mix[:len(c)]+=c
K=R+'/engine/assets/sound_kit_v2/'; cache={}
for n,t,g in A['fx']:
    if n not in cache: cache[n]=load(K+n+'.mp3')
    x=cache[n]*(10**(g/20)) if g<=0 else cache[n]*g; i=int(t*SR); x=x[:max(0,N-i)]; mix[i:i+len(x)]+=x
def wr(x,p):
    with wave.open(p,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
wr(mix,'/tmp/_m.wav')
o=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/_m.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1]); mix*=10**((-14.0-I)/20)
pk=np.abs(mix).max(); lim=10**(-4.0/20)
if pk>lim:  # limitador suave por muestra (sobremuestreo simple)
    mix=np.where(np.abs(mix)>lim*0.8, np.sign(mix)*(lim*0.8+(lim*0.2)*np.tanh((np.abs(mix)-lim*0.8)/(lim*0.2))), mix)
f=int(0.03*SR); mix[:f]*=np.linspace(0,1,f)[:,None]
wr(mix,'/tmp/_m2.wav')
subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_m2.wav','-c:a','aac','-b:a','192k','-t',str(T),D+'/hf/audio_mix.m4a'],check=True)
o=subprocess.run(['ffmpeg','-hide_banner','-i',D+'/hf/audio_mix.m4a','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
print('LUFS',re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1],'pico',re.findall(r'Peak:\s+(-?[\d.]+) dBFS',o)[-1])
