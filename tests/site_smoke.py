"""Browser checks. Install: pip install playwright && playwright install chromium webkit.
Run: python tests/site_smoke.py [--engine webkit] [--executable /path/to/chromium]."""
from argparse import ArgumentParser
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://site.example/Shiba/"

def route_local(page):
    def serve(route):
        rel = route.request.url.removeprefix(BASE).split("?", 1)[0]
        path = (ROOT / (rel or "index.html")).resolve()
        if path.is_relative_to(ROOT) and path.is_file():
            route.fulfill(path=path)
        else:
            route.fulfill(status=404, body="Not found")
    page.route(BASE + "**", serve)

def pinned(page):
    expect(page.locator("header.top")).to_have_css("position", "fixed")
    assert page.locator("header.top").evaluate("e=>e.getBoundingClientRect().top") == 0

def no_overflow(page):
    assert page.evaluate("innerWidth===document.documentElement.scrollWidth")

def check(browser, width, reduced):
    page = browser.new_page(viewport={"width":width,"height":844}, has_touch=width<500,
                            is_mobile=width<500, reduced_motion="reduce" if reduced else "no-preference")
    route_local(page)
    errors, missing = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: missing.append(r.url) if r.status>=400 else None)
    page.goto(BASE, wait_until="networkidle")
    pinned(page)
    no_overflow(page)
    expect(page.get_by_role("heading",name="Família Shiba",exact=True)).to_be_visible()
    assert page.locator(".shiba-cover-image").evaluate("el=>el.complete && el.currentSrc.includes('.webp')")
    page.get_by_role("link",name="Explorar a árvore").click()
    expect(page).to_have_url(BASE+"#arvore")
    pinned(page)
    expect(page.locator(".genealogy")).to_have_css("border-top-width","0px")
    page.wait_for_function("parseFloat(document.querySelector('#progress').style.width) > 0")
    children = ["dante","noah","alice","jc"]
    if width <= 800:
        expect(page.locator(".gene-scroll")).to_be_hidden()
        actual = page.locator(".map-shared-children [data-member]").evaluate_all("es=>es.map(e=>e.dataset.member)")
        assert actual == children
        dante = page.locator(".gene-mobile [data-member=dante]")
        dante.focus()
        assert page.locator(".map-highlight").evaluate("e=>e.getTotalLength()") > 0
        if reduced:
            assert page.locator(".map-highlight").evaluate("e=>e.getAnimations().length") == 0
    else:
        expect(page.locator(".gene-mobile")).to_be_hidden()
        actual = page.locator('[data-gene-edge="children"]').get_attribute("data-family-children")
        assert actual.split() == children
        dante = page.locator(".gene-scroll [data-member=dante]")
    dante.scroll_into_view_if_needed()
    y = page.evaluate("scrollY")
    dante.click()
    expect(page.get_by_role("heading",name="Dante",exact=True)).to_be_visible()
    expect(page.locator("#bio-role")).to_have_text("Filho de Penélope e Yuri")
    page.get_by_role("button",name="Fechar biografia").click()
    expect(dante).to_be_focused()
    assert abs(page.evaluate("scrollY") - y) < 4
    page.get_by_role("link",name="Conhecidos",exact=True).click()
    expect(page.get_by_text("Galanti",exact=True)).to_have_css("opacity","1")
    galanti = page.get_by_role("button",name="Ler biografia de Galanti")
    galanti.press("Enter")
    expect(page.get_by_role("heading",name="Galanti",exact=True)).to_be_visible()
    page.keyboard.press("Escape")
    expect(galanti).to_be_focused()
    photo = page.locator(".gallery .photo").first
    photo.click()
    expect(page.get_by_role("dialog",name="Álbum da família")).to_be_visible()
    expect(page.locator("#phototitle")).to_contain_text("1/4")
    assert page.locator("#large").get_attribute("src") == "assets/photo-1.jpg"
    if reduced:
        assert page.locator("#large").evaluate("e=>e.getAnimations().length") == 0
    page.keyboard.press("ArrowRight")
    expect(page.locator("#phototitle")).to_contain_text("2/4")
    page.keyboard.press("Escape")
    expect(photo).to_be_focused()
    page.get_by_role("link",name="Ler a história completa").click()
    expect(page).to_have_url(BASE+"historia.html")
    pinned(page)
    page.locator('a[href="#c05"]').click()
    expect(page.locator(".archive-current")).to_have_text("Penélope encontra os Shiba")
    expect(page.locator('a[href="#c05"]')).to_have_attribute("aria-current","location")
    page.goto(BASE+"index.html#c07")
    expect(page).to_have_url(BASE+"historia.html#c07")
    page.goto(BASE+"biografias/demiurgo.html")
    expect(page.locator("video")).to_have_attribute("preload","metadata")
    pinned(page)
    assert not errors, errors
    assert not missing, missing
    print(f"OK {width}px / {'movimento reduzido' if reduced else 'movimento normal'}")
    page.close()

def run():
    p = ArgumentParser()
    p.add_argument("--engine", choices=["chromium","webkit","firefox"], default="chromium")
    p.add_argument("--executable")
    args = p.parse_args()
    with sync_playwright() as playwright:
        opts = {"executable_path":args.executable} if args.executable else {}
        if args.engine == "chromium":
            opts["args"] = ["--no-sandbox"]
        browser = getattr(playwright,args.engine).launch(**opts)
        for w, reduced in [(320,True),(390,False),(768,True),(1440,False)]:
            check(browser,w,reduced)
        page=browser.new_page(viewport={"width":390,"height":844})
        route_local(page);page.goto(BASE)
        page.evaluate("document.documentElement.style.fontSize='200%'")
        page.wait_for_function("""() => +getComputedStyle(document.documentElement).getPropertyValue('--shiba-nav-rendered').replace('px','') >= document.querySelector('header.top').getBoundingClientRect().height""")
        pinned(page);no_overflow(page)
        expect(page.locator(".map-shared-children [data-member=dante]")).to_be_visible()
        print("OK texto ampliado a 200%")
        page.close()
        page=browser.new_page(java_script_enabled=False,viewport={"width":390,"height":844})
        route_local(page);page.goto(BASE)
        expect(page.locator(".gene-scroll")).to_be_visible()
        expect(page.get_by_role("link",name="História",exact=True)).to_be_visible()
        print("OK navegação e árvore de fallback sem JavaScript")
        browser.close()

if __name__ == "__main__":
    run()
