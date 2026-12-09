import json
D='/home/claude/est1/E10'
P=[1.6+2.6*k for k in range(8)]  # inicio de cada parte
TR=[("B1",0,P[1]),("B2",P[1],P[1]+1.3),("B7",P[1]+1.3,P[2]),("B3",P[2],P[3]),("B5",P[3],P[4]),("B4",P[4],P[5]),("B6",P[5],P[6]),("B8",P[6],P[7]),("B2",P[7],23.0)]
tramos=[{"fondo":f,"t0":round(a,2),"t1":round(b,2)} for f,a,b in TR]
def tr_de(t): return max(i for i,x in enumerate(tramos) if x["t0"]<=t+1e-6)
S=[("t_e10",0.06,540,900,620,-3),
 ("t_tu",P[0]+0.15,300,720,330,-6),("t_negocio",P[0]+0.65,750,760,520,5),("t_suweb",P[0]+1.3,540,1180,600,-2),
 ("t_fondo1",P[1]+0.15,540,820,620,-4),("t_cambia",P[1]+1.4,520,1000,560,4),("o_estrella_dorada",P[1]+1.8,820,600,330,10),
 ("f_duda",P[2]+0.15,300,880,430,-6),("t_teescriben",P[2]+0.7,790,690,440,4),("f_feliz",P[2]+1.3,780,1300,430,6),
 ("o_bolsa_de_compras",P[3]+0.15,320,800,420,-8),("o_check_verde_grande",P[3]+0.8,790,980,400,6),("t_pedido",P[3]+1.4,540,1370,480,-3),
 ("t_leefacil",P[4]+0.15,540,640,520,-3),
 ("o_whatsapp",P[5]+0.15,540,760,440,-5),("t_escribeme",P[5]+0.8,540,1200,640,3),
 ("t_rafaga",P[6]+0.1,540,560,640,-3),("o_estrella_dorada",P[6]+0.6,250,880,300,-12),("o_corazon_brillante",P[6]+0.78,820,880,300,10),
 ("o_candado_dorado",P[6]+0.96,250,1220,290,8),("o_engranaje_dorado",P[6]+1.14,820,1230,300,-8),("o_carrito_compras",P[6]+1.32,540,1520,330,3),("o_check_verde_grande",P[6]+1.5,540,1060,280,-4),
 ("o_logo",P[7]+0.15,540,600,380,0),("t_impulso",P[7]+0.7,540,1060,500,-3),("t_web",P[7]+1.3,540,1440,640,2)]
st=[{"n":n,"t":round(t,2),"tr":tr_de(t),"x":x,"y":y,"w":w,"r":r} for n,t,x,y,w,r in S]
st[0]["fin"]=round(P[0]-0.02,2)
cfg={"total":23.0,"tramos":tramos,"stickers":st}
NOM=["Pop uno a uno","El fondo cambia por tramo","Foto con borde blanco","Objeto que flota y gira","Subtítulos cortos y grandes","Logo como sticker","Ráfaga de stickers","Cierre y vuelta al inicio (loop)"]
lab=[{"t0":0.0,"t1":P[0],"txt":"E10 · STICKERS POP · MUESTRA"}]+[{"t0":P[k],"t1":(P[k+1] if k<7 else 22.7),"txt":f"E10 · {k+1}/8 · {NOM[k].upper()}"} for k in range(8)]
txt="ASÍ SE LEEN LOS SUBTÍTULOS: CORTOS, GRANDES Y AL RITMO.".split(); t=P[4]+0.55; W=[]
for w in txt: W.append({"w":w,"s":round(t,2),"e":round(t+0.28,2)}); t+=0.3 if not w.endswith(':') else 0.5
open(D+'/hf/words.js','w').write('window.WORDS = '+json.dumps(W,ensure_ascii=False)+';\n')
html=open('/home/claude/est1/scripts/e10_plantilla.html').read().replace('__CFG__',json.dumps(cfg,ensure_ascii=False)).replace('__LAB__',json.dumps(lab,ensure_ascii=False)).replace('__P__',json.dumps(P))
open(D+'/hf/index.html','w').write(html)
# audio
fx=[["06_notificacion_a",0.05,-4]]
for i,s in enumerate(st[1:]): fx.append(["03_pop_ui_a" if i%2==0 else "03_pop_ui_b",s["t"],-3])
for x in tramos[1:]: fx.append(["01_whoosh_rapido_a",x["t0"]-0.12,-4])
fx+= [["15_zoom_a",P[3]+0.15,-8],["13_check_a",P[3]+0.8,-6],["06_notificacion_b",P[5]+0.15,-4],["07_riser_a",P[6]-0.9,-10],["08_impacto_a",P[6]+0.1,-6],["10_brillo_a",P[7]+0.15,-6],["13_check_b",P[7]+1.3,-6]]
mus=[{"snd":"SND01","ini":0,"fin":P[1]},{"snd":"SND06","ini":P[1],"fin":P[4]},{"snd":"SND07","ini":P[4],"fin":P[6]},{"snd":"SND09","ini":P[6],"fin":P[7]},{"snd":"SND10","ini":P[7],"fin":23.0}]
json.dump({"total":23.0,"gain_db":-6,"musica":mus,"fx":fx},open(D+'/audio.json','w'),indent=0)
print(len(st),'stickers')
