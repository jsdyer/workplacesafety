"""Verify filters, reusable links, data, downloads and both layouts."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os, shutil, tempfile, threading
from functools import partial
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def check():
    captures=ROOT/'browser-checks'
    captures.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        shutil.copytree(ROOT/'dist',Path(tmp)/'workplacesafety')
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=tmp))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        base=os.getenv('CHECK_URL',f'http://127.0.0.1:{server.server_port}/workplacesafety/')
        options={'executable_path':os.getenv('CHROMIUM') or None}
        if base.startswith('https:') and os.getenv('HTTPS_PROXY'):
            options['proxy']={'server':os.environ['HTTPS_PROXY']}
        browser=pw.chromium.launch(**options)
        try:
            for width in [360,1220]:
                p=browser.new_page(viewport={'width':width,'height':900})
                p.set_default_timeout(65000)
                errors=[]
                p.on('pageerror',lambda msg:errors.append(str(msg)))
                if base.startswith('https:'):
                    p.route('**/*',lambda r:r.continue_() if r.request.method=='GET' and r.request.url.startswith('https://coolcode.ca/') else r.abort())
                p.goto(base,wait_until='domcontentloaded')
                p.wait_for_selector('#workspace')
                assert p.locator('#chart .bar').count()==14
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert 'Construction' in p.inner_text('#key')
                p.screenshot(path=captures/('mobile.png' if width==360 else 'desktop.png'),full_page=True)
                p.click('#starts button:nth-child(2)')
                p.select_option('#a','62')
                p.locator('#chart button').first.click()
                p.locator('#breakdown button').nth(1).click()
                assert p.input_value('#month')=='1'
                assert 'share' in p.inner_text('#subject')
                with p.expect_download() as download: p.click('#csv')
                assert 'Toronto' in download.value.path().read_text()
                before=p.inner_text('#key')
                p.reload(wait_until='domcontentloaded')
                p.wait_for_selector('#chart button')
                assert before==p.inner_text('#key')
                p.click('#bcTab')
                p.wait_for_selector('#stat')
                p.select_option('#stat','amount')
                assert '$7,619,582' in p.inner_text('#key')
                p.select_option('#edition','2021')
                assert '$7,895,572' in p.inner_text('#key')
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                p.click('#onTab')
                p.wait_for_selector('#measure')
                assert not errors,errors
                print('Passed',base,width,flush=True)
                p.close()
        finally:
            browser.close()
            server.shutdown()

if __name__=='__main__':check()
