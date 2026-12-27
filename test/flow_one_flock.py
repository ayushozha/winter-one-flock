from playwright.sync_api import expect
import csv, os
def run(p,narrow,snap,out):
    if os.getenv('FLOCK_API') and p.url.startswith('http://127.0.0.1:'):
        p.goto(p.url+'?shared=1')
    e=p.locator
    def check(s):expect(e('#minimum')).to_have_text(str(s))
    check(14)
    p.wait_for_function("""Array.from(document.images).every(i=>i.complete)""")
    p.evaluate("""Promise.all(['marsh','birds'].map(f=>{const image=new Image();image.src='assets/'+f+'.png';return image.decode()}))""")
    focus={'hide':'[data-station="1"]','path':'[data-station="2"]','add':'.plus','egret':'output','min':'#minimum','invite':'#share','total':'#total'}
    snap('pier',focus)
    e('[data-station="1"]').click()
    expect(e('output').first).to_have_text('2')
    snap('hide',focus)
    e('[data-station="2"]').click()
    snap('path',focus)
    for i in range(2,5):
        e('.plus').first.click()
        expect(e('output').first).to_have_text(str(i))
        check(14+(i>3))
        snap('path'+str(i),focus)
    with p.expect_download() as export:e('#csv').click()
    with open(export.value.path(),newline='') as f:
        assert list(csv.reader(f))[-1]==['Total','14','11','12','15','37']
    e('#method').click()
    expect(e('#detail')).to_contain_text('Imagine')
    if not narrow:snap('method')
    e('#analyze').click()
    expect(e('#title')).to_have_text('15 to 37 birds',timeout=11500)
    if os.getenv('FLOCK_API'):expect(e('.kicker')).to_contain_text('Mastra')
    snap('report',{'title':'#title','table':'table'})
    p.keyboard.press('Escape')
    e('#share').click()
    snap('invite',{'start':'#create'} if e('#create').count() else {'start':'#title'})
    if os.getenv('FLOCK_API'):
        e('#create').click()
        expect(e('#link')).to_be_visible(timeout=12000)
        link=e('#link').input_value()
        assert '#room=' in link
        p2=p.context.browser.new_page(viewport=p.viewport_size)
        try:
            p2.goto(link)
            expect(p2.locator('#link')).to_be_visible(timeout=12000)
            expect(p2.locator('#minimum')).to_have_text('15')
            p2.locator('[data-station="1"]').click()
            for v in [6,7]:
                p2.locator('.plus').nth(1).click()
                expect(p2.locator('output').nth(1)).to_have_text(str(v))
            p.bring_to_front()
            expect(e('#minimum')).to_have_text('16',timeout=10000)
            e('.minus').first.click()
            check(15)
            p2.bring_to_front()
            expect(p2.locator('#minimum')).to_have_text('15',timeout=10000)
            p2.reload()
            expect(p2.locator('#minimum')).to_have_text('15',timeout=10000)
        finally:p2.close()
        e('#room').click()
        assert '#room' not in p.url
    else:p.keyboard.press('Escape')
    e('#reset').click()
    expect(e('#mode')).to_contain_text('02')
    expect(e('.minus').first).to_be_disabled()
    check(16)
    e('#reset').click()
    check(14)
    e('#reset').click()
    check(14)
