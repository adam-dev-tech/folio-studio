from pathlib import Path
from playwright.sync_api import sync_playwright
from reportlab.pdfgen.canvas import Canvas
from docx import Document
import tempfile
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    root=Path(tmp)
    c=Canvas(str(root/'test.pdf')); c.drawString(60,670,'Offline evidence for solar power.'); c.save()
    d=Document();d.add_paragraph('Solar energy powers classrooms.');d.save(root/'test.docx')
    b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM'),args=['--no-sandbox'])
    p=b.new_page(offline=True)
    p.set_default_timeout(3500)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)[:200]))
    p.on("console",lambda e:print(e.text[:220]) if e.type=='error' else None)
    p.on("request",lambda r:errors.append(r.url[:80]) if r.url.startswith('http') else None)
    p.goto(Path('Folio-Studio.html').resolve().as_uri())
    p.get_by_text('Try sample project').click()
    for i in range(1,9):
        p.locator('nav button').nth(i).click()
        if i==5:
            p.locator("details summary").first.click()
            p.locator("input[type=number]").fill("1")
            assert "16 per group" in p.inner_text("details")
        if i==3:
            p.fill('#tag','demo');p.get_by_text('Add code').click()
        if i==8:
            p.locator('#answer0').fill('test');p.get_by_text('Check',exact=True).first.click()
    p.select_option('#active','0');p.locator('nav button').nth(2).click()
    for mode,expected in [("2","Pearson correlations"),("3","Sensitivity"),("4","CAAR")]:
        p.locator("#cols input").nth(2).check()
        p.select_option("#mode",mode)
        assert expected in p.inner_text("#stats")
    print(p.inner_text('#stats'))
    p.set_input_files('#files',[root/'test.pdf',root/'test.docx'])
    p.locator("#active option").nth(3).wait_for(state="attached")
    print(p.inner_text('#msg'),errors)
    print(p.evaluate('docs.map(d=>d.text.slice(0,40))'))
    p.fill('#q','solar');p.press('#q','Enter')
    assert p.locator('#hits article').count()==2
    with p.expect_download() as download:p.get_by_text('Save project').click()
    download.value.save_as(root/'demo.json')
    p.reload();p.set_input_files('#restore',root/'demo.json')
    p.locator("#active option").nth(3).wait_for(state="attached")
    assert p.evaluate('docs[1].codes[0].tag')=='demo'
    assert not errors,errors
    b.close()
