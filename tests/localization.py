"""Run with Python Playwright after GITHUB_ACTIONS=true npm run build.

No production requests. Intercept the Pages build, including its 404 fallback.
Set CHROMIUM_PATH for an existing browser. All community reads return synthetic data. Use --empty for the empty feed.
"""
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json
import os
import re
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BUILD = Path(os.getenv("BUILD_PATH", ROOT / "dist/public")).resolve()
BASE = "https://medvade.test/medvade/"
COUNTRIES = ["usa", "uk", "australia", "canada", "germany", "ireland"]
ARTICLES = {
    "usa": ("usmle", "التحضير", "Step 1", "280 MCQs"),
    "uk": ("prioritisation-2026", "أولوية", "prioritisation", "statutory priority"),
    "germany": ("states-salaries-shifts", "ألمانيا", "Germany", "VKA"),
}
AR = re.compile("[ء-ي]")
FIXTURE = "--empty" not in sys.argv
errors = []
post = dict(id="p1", author_id="a1", author_name="Dr Example", title="Original title",
            topic="Countries", country_id="usa", post_type="discussion", body="Original text",
            created_at="2026-10-01T12:00:00Z", hidden=False, tags=["Study"],
            medweg_community_comments=[dict(id="c1", author_id="a2", author_name="Member",
                body="رد أصلي", hidden=False, created_at="2026-10-02T12:00:00Z")])


def serve(route):
    req = route.request
    url = urlsplit(req.url)
    if req.method != "GET":
        errors.append("Unexpected network write")
        return route.abort()
    if url.path == "/rest/v1/medweg_community_posts":
        return route.fulfill(json=[post] if FIXTURE else [], headers={"Access-Control-Allow-Origin": "*"})
    if not req.url.startswith(BASE):
        return route.fulfill(body="", content_type="text/css")
    path = unquote(url.path.removeprefix("/medvade/"))
    if req.resource_type == "document":
        return route.fulfill(path=BUILD / ("404.html" if path else "index.html"))
    asset = (BUILD / path).resolve()
    if BUILD.resolve() not in asset.parents or not asset.is_file():
        errors.append("Missing asset " + path)
        return route.fulfill(status=404)
    return route.fulfill(path=asset)


def test(browser, width):
    p = browser.new_page(viewport={"width": width, "height": 850}, reduced_motion="reduce")
    p.route("**/*", serve)
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("console", lambda m: errors.append(m.text[:140]) if m.type == "error" else None)
    p.set_default_timeout(30000)
    toggle = p.get_by_test_id("button-language-toggle")

    def check(lang="ar"):
        direction = "rtl" if lang == "ar" else "ltr"
        p.locator(f'html[dir="{direction}"][lang="{lang}"] main').first.wait_for()
        assert p.evaluate("localStorage.getItem('medvade-language')") == lang
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), (width, p.url, lang)

    def go(path="", lang="ar"):
        p.goto(BASE + path, wait_until="domcontentloaded")
        check(lang)

    def switch(lang):
        toggle.click()
        check(lang)

    go("", "en")
    original = p.locator("main").first.inner_text()
    if width < 600:
        p.get_by_test_id("button-mobile-menu").click()
        p.get_by_role("button", name="Switch to Arabic").last.click()
        check()
    else:
        switch("ar")
    assert p.locator('[data-testid^="card-pathway-"]').count() == 6
    for country in COUNTRIES:
        p.get_by_test_id("link-main-route-" + country).click()
        save = p.get_by_test_id("button-save-country-" + country)
        save.wait_for()
        check()
        assert "المتطلبات الأساسية" in p.locator("main").first.inner_text()
        assert p.locator('[data-source-language="en"]').inner_text().strip()
        nav = p.locator('main [data-source-language] nav a').all_inner_texts()
        assert len(nav) == 7 and all(AR.search(link) for link in nav), nav
        assert AR.search(save.inner_text())
        save.click()
        assert "تم الحفظ" in save.inner_text()
        switch("en")
        assert "Saved" in save.inner_text()
        save.click()
        switch("ar")
        p.get_by_test_id("link-back-countries").click()
        p.get_by_test_id("link-articles-" + country).click()
        p.locator("#article-library-heading").wait_for()
        check()
        cards = p.locator('main a[href*="/pathway-info/"]')
        assert cards.count() == int(country in ARTICLES)
        if country in ARTICLES:
            slug, ar, en, retained = ARTICLES[country]
            url = f"countries/{country}/pathway-info/{slug}"
            assert cards.first.get_attribute("href") == "/medvade/" + url
            assert AR.search(cards.first.locator("h3").inner_text())
            cards.first.click()
            p.wait_for_url(BASE + url)
            for action in ("click", "reload", "direct"):
                if action == "reload":
                    p.reload(wait_until="domcontentloaded")
                if action == "direct":
                    go(url + "?source=reader#top")
                check()
                assert ar in p.locator("h1").first.inner_text()
                assert "ترجمة عربية مراجعة" in p.get_by_role("note").first.inner_text()
                assert retained in p.locator("main").first.inner_text()
                assert all(AR.search(h) for h in p.locator("main h2").all_inner_texts())
                if country == "germany":
                    assert all(AR.search(h) for h in p.locator("thead th").all_inner_texts())
                    assert p.locator("tbody tr").count() == 4
                if country == "usa":
                    assert "280 MCQs maximum" in p.locator('main [lang=en]').all_inner_texts()
                if country == "uk":
                    assert p.locator('main section div[lang=en]').count() == 6
            switch("en")
            assert en in p.locator("h1").first.inner_text()
            assert p.get_by_role("note").count() == 0
            switch("ar")
        p.locator('header a[href="/medvade/"]').first.click()
        print(width, country, "OK", flush=True)

    switch("en")
    assert p.locator("main").first.inner_text() == original
    switch("ar")
    print(width, "English round-trip OK", flush=True)
    for path in ("auth", "auth?mode=sign-up", "auth?mode=reset", "privacy",
                 "unknown", "countries/unknown", "dashboard", "profile"):
        go(path)
        assert AR.search(p.locator("main h1").first.inner_text() if p.locator("main h1").count()
                         else p.locator("main").first.inner_text())
    stage = p.get_by_test_id("select-graduation-status")
    stage.select_option("Medical student")
    assert AR.search(stage.locator("option:checked").inner_text())
    switch("en")
    assert stage.input_value() == "Medical student"
    switch("ar")
    go("community")
    p.locator(".community-intro button").click()
    topic = p.locator(".community-composer select").nth(1)
    topic.select_option("Student life")
    switch("en")
    assert topic.input_value() == "Student life"
    switch("ar")
    if FIXTURE:
        p.get_by_text("Original text", exact=True).wait_for()
        assert p.locator(".community-topic-chip").inner_text() == "الدول"
        p.get_by_label("عرض ملف Dr Example").click()
        p.locator(".community-member-modal").wait_for()
        p.get_by_label("إغلاق الملف الشخصي").click()
        p.get_by_label("المزيد من إجراءات المنشور").click()
        assert "الإبلاغ" in p.locator(".community-report-modal").inner_text()
        p.locator(".community-report-modal button").first.click()
        p.locator(".community-post-card button.community-action").nth(2).click()
        p.get_by_text("رد أصلي", exact=True).wait_for()
    else:
        p.get_by_text("لم يُعثر على نقاشات", exact=True).wait_for()
    print(width, "profile, community and dialogs OK", flush=True)
    go("roadmap")
    p.locator('input[list="specialty-options"]').fill("Cardiology")
    p.locator('section[aria-labelledby="country-choice-heading"] select').select_option("Medical student")
    for country, count in zip(COUNTRIES, [23, 11, 9, 11, 10, 10]):
        p.locator('section[aria-labelledby="country-choice-heading"] button:has(h3)').nth(
            ["usa", "uk", "canada", "australia", "germany", "ireland"].index(country)).click()
        p.get_by_text("المتابعة إلى التقييم", exact=True).click()
        assert p.locator("#readiness-interview article").count() == count
        check()
        if country != COUNTRIES[-1]:
            p.get_by_text("تغيير الدولة", exact=True).click()
    p.get_by_text("احسب جاهزيتي", exact=True).click()
    check()
    assert AR.search(p.locator("#result-heading").inner_text())
    switch("en")
    assert "% prepared." in p.locator("#result-heading").inner_text()
    p.close()
    print(width, "forms, community, roadmap and dashboard OK", flush=True)


def check_catalog():
    catalog = json.loads((ROOT / "client/src/lib/ar.json").read_text())
    literals = set()
    for path in (ROOT / "client/src").rglob("*.tsx"):
        for key in re.findall(r'\bui\(("(?:[^"\\]|\\.)*")\)', path.read_text()):
            literals.add(json.loads(key))
    assert literals and not literals.difference(catalog), literals.difference(catalog)
    assert all(value.strip() for value in catalog.values())
    print(len(literals), "static UI keys covered", flush=True)


if __name__ == "__main__":
    check_catalog()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        for size in [1366, 390]:
            test(browser, size)
        browser.close()
    assert not errors, errors
    print("Passed without console or page errors")
