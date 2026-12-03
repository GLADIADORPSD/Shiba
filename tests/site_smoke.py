"""Run: python -m pip install playwright; python -m playwright install chromium; python tests/site_smoke.py."""
from argparse import ArgumentParser
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://site.example/Shiba/"

def route_local(page):
    def serve(route):
        rel = route.request.url.removeprefix(BASE).split("?", 1)[0]
        p = (ROOT / (rel or "index.html")).resolve()
        if p.is_relative_to(ROOT) and p.is_file():
            route.fulfill(path=p)
        else:
            route.fulfill(status=404)
    page.route(BASE + "**", serve)

def settled(page):
    expect(page.locator(".flying")).to_have_count(0)

def open_profile(page, label):
    page.get_by_role("link", name=label).click()
    expect(page.get_by_role("dialog")).to_be_visible()
    settled(page)

def run(browser, width, reduced):
    page = browser.new_page(viewport={"width": width, "height": 844}, has_touch=width<500,
        is_mobile=width<500, reduced_motion="reduce" if reduced else "no-preference")
    route_local(page)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE)
    expect(page.locator(".site-nav")).to_have_css("position","fixed")
    assert page.evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth")
    page.get_by_role("link", name="Descer para a árvore da família").click()
    expect(page).to_have_url(BASE+"#arvore")
    dante = page.locator("[data-id=dante]")
    dante.click()
    expect(page.get_by_role("dialog", name="Dante")).to_be_visible()
    expect(page.locator("#detail-role")).to_have_text("Filho de Penélope e Yuri")
    settled(page)
    page.get_by_role("button", name="Voltar à árvore").click()
    expect(dante).to_be_focused()
    open_profile(page, "Demiurgo Shiba Irmão · primeiro Shiba")
    page.get_by_role("link", name="Aiko Shiba", exact=True).click()
    expect(page.get_by_role("dialog", name="Aiko Shiba")).to_be_visible()
    settled(page)
    page.get_by_role("link", name="Marcos Shiba", exact=True).click()
    expect(page.get_by_role("dialog", name="Marcos Shiba")).to_be_visible()
    page.get_by_role("button", name="Voltar à árvore").click()
    expect(page.locator("[data-id=marcos]")).to_be_focused()
    open_profile(page, "Galanti Amigo da família · Fury e Sakura")
    expect(page.locator("#return-label")).to_have_css("white-space","nowrap")
    page.get_by_role("button", name="Voltar aos conhecidos").click()
    expect(page.locator("[data-id=galanti]")).to_be_focused()
    page.get_by_role("link",name="História",exact=True).click()
    expect(page).to_have_url(BASE+"historia.html")
    page.get_by_role("link",name="Descer para a cronologia").click()
    expect(page).to_have_url(BASE+"historia.html#timeline")
    page.get_by_role("link",name="Galeria",exact=True).click()
    expect(page.get_by_role("heading",name="Galeria da família")).to_be_visible()
    expect(page.locator(".photo small")).to_have_count(0)
    page.get_by_role("button",name="Ampliar: O retrato dos três irmãos").click()
    expect(page.get_by_role("dialog",name="Álbum da família")).to_be_visible()
    page.get_by_role("button",name="Próxima imagem").click()
    expect(page.locator("#phototitle")).to_contain_text("2/4")
    page.goto(BASE+"#album")
    expect(page).to_have_url(BASE+"galeria.html#album")
    page.goto(BASE+"index.html#c07")
    expect(page).to_have_url(BASE+"historia.html#c07")
    page.goto(BASE+"#amigos")
    expect(page).to_have_url(BASE+"#conhecidos")
    page.goto(BASE+"biografias/demiurgo.html")
    expect(page.locator("video")).to_have_attribute("preload","metadata")
    assert not errors, errors
    page.close()
    print(f"OK {width}px (movimento reduzido: {reduced})")

if __name__ == "__main__":
    parser=ArgumentParser()
    parser.add_argument("--engine",choices=["chromium","webkit"],default="chromium")
    parser.add_argument("--executable")
    args=parser.parse_args()
    with sync_playwright() as p:
        opts={"executable_path":args.executable} if args.executable else {}
        browser=getattr(p,args.engine).launch(**opts)
        for width,reduced in [(320,True),(390,False),(768,True),(1440,False)]:
            run(browser,width,reduced)
        browser.close()
