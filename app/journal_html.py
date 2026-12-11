"""Free-form journal body: allowlist sanitizer for admin-authored rich HTML.

Admins write posts in a contenteditable editor (text with images anywhere).
The HTML is cleaned on write and again on read, so only plain structure,
links and our own uploaded images ever reach the public page.
"""

from __future__ import annotations

import re

from bs4 import BeautifulSoup, Comment, NavigableString, Tag

JOURNAL_HTML_MAX_CHARS = 200_000
JOURNAL_HTML_MAX_IMAGES = 60

_BLOCK_TAGS = {"p", "h2", "h3", "blockquote", "ul", "ol", "li", "figure"}
_INLINE_TAGS = {"strong", "b", "em", "i", "u", "br", "a", "img"}
_ALLOWED = _BLOCK_TAGS | _INLINE_TAGS
# Content of these is dropped entirely, not unwrapped.
_DROP_WITH_CONTENT = {"script", "style", "iframe", "object", "embed", "template", "noscript", "svg", "math", "head", "title"}
_RENAME = {"b": "strong", "i": "em", "h1": "h2", "h4": "h3", "h5": "h3", "h6": "h3", "div": "p"}
_IMG_MIN_WIDTH_PCT = 20


def _img_width_pct(style) -> int | None:
    """Admin-set image width (% of the text column) from style="--w:NN%"; None = full."""
    m = re.search(r"--w\s*:\s*(\d{1,3})\s*%", str(style or ""))
    if not m:
        return None
    pct = int(m.group(1))
    if pct >= 100:
        return None
    return max(_IMG_MIN_WIDTH_PCT, pct)


_TEXT_BREAK_TAGS = {"p", "h2", "h3", "blockquote", "li", "figure", "br"}


def _is_allowed_image_src(src: str) -> bool:
    src = (src or "").strip()
    if not src:
        return False
    if src.startswith("/") and not src.startswith("//"):
        return not re.search(r"[\s\"'<>\\]", src)
    from app.storage import is_supabase_storage_url

    return is_supabase_storage_url(src)


def _is_allowed_href(href: str) -> bool:
    href = (href or "").strip()
    if href.startswith("/") and not href.startswith("//"):
        return True
    return bool(re.match(r"^(https?://|mailto:|tel:)", href, re.I))


def _clean_tag(tag: Tag) -> None:
    name = _RENAME.get(tag.name, tag.name)
    tag.name = name
    attrs = dict(tag.attrs)
    tag.attrs = {}
    if name == "a":
        href = str(attrs.get("href") or "").strip()
        if _is_allowed_href(href):
            tag["href"] = href
            if href.lower().startswith("http"):
                tag["target"] = "_blank"
                tag["rel"] = "noopener"
        else:
            tag.unwrap()
    elif name == "img":
        src = str(attrs.get("src") or "").strip()
        if not _is_allowed_image_src(src):
            tag.decompose()
            return
        tag["src"] = src
        width = _img_width_pct(attrs.get("style"))
        if width:
            # Rebuilt from a validated integer; no other inline style survives.
            tag["style"] = f"--w:{width}%"
        alt = str(attrs.get("alt") or "").strip()[:200]
        tag["alt"] = alt
        tag["loading"] = "lazy"
        tag["decoding"] = "async"


def sanitize_journal_html(raw: str | None) -> str:
    """Return allowlisted HTML ('' when nothing meaningful is left)."""
    raw = str(raw or "")
    if not raw.strip():
        return ""
    soup = BeautifulSoup(raw, "html.parser")
    for node in soup.find_all(string=lambda s: isinstance(s, Comment)):
        node.extract()
    for tag in soup.find_all(list(_DROP_WITH_CONTENT)):
        tag.decompose()
    # Deepest first so unwrap/rename never skips children.
    for tag in reversed(soup.find_all(True)):
        if getattr(tag, "decomposed", False):
            continue
        name = _RENAME.get(tag.name, tag.name)
        if name not in _ALLOWED:
            tag.unwrap()
            continue
        _clean_tag(tag)
    images = soup.find_all("img")
    for extra in images[JOURNAL_HTML_MAX_IMAGES:]:
        extra.decompose()
    # Drop empty blocks (no text, no image).
    for tag in soup.find_all(["p", "h2", "h3", "blockquote", "li", "figure"]):
        if not tag.get_text(strip=True) and not tag.find("img") and not tag.find("br"):
            tag.decompose()
    html = str(soup).strip()
    if not journal_html_text(html) and not BeautifulSoup(html, "html.parser").find("img"):
        return ""
    return html


def journal_html_text(html: str | None) -> str:
    """Plain text of a sanitized body, paragraphs separated by blank lines."""
    if not html:
        return ""
    soup = BeautifulSoup(str(html), "html.parser")
    for br in soup.find_all("br"):
        br.replace_with(NavigableString("\n"))
    for tag in soup.find_all(list(_TEXT_BREAK_TAGS - {"br"})):
        tag.insert_after(NavigableString("\n\n"))
    text = soup.get_text()
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def journal_html_first_image(html: str | None) -> str | None:
    if not html:
        return None
    img = BeautifulSoup(str(html), "html.parser").find("img")
    src = str(img.get("src") or "").strip() if img else ""
    return src or None


def _brick_rows(n: int) -> list[int]:
    """Row sizes for n consecutive images: never a lone image after the first row."""
    rows: list[int] = []
    left = n
    while left > 0:
        if left in (2, 4):
            rows.append(2)
            left -= 2
        else:
            rows.append(min(3, left))
            left -= min(3, left)
    return rows


def _image_only_imgs(node) -> list | None:
    """The images of a top-level <p> that holds only images (and line breaks)."""
    if not isinstance(node, Tag) or node.name != "p":
        return None
    imgs = node.find_all("img")
    if not imgs or node.get_text(strip=True):
        return None
    if any(isinstance(c, Tag) and c.name not in ("img", "br") for c in node.descendants):
        return None
    return imgs


def group_journal_images(html: str | None) -> str:
    """Wrap 2+ consecutive images (no text between) in a brick-style gallery.

    Input must already be sanitized; the wrapper divs are added for display only.
    """
    if not html:
        return ""
    soup = BeautifulSoup(str(html), "html.parser")
    runs: list[tuple[list[Tag], list[Tag]]] = []  # (paragraphs, images)
    cur_ps: list[Tag] = []
    cur_imgs: list[Tag] = []
    for node in list(soup.contents):
        if isinstance(node, NavigableString) and not str(node).strip():
            continue
        imgs = _image_only_imgs(node)
        if imgs:
            cur_ps.append(node)
            cur_imgs.extend(imgs)
            continue
        if len(cur_imgs) >= 2:
            runs.append((cur_ps, cur_imgs))
        cur_ps, cur_imgs = [], []
    if len(cur_imgs) >= 2:
        runs.append((cur_ps, cur_imgs))
    for paras, imgs in runs:
        if len(imgs) == 3:
            # Trio: two stacked on the left, the third tall on the right.
            gallery = soup.new_tag("div", attrs={"class": "journal-gallery journal-gallery--trio"})
            # The big image's dragged share sets the right column width (validated int).
            big_w = _img_width_pct(imgs[2].get("style"))
            if big_w:
                gallery["style"] = f"--tw:{min(80, big_w)}%"
            for img in imgs:
                if img.get("style"):
                    del img["style"]
                gallery.append(img.extract())
            paras[0].insert_before(gallery)
            for p in paras:
                p.decompose()
            continue
        gallery = soup.new_tag("div", attrs={"class": "journal-gallery"})
        idx = 0
        for size in _brick_rows(len(imgs)):
            row = soup.new_tag("div", attrs={"class": f"journal-gallery__row journal-gallery__row--{size}"})
            for img in imgs[idx: idx + size]:
                row.append(img.extract())
            idx += size
            gallery.append(row)
        paras[0].insert_before(gallery)
        for p in paras:
            p.decompose()
    return str(soup)
