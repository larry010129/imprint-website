/* 銘印鑽石｜日誌自由排版編輯器：文字與圖片可任意穿插（部落格式） */
(function () {
  'use strict';

  var STYLE_ID = 'ajeStyles';
  var CSS =
    '.aje{border:1px solid #d9d2cc;border-radius:8px;background:#fff;position:relative}' +
    '.aje-area{display:grid;grid-template-columns:repeat(60,minmax(0,1fr));grid-auto-flow:row dense;align-content:start;container-type:inline-size}' +
    '.aje-area>*{grid-column:1/-1;min-width:0}' +
    '.aje-area>p>img{margin:.6rem auto}' +  /* grid margins do not collapse; .6 + p 1.2 = the page\'s 1.8rem */
    '.aje-area>[data-aje-g]{margin:0;padding:0 4px 8px}.aje-area>[data-aje-start]{padding-left:0}.aje-area>[data-aje-end]{padding-right:0}' +
    /* Collage row heights in cqw of the 832px column = the page's 26/20/15/13rem rows. */
    '.aje-area>p[data-aje-g] img{width:100%;max-height:none;margin:0;object-fit:cover}' +
    '.aje-area>p[data-aje-g="r1"] img{height:50cqw}.aje-area>p[data-aje-g="r2"] img{height:38.46cqw}.aje-area>p[data-aje-g="r3"] img{height:28.85cqw}' +
    '.aje-area>p[data-aje-g="t1"] img,.aje-area>p[data-aje-g="t2"] img{height:25cqw}' +
    '.aje-area>p[data-aje-g="t3"]{grid-row:span 2;position:relative}' +
    '.aje-area>p[data-aje-g="t3"] img{position:absolute;top:0;left:4px;width:calc(100% - 4px);height:calc(100% - 8px)}' +
    '.aje-bar{display:flex;flex-wrap:wrap;gap:.4rem;padding:.5rem;border-bottom:1px solid #eee5df;background:#faf7f4;border-radius:8px 8px 0 0;position:sticky;top:0;z-index:2}' +
    '.qr-modal.aje-modal{max-width:min(980px,96vw)}' +
    '.aje-area{min-height:18rem;max-height:62vh;overflow:auto;padding:1.2rem max(1.1rem,calc((100% - 832px) / 2));font-family:"Noto Sans TC","Microsoft JhengHei",sans-serif;font-size:16px;line-height:1.9;color:#5c534e;outline:none;overflow-wrap:anywhere}' +
    '.aje-area:empty:before{content:attr(data-placeholder);color:#a89f99}' +
    '.aje-area p{margin:0 0 1.2rem}.aje-area h2{font-size:1.35rem;margin:2.2rem 0 .8rem;color:#3d3632}.aje-area h3{font-size:1.15rem;margin:1.8rem 0 .6rem;color:#3d3632}' +
    '.aje-area img{display:block;width:100%;height:auto;max-height:36rem;object-fit:contain;margin:1.8rem auto;background:#f7f4f1;cursor:pointer}' +
    '.aje-area img.is-selected{outline:3px solid #b8916b;outline-offset:2px}' +
    '.aje-area img[style*="--w"]{width:var(--w)}' +
    '.aje-handle{position:absolute;width:20px;height:20px;border-radius:50%;background:#b8916b;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);cursor:ew-resize;z-index:4;touch-action:none}.aje-handle::after{content:"";position:absolute;inset:-10px;border-radius:50%}' +
    '.aje-handle[hidden],.aje-size-label[hidden]{display:none}' +
    '.aje-size-label{position:absolute;z-index:4;font-size:.75rem;padding:.1rem .4rem;border-radius:4px;background:rgba(40,34,30,.85);color:#fff;pointer-events:none}' +
    '.aje-area img.is-uploading{opacity:.45}' +
    '.aje-img-tools{position:absolute;display:flex;flex-wrap:wrap;gap:.3rem;z-index:3;max-width:calc(100% - 16px)}' +
    '.aje-img-tools[hidden]{display:none}' +
    '.aje .aje-img-tools button{font:inherit;font-size:.8rem;padding:.25rem .55rem;border:0;border-radius:5px;background:rgba(40,34,30,.85);color:#fff;cursor:pointer}' +
    '.aje-foot{display:flex;justify-content:space-between;gap:1rem;padding:.4rem .8rem;border-top:1px solid #eee5df;font-size:.8rem;color:#8a817b}';

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /** Legacy post (one image + plain text) → editable HTML: image first, then paragraphs. */
  function legacyToHtml(imageUrl, body) {
    var out = imageUrl ? '<p><img src="' + esc(imageUrl) + '" alt=""></p>' : '';
    String(body || '').split(/\n{2,}/).forEach(function (para) {
      var t = para.replace(/^\n+|\n+$/g, '');
      if (t) out += '<p>' + esc(t).replace(/\n/g, '<br>') + '</p>';
    });
    return out;
  }

  function mount(container, opts) {
    opts = opts || {};
    ensureStyles();
    var maxChars = opts.maxChars || 20000;
    container.innerHTML =
      '<div class="aje">' +
        '<div class="aje-bar" role="toolbar" aria-label="內容工具列">' +
          '<button type="button" class="btn-sm btn-primary" data-aje="image">＋ 插入圖片</button>' +
          '<button type="button" class="btn-sm" data-aje="h2">小標題</button>' +
          '<button type="button" class="btn-sm" data-aje="p">內文</button>' +
          '<button type="button" class="btn-sm" data-aje="bold"><strong>B</strong> 粗體</button>' +
          '<button type="button" class="btn-sm" data-aje="link">連結</button>' +
          '<input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden data-aje-file>' +
        '</div>' +
        '<div class="aje-area" contenteditable="true" role="textbox" aria-multiline="true" aria-label="日誌內容" data-placeholder="開始撰寫… 游標放在任何位置，按「插入圖片」即可在該處放圖。"></div>' +
        '<div class="aje-img-tools" hidden>' +
          '<button type="button" class="btn-sm" data-aje-img="up">↑ 上移</button>' +
          '<button type="button" class="btn-sm" data-aje-img="down">↓ 下移</button>' +
          '<button type="button" class="btn-sm" data-aje-img="remove">✕ 移除</button>' +
        '</div>' +
        '<div class="aje-handle" hidden title="拖曳調整大小；雙擊恢復全寬" data-aje-handle></div>' +
        '<div class="aje-size-label" hidden data-aje-size-label></div>' +
        '<div class="aje-foot"><span>可貼上或拖曳圖片；點選圖片可上移、下移、移除；拖曳圖片角落的圓點可調整大小（拼貼中可調整左右比例）。</span><span data-aje-count></span></div>' +
      '</div>';

    var root = container.querySelector('.aje');
    var area = root.querySelector('.aje-area');
    var fileInput = root.querySelector('[data-aje-file]');
    var tools = root.querySelector('.aje-img-tools');
    var countEl = root.querySelector('[data-aje-count]');
    var handle = root.querySelector('[data-aje-handle]');
    var sizeLabel = root.querySelector('[data-aje-size-label]');
    var savedRange = null;
    var selectedImg = null;
    var pending = 0;

    area.innerHTML = opts.html || legacyToHtml(opts.legacyImage, opts.legacyBody);
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) { /* old browsers */ }

    function textLength() { return (area.innerText || '').replace(/\s+/g, ' ').trim().length; }
    function paintCount() {
      var n = textLength();
      countEl.textContent = n + '/' + maxChars + ' 字 · ' + area.querySelectorAll('img').length + ' 張圖';
      countEl.style.color = n > maxChars ? '#b3261e' : '';
    }

    function saveRange() {
      var sel = window.getSelection();
      if (sel && sel.rangeCount && area.contains(sel.anchorNode)) savedRange = sel.getRangeAt(0).cloneRange();
    }
    function restoreRange() {
      area.focus();
      var sel = window.getSelection();
      if (!sel) return;
      sel.removeAllRanges();
      if (savedRange && area.contains(savedRange.startContainer)) {
        sel.addRange(savedRange);
      } else {
        var r = document.createRange();
        r.selectNodeContents(area);
        r.collapse(false);
        sel.addRange(r);
      }
    }

    function topBlock(node) {
      while (node && node.parentNode !== area) node = node.parentNode;
      return node;
    }

    function selectImg(img) {
      if (selectedImg) selectedImg.classList.remove('is-selected');
      selectedImg = img;
      if (!img) { tools.hidden = true; handle.hidden = true; sizeLabel.hidden = true; return; }
      img.classList.add('is-selected');
      var rootBox = root.getBoundingClientRect();
      var box = img.getBoundingClientRect();
      var areaBox = area.getBoundingClientRect();
      // Image scrolled out of the writing area: keep it selected but hide its controls.
      tools.hidden = box.bottom < areaBox.top + 30 || box.top > areaBox.bottom - 30;
      var barBottom = root.querySelector('.aje-bar').getBoundingClientRect().bottom;
      tools.style.top = Math.max(Math.max(areaBox.top, barBottom) - rootBox.top + 8, box.top - rootBox.top + 8) + 'px';
      tools.style.left = Math.max(8, box.left - rootBox.left + 8) + 'px';
      // Handle on the inner bottom corner (the side that touches a neighbour), only while in view.
      var leftSide = handleOnLeft(img);
      var visible = box.bottom > areaBox.top + 10 && box.bottom < areaBox.bottom - 4;
      var hx = leftSide ? box.left : box.right;
      handle.hidden = !visible;
      handle.style.top = (box.bottom - rootBox.top - 10) + 'px';
      handle.style.left = (hx - rootBox.left - 10) + 'px';
      sizeLabel.hidden = !visible;
      sizeLabel.textContent = (inCollage(img) ? Math.round(box.width / contentWidth() * 100) : imgPct(img)) + '%';
      sizeLabel.style.top = (box.bottom - rootBox.top - 32) + 'px';
      sizeLabel.style.left = (hx - rootBox.left + (leftSide ? 12 : -52)) + 'px';
    }

    function inCollage(img) { return img.parentNode && img.parentNode.hasAttribute('data-aje-g'); }

    /** Right-hand images of a collage row get their handle on the left edge. */
    function handleOnLeft(img) {
      var p = img.parentNode;
      if (!inCollage(img)) return false;
      if (p.getAttribute('data-aje-g') === 't3') return true;
      return p.hasAttribute('data-aje-end') && !p.hasAttribute('data-aje-start');
    }

    function rowImgs(img) {
      var row = img.parentNode.getAttribute('data-aje-row');
      return Array.prototype.map.call(area.querySelectorAll('[data-aje-row="' + row + '"] img'), function (x) { return x; });
    }

    function clearW(img) {
      img.style.removeProperty('--w');
      if (!img.getAttribute('style')) img.removeAttribute('style');
    }

    /** Collage resize: the dragged image (or the trio's big image) takes pct of the row; others share the rest. */
    function setShare(img, pct) {
      pct = Math.max(20, Math.min(80, Math.round(pct / 5) * 5));
      var g = img.parentNode.getAttribute('data-aje-g');
      var imgs = rowImgs(img);
      if (g === 't1' || g === 't2' || g === 't3') {
        var big = imgs[2];
        imgs.forEach(clearW);
        big.style.setProperty('--w', (g === 't3' ? pct : 100 - pct) + '%');
      } else {
        imgs.forEach(function (x) { if (x !== img) clearW(x); });
        img.style.setProperty('--w', pct + '%');
      }
      layoutCollage();
    }

    function imgPct(img) {
      var w = parseInt(img.style.getPropertyValue('--w'), 10);
      return w > 0 && w < 100 ? w : 100;
    }

    function contentWidth() {
      var cs = window.getComputedStyle(area);
      return area.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }

    function setPct(img, pct) {
      pct = Math.max(20, Math.min(100, Math.round(pct / 5) * 5));
      if (pct >= 100) img.style.removeProperty('--w'); else img.style.setProperty('--w', pct + '%');
      if (!img.getAttribute('style')) img.removeAttribute('style');
    }

    var drag = null;
    function onDragMove(e) {
      if (!drag || !selectedImg) return;
      e.preventDefault();
      var dx = e.clientX - drag.x;
      if (drag.collage) {
        setShare(selectedImg, (drag.w + (drag.left ? -dx : dx)) / drag.cw * 100);
      } else {
        // Single images are centred, so the corner moves half as fast as the width changes.
        setPct(selectedImg, (drag.w + 2 * dx) / drag.cw * 100);
      }
      selectImg(selectedImg);
    }
    function endDrag() {
      if (!drag) return;
      drag = null;
      window.removeEventListener('pointermove', onDragMove, true);
      window.removeEventListener('pointerup', endDrag, true);
      window.removeEventListener('pointercancel', endDrag, true);
      paintCount();
    }
    // Moves are tracked on the window: pointer capture is not reliable on every browser/input.
    handle.addEventListener('pointerdown', function (e) {
      if (!selectedImg) return;
      e.preventDefault();
      e.stopPropagation();
      drag = { x: e.clientX, w: selectedImg.getBoundingClientRect().width, cw: contentWidth(),
        collage: inCollage(selectedImg), left: handleOnLeft(selectedImg) };
      window.addEventListener('pointermove', onDragMove, true);
      window.addEventListener('pointerup', endDrag, true);
      window.addEventListener('pointercancel', endDrag, true);
    });
    handle.addEventListener('dblclick', function () {
      if (!selectedImg) return;
      if (inCollage(selectedImg)) { rowImgs(selectedImg).forEach(clearW); layoutCollage(); }
      else setPct(selectedImg, 100);
      selectImg(selectedImg);
    });

    /** Put the image alone in its own paragraph so it can move as a unit. */
    function isolate(img) {
      var block = topBlock(img);
      if (block && block.nodeName === 'P' && block.childNodes.length === 1) return block;
      var p = document.createElement('p');
      if (block && block.parentNode === area) {
        area.insertBefore(p, block.nextSibling);
      } else {
        area.appendChild(p);
      }
      p.appendChild(img);
      if (block && block.nodeType === 1 && !block.textContent.trim() && !block.querySelector('img')) block.remove();
      return p;
    }

    function moveImg(dir) {
      if (!selectedImg) return;
      var p = isolate(selectedImg);
      if (dir === 'up' && p.previousElementSibling) area.insertBefore(p, p.previousElementSibling);
      if (dir === 'down' && p.nextElementSibling) area.insertBefore(p.nextElementSibling, p);
      selectImg(selectedImg);
      selectedImg.scrollIntoView({ block: 'nearest' });
      paintCount();
    }

    function removeImg() {
      if (!selectedImg) return;
      var img = selectedImg;
      selectImg(null);
      var block = topBlock(img);
      img.remove();
      if (block && block.nodeType === 1 && !block.textContent.trim() && !block.querySelector('img')) block.remove();
      paintCount();
    }

    function reportError(msg) { if (opts.onError) opts.onError(String(msg || '圖片上傳失敗')); }

    function insertImages(files) {
      files = Array.prototype.filter.call(files || [], function (f) { return /^image\//.test(f.type); });
      if (!files.length) return;
      restoreRange();
      files.forEach(function (file) {
        var tmp = URL.createObjectURL(file);
        var p = document.createElement('p');
        var img = document.createElement('img');
        img.src = tmp;
        img.alt = '';
        img.className = 'is-uploading';
        p.appendChild(img);
        var sel = window.getSelection();
        var block = sel && sel.rangeCount ? topBlock(sel.getRangeAt(0).startContainer) : null;
        if (block && block !== area && block.parentNode === area) {
          area.insertBefore(p, block.nextSibling);
        } else {
          area.appendChild(p);
        }
        var after = document.createElement('p');
        after.appendChild(document.createElement('br'));
        if (!p.nextSibling) area.appendChild(after);
        var r = document.createRange();
        r.setStartAfter(p);
        r.collapse(true);
        savedRange = r;
        pending += 1;
        Promise.resolve(opts.upload ? opts.upload(file) : { error: '未設定上傳' }).then(function (res) {
          var url = res && (res.url || (res.data && res.data.url));
          if (!url) throw new Error((res && (res.error && (res.error.message || res.error))) || '圖片上傳失敗');
          img.src = url;
          img.classList.remove('is-uploading');
        }).catch(function (err) {
          if (selectedImg === img) selectImg(null);
          p.remove();
          reportError(err && err.message ? err.message : err);
        }).then(function () {
          pending -= 1;
          URL.revokeObjectURL(tmp);
          paintCount();
        });
      });
      paintCount();
    }

    root.querySelector('.aje-bar').addEventListener('mousedown', function (e) {
      if (e.target.closest('button')) e.preventDefault(); // keep the caret in the text
    });
    root.querySelector('.aje-bar').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-aje]');
      if (!btn) return;
      var cmd = btn.getAttribute('data-aje');
      if (cmd === 'image') { saveRange(); fileInput.click(); return; }
      restoreRange();
      if (cmd === 'h2' || cmd === 'p') document.execCommand('formatBlock', false, cmd);
      else if (cmd === 'bold') document.execCommand('bold');
      else if (cmd === 'link') {
        var url = window.prompt('連結網址（https://… 或 /頁面）');
        if (url) document.execCommand('createLink', false, url.trim());
      }
      saveRange();
      paintCount();
    });
    fileInput.addEventListener('change', function () {
      insertImages(fileInput.files);
      fileInput.value = '';
    });

    tools.addEventListener('mousedown', function (e) { e.preventDefault(); });
    tools.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-aje-img]');
      if (!btn) return;
      var act = btn.getAttribute('data-aje-img');
      if (act === 'remove') removeImg(); else moveImg(act);
    });

    area.addEventListener('click', function (e) {
      selectImg(e.target && e.target.nodeName === 'IMG' ? e.target : null);
    });
    area.addEventListener('keydown', function (e) {
      if (selectedImg && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); removeImg(); }
    });
    area.addEventListener('keyup', saveRange);
    area.addEventListener('mouseup', saveRange);
    area.addEventListener('input', function () { saveRange(); paintCount(); if (selectedImg && !area.contains(selectedImg)) selectImg(null); });
    area.addEventListener('scroll', function () { if (selectedImg) selectImg(selectedImg); });
    area.addEventListener('paste', function (e) {
      var files = e.clipboardData && e.clipboardData.files;
      if (files && files.length) { e.preventDefault(); saveRange(); insertImages(files); }
    });
    area.addEventListener('dragover', function (e) { e.preventDefault(); });
    area.addEventListener('drop', function (e) {
      var files = e.dataTransfer && e.dataTransfer.files;
      if (!files || !files.length) return;
      e.preventDefault();
      var r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null;
      if (r) savedRange = r;
      insertImages(files);
    });

    /** Paragraphs holding only images (one each), as the site groups them. */
    function imageOnly(el) {
      if (el.nodeName !== 'P' || el.textContent.trim()) return false;
      var imgs = el.querySelectorAll('img');
      if (imgs.length !== 1) return false;
      return !el.querySelector(':not(img):not(br)');
    }

    function brickRows(n) {
      var rows = [];
      while (n > 0) {
        var k = (n === 2 || n === 4) ? 2 : Math.min(3, n);
        rows.push(k);
        n -= k;
      }
      return rows;
    }

    /** Mirror the public collage (app/journal_html.py) so the editor shows the same proportions. */
    function layoutCollage() {
      var kids = Array.prototype.slice.call(area.children);
      kids.forEach(function (el) {
        ['data-aje-g', 'data-aje-start', 'data-aje-end', 'data-aje-row'].forEach(function (a) { el.removeAttribute(a); });
        if (el.style && el.style.gridColumn) { el.style.gridColumn = ''; if (!el.getAttribute('style')) el.removeAttribute('style'); }
      });
      var run = [];
      var rowId = 0;
      var share = function (p) { return Math.max(0, Math.min(80, imgPct(p.querySelector('img')) % 100)); };
      var flush = function () {
        if (run.length === 3) {
          rowId += 1;
          ['t1', 't2', 't3'].forEach(function (g, i) {
            run[i].setAttribute('data-aje-g', g);
            run[i].setAttribute('data-aje-row', rowId);
          });
          var tw = share(run[2]) || 56.5; // default 1.3fr of 2.3fr, as on the page
          var right = Math.max(12, Math.min(48, Math.round(tw * 0.6)));
          run[0].style.gridColumn = '1 / span ' + (60 - right);
          run[1].style.gridColumn = '1 / span ' + (60 - right);
          run[2].style.gridColumn = (61 - right) + ' / span ' + right;
          run[0].setAttribute('data-aje-start', '');
          run[1].setAttribute('data-aje-start', '');
          run[2].setAttribute('data-aje-end', '');
        } else if (run.length >= 2) {
          var idx = 0;
          brickRows(run.length).forEach(function (k) {
            rowId += 1;
            var row = run.slice(idx, idx + k);
            var fixed = row.map(share);
            var used = fixed.reduce(function (a, b) { return a + Math.round(b * 0.6); }, 0);
            var free = row.filter(function (el, i) { return !fixed[i]; }).length;
            var rest = Math.max(free * 6, 60 - used);
            row.forEach(function (el, i) {
              el.setAttribute('data-aje-g', 'r' + k);
              el.setAttribute('data-aje-row', rowId);
              el.style.gridColumn = 'span ' + Math.max(6, fixed[i] ? Math.round(fixed[i] * 0.6) : Math.floor(rest / free));
              if (i === 0) el.setAttribute('data-aje-start', '');
              if (i === k - 1) el.setAttribute('data-aje-end', '');
            });
            idx += k;
          });
        }
        run = [];
      };
      kids.forEach(function (el) {
        if (imageOnly(el)) run.push(el); else flush();
      });
      flush();
      if (selectedImg) selectImg(selectedImg);
    }

    var layoutQueued = false;
    new MutationObserver(function () {
      if (layoutQueued) return;
      layoutQueued = true;
      window.requestAnimationFrame(function () { layoutQueued = false; layoutCollage(); });
    }).observe(area, { childList: true, subtree: true, characterData: true });
    layoutCollage();

    paintCount();

    var api = {
      getHtml: function () {
        var clone = area.cloneNode(true);
        Array.prototype.forEach.call(clone.querySelectorAll('[data-aje-g]'), function (el) {
          ['data-aje-g', 'data-aje-start', 'data-aje-end', 'data-aje-row', 'style'].forEach(function (a) { el.removeAttribute(a); });
        });
        Array.prototype.forEach.call(clone.querySelectorAll('img'), function (img) {
          img.removeAttribute('class');
          var w = imgPct(img);
          img.removeAttribute('style');
          if (w < 100) img.setAttribute('style', '--w:' + w + '%');
        });
        return clone.innerHTML.trim();
      },
      getText: function () { return (area.innerText || '').trim(); },
      textLength: textLength,
      pendingUploads: function () { return pending; },
    };
    return api;
  }

  window.AdminJournalEditor = { mount: mount, legacyToHtml: legacyToHtml };
})();
