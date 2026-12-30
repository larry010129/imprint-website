/* LINE follow-up popup (success page + order history).
   window.openLineOrder(numbers, forced): when forced, only the "sent" button
   closes it, and that unlocks once the server has seen the customer open LINE
   through this order's link, from the button or by scanning the QR code. */
(function () {
  'use strict';

  var dialog = document.getElementById('line-order-dialog');
  if (!dialog) return;

  function byId(id) { return document.getElementById('line-order-' + id); }
  var numberEl = byId('no');
  var copyBtn = byId('copy');
  var closeBtn = byId('close');
  var doneBtn = byId('done');
  var openLink = byId('open');
  var qrImg = byId('qr');
  var hint = byId('hint');
  var help = byId('help');
  var plainHref = openLink.href;
  var plainQr = qrImg.src;
  var waitText = hint.textContent;
  var POLL_MS = 3000;
  var HELP_MS = 60000;
  var locked = false;
  var orders = '';
  var pollTimer;
  var helpTimer;

  // Old iPads (before iOS 15.4) have no <dialog>: show it as a fixed overlay.
  function show() {
    if (dialog.showModal) return dialog.showModal();
    dialog.classList.add('is-fallback');
    dialog.setAttribute('open', '');
  }

  function stopTimers() {
    window.clearTimeout(pollTimer);
    window.clearTimeout(helpTimer);
  }

  function close() {
    locked = false;
    stopTimers();
    if (dialog.close) dialog.close();
    else dialog.removeAttribute('open');
  }

  function check(first) {
    var asked = orders;
    window.clearTimeout(pollTimer);
    fetch('/api/order-line?orders=' + encodeURIComponent(asked) + (first ? '&qr=1' : ''), {
      credentials: 'same-origin',
    }).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.json();
    }).then(function (data) {
      if (asked !== orders) return;
      if (first) {
        openLink.href = data.url;
        qrImg.src = data.qr;
      }
      if (!locked || !doneBtn.disabled) return;
      if (data.opened) {
        doneBtn.disabled = false;
        hint.textContent = '已開啟 LINE，請確認已按下傳送。';
      } else {
        pollTimer = window.setTimeout(check, POLL_MS);
      }
    }).catch(function () {
      if (asked !== orders || !locked) return;
      // No tracked link means nothing can ever be recorded: don't trap them.
      if (first) doneBtn.disabled = false;
      else pollTimer = window.setTimeout(check, POLL_MS);
    });
  }

  window.openLineOrder = function (numbers, forced) {
    var valid = numbers.filter(function (n) { return /^[\w-]{1,40}$/.test(n); });
    if (!valid.length) return;
    stopTimers();
    locked = !!forced;
    orders = valid.join(',');
    closeBtn.hidden = locked;
    hint.hidden = !locked;
    hint.textContent = waitText;
    help.hidden = true;
    doneBtn.disabled = locked;
    openLink.href = plainHref;
    qrImg.src = plainQr;
    numberEl.textContent = valid.join(', ');
    copyBtn.textContent = '複製';
    if (locked) helpTimer = window.setTimeout(function () { help.hidden = false; }, HELP_MS);
    show();
    check(true);
  };

  // Phones pause timers while LINE is in front, so check on the way back.
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && locked && doneBtn.disabled) check();
  });

  copyBtn.addEventListener('click', function () {
    function selectNumber() {
      window.getSelection().selectAllChildren(numberEl);
    }
    if (!navigator.clipboard) return selectNumber();
    navigator.clipboard.writeText(numberEl.textContent).then(function () {
      copyBtn.textContent = '已複製';
    }, selectNumber);
  });

  doneBtn.addEventListener('click', close);
  closeBtn.addEventListener('click', close);

  // Browsers let a repeated Esc / Back close a dialog even when cancel is
  // prevented, so reopen it until the customer confirms.
  dialog.addEventListener('cancel', function (event) {
    if (locked) event.preventDefault();
  });
  dialog.addEventListener('close', function () { if (locked) show(); });

  // Order history rows arrive by HTMX, so listen on the document.
  document.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-line-order]');
    if (btn) window.openLineOrder([btn.getAttribute('data-line-order')], false);
  });
})();
