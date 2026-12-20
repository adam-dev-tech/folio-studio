import subprocess, os, re, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
launcher=os.environ.get('LAUNCHER','target/release/folio')
proc=subprocess.Popen([launcher],stdout=subprocess.PIPE,env=dict(os.environ,FOLIO_NO_OPEN='1'))
try:
 url=re.search('http://[^ ]+',proc.stdout.readline().decode())[0]
 with sync_playwright() as pw,tempfile.TemporaryDirectory() as tmp:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page()
    p.set_default_timeout(30000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)[:100]))
    p.on('request',lambda r:errors.append(r.url[:80]) if r.url.startswith("http") and not r.url.startswith(url) else None)
    p.goto(url)
    p.get_by_text("Try sample project").click()
    im=Image.new('RGB',(900,180),'white')
    ImageDraw.Draw(im).text((20,30),'SOLAR ENERGY',font=ImageFont.truetype('DejaVuSans.ttf',72),fill='black')
    f=Path(tmp)/"scan.pdf"
    im.save(f,"PDF")
    p.set_input_files('#files',f)
    p.locator('#active option').nth(2).wait_for(state='attached')
    assert 'SOLAR ENERGY' in p.evaluate('doc.text')
    print('Scanned PDF passed')
    p.evaluate('media()')
    p.set_input_files('#source',os.environ['FOLIO_TEST_AUDIO'])
    p.get_by_text('Import locally').click()
    p.locator('#active option').nth(3).wait_for(state='attached')
    assert 'country' in p.evaluate('doc.text')
    print('Audio import passed')
    p.evaluate('launch(24)')
    p.fill('#question','What did the speaker say about country?')
    p.get_by_text('Ask local model').click()
    p.locator('#output').filter(has_not_text='Running local model').wait_for(state='visible')
    print(p.inner_text('#output')[:160])
    assert 'failed' not in p.inner_text('#output').lower()
    assert not errors,errors
    b.close()
finally:
 proc.terminate();proc.wait()
