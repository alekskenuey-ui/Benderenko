#!/usr/bin/env python3
"""Переробляє архів лендинга 7 Leads (PHP) на статичний і додає картку на головну.

  python3 -I _tools/add_landing.py <архів.zip> <slug> [--category home|auto|gadgets|outdoor]
"""
import argparse, json, math, re, shutil, sys, tempfile, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SETTINGS = json.loads((ROOT / "_tools/settings.json").read_text("utf-8"))
ASSETS = {".css", ".js", ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".ico",
          ".woff", ".woff2", ".ttf", ".eot", ".mp4", ".webm"}
PIXEL_JS = "(new URLSearchParams(location.search).get('pixel')||'%s').replace(/\\D/g,'')"


def cfg_value(cfg, name):
    m = re.search(r'\$%s\s*=\s*"?([^";]*)"?;' % name, cfg)
    if not m:
        sys.exit(f"У _config.php немає ${name}")
    return m.group(1).strip()


def render(src, cfg):
    """Підставляє значення замість PHP-вставок. Невідома вставка = помилка."""
    price, sale = float(cfg["price"]), float(cfg["sale"])
    values = {"sale": cfg["sale"], "currency": cfg["currency"],
              "landing_price": cfg["price"], "price_old": str(math.floor(price / (100 - sale) * 100))}
    pixel = SETTINGS["pixel"]
    src = re.sub(r'<\?php\s+include\("_config\.php"\);\s*\?>\s*', "", src)
    src = re.sub(r'fbq\("init",\s*"<\?=\s*\$_REQUEST\[pixel\][^?]*\?\?\s*\'\';\?>"\)',
                 lambda m: 'fbq("init", %s)' % (PIXEL_JS % pixel), src)
    src = re.sub(r'<noscript>\s*<img[^>]*facebook\.com/tr.*?</noscript>', "", src, flags=re.S)

    def sub(m):
        code = m.group(1).strip().rstrip(";").strip()
        d = re.fullmatch(r"!empty\((\$\w+\['\w+'\])\)\s*\?\s*\1\s*:\s*'(.*)'", code, re.S)
        if d:
            return d.group(2)
        v = re.fullmatch(r"\$(\w+)", code)
        if v and v.group(1) in values:
            return values[v.group(1)]
        if code == "echo http_build_query($_GET)":
            return ""
        sys.exit(f"Невідома PHP-вставка: {code[:80]}")

    return re.sub(r"<\?(?:php\s|=)(.*?)\?>", sub, src, flags=re.S)


def drop_reviews(html):
    """Прибирає секцію з картинками відгуків (img/rev*) і посилання меню на неї."""
    ids = []
    def cut(m):
        ids.extend(re.findall(r'^<section\b[^>]*\bid="([^"]+)"', m.group(0)))
        return ""
    html = re.sub(r"<section\b(?:(?!<section\b|</section>).)*?img/rev\d.*?</section>", cut, html, flags=re.S)
    for i in ids:
        html = re.sub(r'(<li\b[^>]*>\s*)?<a\b[^>]*href="/?#%s"[^>]*>.*?</a>(\s*</li>)?' % re.escape(i), "", html, flags=re.S)
    return html


def build(zip_path, slug, category):
    if not re.fullmatch(r"[a-z0-9-]+", slug) or slug in ("assets", "legal"):
        sys.exit("slug: лише малі латинські літери, цифри та дефіс")
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp)
        zipfile.ZipFile(zip_path).extractall(src)  # zipfile відкидає ../ у шляхах
        cfg_text = (src / "_config.php").read_text("utf-8")
        cfg = {k: cfg_value(cfg_text, k) for k in
               ("offer_id", "products", "price", "sale", "country", "currency")}

        out = ROOT / slug
        shutil.rmtree(out, ignore_errors=True)
        for f in src.rglob("*"):
            rel = f.relative_to(src)
            if f.is_file() and not f.is_symlink() and f.suffix.lower() in ASSETS \
                    and not any(p.startswith(".") for p in rel.parts):
                (out / rel).parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(f, out / rel)

        main_js = out / "js/main.js"
        js_handles_slash = main_js.exists() and r"replace(/^\/#/" in main_js.read_text("utf-8")

        for name in ("index", "policy", "agreement", "warranty"):
            html = render((src / f"{name}.php").read_text("utf-8"), cfg)
            html = re.sub(r'href="(policy|agreement|warranty)\.php"', r'href="\1.html"', html)
            html = re.sub(r"(<head[^>]*>)", r'\1\n<meta name="robots" content="noindex, nofollow">', html, count=1)
            if name == "index":
                if not js_handles_slash:  # "/#x" з підпапки кинув би на головну
                    html = html.replace('href="/#', 'href="#')
                action = f'{SETTINGS["worker_url"]}/order?landing={slug}'
                html, n = re.subn(r'action="result\.php\?"', f'action="{action}"', html)
                if not n:
                    sys.exit("Не знайшов форму замовлення")
                html = html.replace("</body>", '<script src="../assets/order.js"></script>\n</body>')
                html = drop_reviews(html)
                if re.search(r"img/rev\d", html):
                    sys.exit("Відгуки лишилися на сторінці, перевірте розмітку")
                for f in (out / "img").glob("rev*"):
                    f.unlink()
                title = re.search(r"<title>(.*?)</title>", html, re.S).group(1).strip()
            (out / f"{name}.html").write_text(html, "utf-8")

        thanks = (ROOT / "_tools/thanks.html").read_text("utf-8")
        (out / "thanks.html").write_text(thanks.replace("__PIXEL__", PIXEL_JS % SETTINGS["pixel"]), "utf-8")

    offers_file = ROOT / "_tools/worker/offers.json"
    offers = json.loads(offers_file.read_text()) if offers_file.exists() else {}
    offers[slug] = {k: cfg[k] for k in ("offer_id", "products", "price", "sale", "country")}
    offers_file.write_text(json.dumps(offers, indent=2) + "\n")

    cat_file = ROOT / "assets/products.json"
    items = json.loads(cat_file.read_text("utf-8")) if cat_file.exists() else []
    image = next(p for p in ("img/offer.jpg", "img/offer.webp", "img/offer.png") if (ROOT / slug / p).exists())
    card = {"id": slug, "category": category, "title": title, "price": f'{cfg["price"]} грн',
            "image": f"/{slug}/{image}", "folder": f"/{slug}/"}
    items = [i for i in items if i["id"] != slug] + [card]
    cat_file.write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", "utf-8")
    print(f"OK {slug}: {title} — {cfg['price']} грн, оффер {cfg['offer_id']}/{cfg['products']}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("zip"); ap.add_argument("slug")
    ap.add_argument("--category", default="home", choices=["home", "auto", "gadgets", "outdoor"])
    a = ap.parse_args()
    build(a.zip, a.slug, a.category)
