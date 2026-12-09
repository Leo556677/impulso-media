# Genera stickers PNG con borde blanco recortado (die-cut) para la muestra E10.
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
R='/home/claude/impulso-video-engine'; OUT=sys.argv[1]
F=R+'/engine/hyperframes/.deps/node_modules/@fontsource/anton/files/anton-latin-400-normal.woff'
def borde(im, px=22):
    a=im.split()[3]; d=a.filter(ImageFilter.MaxFilter(px*2+1)).filter(ImageFilter.GaussianBlur(1.2)).point(lambda v:255 if v>90 else 0)
    base=Image.new('RGBA',im.size,(255,255,255,0)); base.putalpha(d)
    w=Image.new('RGBA',im.size,(255,255,255,255)); w.putalpha(d)
    return Image.alpha_composite(w,im)
def texto(nombre, lineas, col, size=170, fg=(255,255,255)):
    f=ImageFont.truetype(F,size); pad=60
    ws=[f.getbbox(l) for l in lineas]; W=max(b[2]-b[0] for b in ws)+2*pad+40; H=sum(b[3]-b[1]+24 for b in ws)+2*pad+30
    im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle([pad-10,pad-10,W-pad+10,H-pad+10],radius=38,fill=col)
    y=pad+8
    for l,b in zip(lineas,ws):
        x=(W-(b[2]-b[0]))//2-b[0]; d.text((x,y-b[1]),l,font=f,fill=fg); y+=b[3]-b[1]+24
    borde(im).save(f'{OUT}/{nombre}.png')
def foto(nombre, src, box, w=520):
    im=Image.open(src).convert('RGB').crop(box); h=int(w*im.height/im.width); im=im.resize((w,h))
    m=Image.new('L',(w,h),0); ImageDraw.Draw(m).rounded_rectangle([0,0,w-1,h-1],radius=46,fill=255)
    c=Image.new('RGBA',(w+80,h+80),(0,0,0,0)); im=im.convert('RGBA'); im.putalpha(m); c.paste(im,(40,40),im)
    borde(c,26).save(f'{OUT}/{nombre}.png')
def objeto(nombre, src, w=520):
    im=Image.open(src).convert('RGBA'); bb=im.getbbox(); im=im.crop(bb); h=int(w*im.height/im.width); im=im.resize((w,h))
    c=Image.new('RGBA',(w+80,h+80),(0,0,0,0)); c.paste(im,(40,40),im); borde(c,22).save(f'{OUT}/{nombre}.png')
MG=(234,3,106); NA=(255,106,0); NE=(35,35,34); VE=(37,211,102)
texto('t_e10',['E10','STICKERS POP'],NE,150)
texto('t_tu',['TU'],MG); texto('t_negocio',['NEGOCIO'],NA); texto('t_suweb',['YA TIENE','SU WEB'],NE,140)
texto('t_fondo1',['EL FONDO'],MG); texto('t_cambia',['CAMBIA'],NA)
texto('t_teescriben',['TE','ESCRIBEN'],MG,150); texto('t_contesta',['¿QUIÉN','CONTESTA?'],NE,130)
texto('t_pedido',['PEDIDO','LISTO'],VE,150)
texto('t_leefacil',['SE LEE','FÁCIL'],NA,150)
texto('t_escribeme',['ESCRÍBEME'],VE,150)
texto('t_rafaga',['¡RÁFAGA!'],MG,170)
texto('t_web',['ESCRÍBEME','WEB'],MG,160); texto('t_impulso',['IMPULSO','DIGITAL'],NE,130)
foto('f_feliz',R+'/videos/r183b_reserva_50/hf/img/f2_recibe.jpg',(140,260,1000,1400))
foto('f_duda',R+'/videos/r183b_reserva_50/hf/img/f1_duda.jpg',(100,260,1000,1400))
B=R+'/engine/assets/banco_imagenes/png/'
for n in ['bolsa_de_compras_frente','check_verde_grande_frente','estrella_dorada_frente','corazon_brillante_frente','candado_dorado_frente','engranaje_dorado_frente','carrito_compras_frente','etiqueta_precio_frente']:
    objeto('o_'+n.replace('_frente',''),B+n+'.png',440)
objeto('o_whatsapp',R+'/engine/assets/brand/whatsapp/Digital_Glyph_Green_RGB_2026.png',380)
objeto('o_logo',R+'/engine/core/logo_badge.png',380)
print('ok')
