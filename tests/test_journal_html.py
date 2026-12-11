"""Free-form journal body: sanitizer, payload derivation, schema, rendering."""

from __future__ import annotations

from pathlib import Path

from app.content import ensure_journal_posts_schema, parse_journal_post_payload
from app.journal_html import (
    journal_html_first_image,
    journal_html_text,
    sanitize_journal_html,
)

IMG_A = "https://abc.supabase.co/storage/v1/object/public/site-images/page-images/a.webp"
IMG_B = "https://abc.supabase.co/storage/v1/object/public/site-images/page-images/b.webp"
ROOT = Path(__file__).resolve().parents[1]


def _base(**extra):
    return {"title": "展會紀錄", "posted_at": "2026-12-10", **extra}


def test_sanitize_keeps_text_and_images_in_order():
    html = f"<p>第一段</p><p><img src='{IMG_A}'></p><h2>小標</h2><p>第二段</p><p><img src='{IMG_B}'></p><p>結尾</p>"
    out = sanitize_journal_html(html)
    order = [out.index(x) for x in ("第一段", IMG_A, "小標", "第二段", IMG_B, "結尾")]
    assert order == sorted(order)
    assert out.count("<img") == 2


def test_sanitize_strips_scripts_handlers_and_foreign_images():
    html = (
        '<p onclick="x()">hi<script>alert(1)</script></p>'
        '<img src="javascript:alert(1)"><img src="https://evil.example/x.png">'
        '<img src="data:image/png;base64,AAAA"><a href="javascript:alert(1)">bad</a>'
        '<iframe src="https://x"></iframe><style>p{}</style>'
    )
    out = sanitize_journal_html(html)
    assert "script" not in out and "onclick" not in out and "alert" not in out
    assert "<img" not in out and "<iframe" not in out and "<style" not in out
    assert "bad" in out and "<a" not in out


def test_sanitize_normalizes_tags_and_links():
    out = sanitize_journal_html('<div><b>粗</b> <a href="https://imprint.tw">站</a></div><span>x</span>')
    assert "<strong>粗</strong>" in out
    assert 'target="_blank"' in out and 'rel="noopener"' in out
    assert "<div" not in out and "<span" not in out


def test_sanitize_allows_root_relative_images():
    assert "<img" in sanitize_journal_html('<p><img src="/static/uploads/x.webp"></p>')
    assert "<img" not in sanitize_journal_html('<p><img src="//evil.example/x.webp"></p>')


def test_sanitize_empty_returns_blank():
    assert sanitize_journal_html("<p><br></p><p> </p>") == ""
    assert sanitize_journal_html(None) == ""


def test_text_and_first_image_helpers():
    html = sanitize_journal_html(f"<p>一<br>二</p><p><img src='{IMG_A}'></p><p>三</p>")
    assert journal_html_text(html) == "一\n二\n\n三"
    assert journal_html_first_image(html) == IMG_A


def test_payload_with_body_html_derives_body_and_cover():
    cleaned, err = parse_journal_post_payload(
        _base(body="stale", image_url=IMG_B, body_html=f"<p>開頭</p><p><img src='{IMG_A}'></p><p>後段</p>")
    )
    assert err is None
    assert cleaned["body_html_provided"] is True
    assert cleaned["body"] == "開頭\n\n後段"
    assert cleaned["image_url"] == IMG_A
    assert IMG_A in cleaned["body_html"]


def test_payload_without_body_html_keeps_legacy_fields():
    cleaned, err = parse_journal_post_payload(_base(body="舊內容", image_url=IMG_A))
    assert err is None
    assert cleaned["body_html"] is None
    assert cleaned["body_html_provided"] is False
    assert cleaned["body"] == "舊內容"
    assert cleaned["image_url"] == IMG_A


def test_payload_body_html_only_images_has_no_cover_text():
    cleaned, err = parse_journal_post_payload(_base(body_html="<p>only text</p>"))
    assert err is None
    assert cleaned["image_url"] is None


def test_schema_adds_nullable_body_html_column():
    statements: list[str] = []

    class FakeCursor:
        def execute(self, query, params=None):
            statements.append(" ".join(query.split()).lower())

    ensure_journal_posts_schema(FakeCursor())
    assert "alter table journal_posts add column if not exists body_html text" in statements
    migration = ROOT / "supabase" / "migrations" / "20261210120000_journal_posts_body_html.sql"
    assert "add column if not exists body_html text" in migration.read_text(encoding="utf-8")


def test_detail_template_prefers_body_html_with_legacy_fallback():
    tpl = (ROOT / "content" / "site" / "templates" / "pages" / "journal.html").read_text(encoding="utf-8")
    rich = tpl.index("{% if journal_post.body_html %}")
    legacy_img = tpl.index('class="journal-detail-image"')
    assert rich < legacy_img
    assert "journal_post.body_html|safe" in tpl


def test_admin_pages_load_editor_before_content_script():
    for name in ("admin.html", "admin1.html"):
        html = (ROOT / name).read_text(encoding="utf-8")
        assert html.index("/js/admin-journal-editor.js") < html.index("/js/admin-content.js")


def _imgs(n, start=0):
    return "".join(f'<p><img src="/static/x{i}.webp"></p>' for i in range(start, start + n))


def _rows(html):
    from bs4 import BeautifulSoup

    soup = BeautifulSoup(html, "html.parser")
    return [len(r.find_all("img")) for r in soup.select(".journal-gallery__row")]


def test_brick_rows_never_leave_a_lone_image_after_the_first_row():
    from app.journal_html import _brick_rows

    assert _brick_rows(2) == [2]
    assert _brick_rows(3) == [3]
    assert _brick_rows(4) == [2, 2]
    assert _brick_rows(5) == [3, 2]
    assert _brick_rows(7) == [3, 2, 2]
    for n in range(2, 20):
        rows = _brick_rows(n)
        assert sum(rows) == n
        assert all(r in (2, 3) for r in rows[1:])


def test_group_wraps_consecutive_images_and_keeps_order():
    from app.journal_html import group_journal_images

    html = sanitize_journal_html("<p>前文</p>" + _imgs(3) + "<p>中間</p>" + _imgs(1, 3) + "<p>後文</p>" + _imgs(2, 4))
    out = group_journal_images(html)
    assert out.count('class="journal-gallery journal-gallery--trio"') == 1
    assert out.count('class="journal-gallery"') == 1
    assert _rows(out) == [2]
    order = [out.index(x) for x in ("前文", "x0.", "x1.", "x2.", "中間", "x3.", "後文", "x4.", "x5.")]
    assert order == sorted(order)
    # A single image between text stays a normal full-width image.
    assert out.index("中間") < out.index("x3.") < out.index("後文")
    assert out.count("<img") == 6


def test_group_counts_multiple_images_inside_one_paragraph():
    from app.journal_html import group_journal_images

    out = group_journal_images(sanitize_journal_html('<p><img src="/a.webp"><img src="/b.webp"></p>'))
    assert _rows(out) == [2]


def test_published_fetch_groups_images_for_display():
    from app.content import fetch_published_journal_post

    class Cur:
        def execute(self, q, p=None):
            pass

        def fetchone(self):
            return {"id": "1", "title": "t", "posted_at": "2026-12-10", "body": "", "image_url": None,
                    "body_html": _imgs(2) + "<script>x</script>"}

    post = fetch_published_journal_post(Cur(), "1")
    assert "journal-gallery" in post["body_html"] and "<script" not in post["body_html"]


def test_image_width_is_kept_clamped_and_rebuilt():
    out = sanitize_journal_html(
        '<p><img style="--w:55%" src="/a.webp"></p>'
        '<p><img style="--w:5%; background:url(javascript:x)" src="/b.webp"></p>'
        '<p><img style="--w:100%" src="/c.webp"></p>'
        '<p><img style="color:red" class="evil" src="/d.webp"></p>'
    )
    assert 'style="--w:55%"' in out
    assert 'style="--w:20%"' in out  # clamped to the minimum
    assert "javascript" not in out and "color" not in out and "evil" not in out
    assert out.count("style=") == 2  # full width and other styles leave no attribute


def test_image_width_css_and_editor_drag_handle_exist():
    tpl = (ROOT / "content" / "site" / "templates" / "pages" / "journal.html").read_text(encoding="utf-8")
    assert '.journal-detail-rich img[style*="--w"] { width: var(--w); }' in tpl
    # Collage rules come after the width rule so collage images fill their cells.
    assert tpl.index('img[style*="--w"]') < tpl.index(".journal-detail-rich .journal-gallery img")
    js = (ROOT / "public" / "js" / "admin-journal-editor.js").read_text(encoding="utf-8")
    assert "data-aje-handle" in js and "pointermove" in js and "data-aje-size=" not in js


def test_editor_mirrors_public_collage_rules():
    """The editor previews collages with the same grouping the public page uses."""
    from app.journal_html import _brick_rows

    js = (ROOT / "public" / "js" / "admin-journal-editor.js").read_text(encoding="utf-8")
    assert "function layoutCollage()" in js and "['t1', 't2', 't3']" in js
    assert "(n === 2 || n === 4) ? 2 : Math.min(3, n)" in js
    # Same rule in Python for n != 3 (3 is the trio in both).
    assert [_brick_rows(n) for n in (2, 4, 5, 7)] == [[2], [2, 2], [3, 2], [3, 2, 2]]
    # Editor markers never reach the saved HTML; the sanitizer drops them anyway.
    assert "data-aje-g" not in sanitize_journal_html('<p data-aje-g="r2"><img src="/a.webp"></p>')


def test_collage_shares_survive_grouping():
    from app.journal_html import group_journal_images

    pair = group_journal_images(sanitize_journal_html(
        '<p><img style="--w:60%" src="/a.webp"></p><p><img src="/b.webp"></p>'))
    assert 'style="--w:60%"' in pair and "journal-gallery__row--2" in pair
    trio = group_journal_images(sanitize_journal_html(
        '<p><img src="/a.webp"></p><p><img src="/b.webp"></p><p><img style="--w:45%" src="/c.webp"></p>'))
    assert 'style="--tw:45%"' in trio and "--w:" not in trio
    tpl = (ROOT / "content" / "site" / "templates" / "pages" / "journal.html").read_text(encoding="utf-8")
    assert 'journal-gallery__row img[style*="--w"] { flex: 0 1 var(--w); }' in tpl
    assert '.journal-gallery--trio[style*="--tw"]' in tpl
