import sys, subprocess, asyncio
from playwright.async_api import async_playwright
mode=sys.argv[1]  # test | full
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':540,'height':960},device_scale_factor=2)
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/muestra/index.html'); await pg.wait_for_function('window.READY===true')
        if mode=='test':
            ts=[float(x) for x in sys.argv[2].split(',')]
            t=0.0
            # avanzar en orden para que el polvo sea real
            fr=0
            while t<=max(ts)+1e-6:
                await pg.evaluate(f'renderFrame({t})')
                for x in ts:
                    if abs(x-t)<1/60: await pg.screenshot(path=f'/home/claude/muestra/t_{x:05.2f}.png')
                fr+=1; t=fr/30
        else:
            dur=await pg.evaluate('window.DUR'); n=int(dur*30)
            ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','/home/claude/est1/MG21/mudo.mp4'],stdin=subprocess.PIPE)
            for i in range(n):
                await pg.evaluate(f'renderFrame({i/30})')
                ff.stdin.write(await pg.screenshot(type='jpeg',quality=93))
                if i%150==0: print('frame',i,'/',n,flush=True)
            ff.stdin.close(); ff.wait()
        print('ERRORES:',errs[:5])
        await b.close()
asyncio.run(main())
