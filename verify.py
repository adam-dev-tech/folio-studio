import os,io,subprocess,json,re,urllib.request as u
from pathlib import Path
from playwright.sync_api import sync_playwright
from scipy import stats
import numpy as np,pandas as pd
from PIL import Image,ImageFont,ImageDraw
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
 p=b.new_page(offline=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:200]))
 p.on('request',lambda r:errors.append(r.url[:80]) if r.url.startswith('http') else None)
 p.goto(Path("Folio-Studio.html").resolve().as_uri())
 p.get_by_text("Try sample project").click()
 for i in range(39):
    p.evaluate('i=>{idx=i>=7&&i<14?0:1;go(0);catalog();launch(i)}',i)
    if i==4:assert '63' in p.inner_text('#output')
    if i==5:
        p.evaluate("document.querySelectorAll('.resp').forEach(x=>x.value=4);$('consent').checked=true;submitForm()")
        assert p.evaluate("doc.responses.length")==1
    if i==17:
        p.evaluate("docs[0].votes=['Include','Include'];docs[1].votes=['Exclude','Exclude'];agreement()")
        assert '1.000' in p.inner_text('#output')
    if i==25:p.evaluate('scoreQuiz()')
    if i==30:p.evaluate("slides(0);slides(1);$('deck').close()")
    if i==33:
        p.evaluate("document.querySelectorAll('input[type=number]').forEach(x=>x.value=3);moderate()")
        assert '9/12' in p.inner_text('#output')
    assert not errors,(i,errors)
 print('39 routes passed')
 p.evaluate('idx=0;go(2)')
 x=[1,2,4,3,6,5,4,2];y=[48,52,57,60,65,62,60,51]
 for m,test in [(6,stats.ttest_ind(x,y,equal_var=False)),(7,stats.f_oneway(x,y)),(10,stats.spearmanr(x,y))]:
    p.select_option('#mode',str(m));s=p.inner_text('#stats')
    print(s.splitlines()[-1]);assert str(float(format(test.statistic,'.6g'))) in s
 for m in [8,9,11,12]:
    print(p.evaluate('m=>extraStats([[0,1,2],[1,0,1],[2,0,4],[3,1,6],[4,0,3],[5,1,9]].map(r=>m<11?r.slice(0,2):r),m)',m))
 assert 'HTMT' in p.evaluate('pls([[1,3,4,5,6],[2,3,4,6,7],[3,4,5,7,9],[2,4,7,8,8]],2)')
 assert '1-' in p.evaluate('reducePatterns([[1,0,1],[1,1,1],[0,1,0]])')
 assert not errors,errors
 b.close()
proc=subprocess.Popen(['target/release/folio'],env=dict(os.environ,FOLIO_NO_OPEN='1'),stdout=subprocess.PIPE)
try:
 url=re.search('http://[^ ]+',proc.stdout.readline().decode())[0]
 def call(route,data):
    req=u.Request(url+route,data=data,headers={'Origin':url[:-1],'X-Folio':'1'})
    try:return u.urlopen(req,timeout=30).read()
    except u.HTTPError as e:raise RuntimeError(e.read())
 assert u.urlopen(url).read()==Path('Folio-Studio.html').read_bytes()
 rng=np.random.default_rng(113)
 a=rng.normal(size=(200,1));frame=pd.DataFrame(a+rng.normal(size=(200,5)),columns=['x1','x2','x3','x4','Y'])
 csv=frame.to_csv(index=False)
 assert np.allclose(frame,pd.read_csv(io.BytesIO(call('sav',call('write-sav',csv.encode())))))
 result=call('sem',json.dumps(['F =~ x1 + x2 + x3 + x4\nY ~ F',csv]).encode());assert b'CFI' in result
 im=Image.new('RGB',(900,130),'white');ImageDraw.Draw(im).text((25,15),'SOLAR ENERGY',font=ImageFont.truetype('DejaVuSans.ttf',70),fill='black')
 buf=io.BytesIO();im.save(buf,format='PNG')
 assert b'SOLAR ENERGY' in call('ocr',buf.getvalue())
 if os.getenv("FOLIO_TEST_AUDIO"):
    txt=call("audio",Path(os.environ["FOLIO_TEST_AUDIO"]).read_bytes()).decode();print(txt);assert "country" in txt.lower()
    reply=call("ask",b"What is the capital of France? Answer in one word.").decode();print(reply[:100]);assert "Paris" in reply
 print('Desktop server, SAV round trip, SEM and OCR passed')
finally:proc.terminate();proc.wait()
