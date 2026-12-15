"""Browser acceptance check. Uses temporary profiles and a temporary database."""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from time import sleep
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

HERE = Path(__file__).resolve().parent
URL = "http://127.0.0.1:8787"

def run(temp):
    env = {**os.environ, "NT_PILOT_DB": str(temp/"sample.sqlite")}
    def admin(*args):
        return subprocess.check_output([sys.executable, HERE/"server.py", *args], env=env, text=True).strip()
    server = subprocess.Popen([sys.executable, HERE/"server.py", "serve"], env=env)
    try:
        for _ in range(100):
            try:
                with urlopen(URL, timeout=1): break
            except OSError: sleep(.1)
        with sync_playwright() as pw:
            def profile(name):
                return pw.chromium.launch_persistent_context(temp/name, executable_path=shutil.which("google-chrome"), headless=True)
            def login(page, user, role):
                page.goto(URL)
                page.locator("#invite").fill(admin("invite", user, role))
                page.locator("#join button").click()
                expect(page.locator("#status")).to_have_text("همگام شد")
            def create(page, item):
                page.locator("#device").fill("demo")
                page.locator("#item").fill(item)
                page.locator("#qty").fill("2")
                page.locator("#create button").click()
            wh = profile("warehouse")
            pm = profile("maintenance")
            w,m = wh.new_page(), pm.new_page()
            login(w,"W","warehouse")
            login(m,"M","maintenance")
            wh.set_offline(True)
            create(w,"sample-one")
            expect(w.locator("#status")).to_contain_text("باقی‌مانده: 1")
            wh.close()
            wh = profile("warehouse")
            w = wh.new_page()
            login(w,"W","warehouse")
            expect(w.locator("#rows li")).to_have_count(1)
            m.locator("#sync").click()
            m.once("dialog", lambda d: d.accept("DOC-1"))
            m.locator("#rows button").click()
            expect(m.locator("#rows")).to_contain_text("DOC-1")
            w.locator("#sync").click()
            w.locator("#rows button").click()
            expect(w.locator("#rows")).to_contain_text("حواله صادر شد")
            create(w,"sample-two")
            expect(w.locator("#rows li")).to_have_count(2)
            wh.set_offline(True)
            create(w,"offline-revoked")
            expect(w.locator("#status")).to_contain_text("باقی‌مانده: 1")
            admin("revoke","W")
            with w.expect_response(lambda r:r.url.endswith("/api/apply")) as reply:
                wh.set_offline(False)
            assert reply.value.status==401
            expect(w.locator("#status")).to_contain_text("باقی‌مانده: 1")
            m.locator("#sync").click()
            row=m.locator("#rows li").filter(has_text="sample-two")
            m.once("dialog",lambda d:d.accept("DOC-2"))
            row.locator("button").click()
            expect(row).to_contain_text("DOC-2")
            expect(m.locator("#rows li")).to_have_count(2)
            expect(m.locator("#rows")).not_to_contain_text("offline-revoked")
            wh.close()
            pm.close()
            print("PASS Chromium: offline queue, browser restart, login, voucher, revocation HTTP 401, continued authorized write")
    finally:
        server.terminate()
        server.wait(timeout=10)

if __name__=="__main__":
    with tempfile.TemporaryDirectory() as directory:
        run(Path(directory))
