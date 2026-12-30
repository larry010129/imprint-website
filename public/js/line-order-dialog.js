/* LINE follow-up popup (success page + order history).
   window.openLineOrder(numbers, forced): when forced, only the "sent" button
   closes it, and that unlocks once the customer opens LINE, copies the number,
   or has had time to scan the QR code with another device. */
(function () {
  'use strict';

  var dialog = document.getElementById('line-order-dialog');
  if (!dialog) return;

  var numberEl = document.getElementById('line-order-no');
  var copyBtn = document.getElementById('line-order-copy');
  var closeBtn = document.getElementById('line-order-close');
  var doneBtn = document.getElementById('line-order-done');
  var hint = document.getElementById('line-order-hint');
  var SCAN_MS = 15000;
  var locked = false;

  // Old iPads (before iOS 15.4) have no <dialog>: show it as a fixed overlay.
  function show() {
    if (dialog.showModal) return dialog.showModal();
    dialog.classList.add('is-fallback');
    dialog.setAttribute('open', '');
  }

  function close() {
    locked = false;
    if (dialog.close) dialog.close();
    else dialog.removeAttribute('open');
  }

  function unlockDone() { doneBtn.disabled = false; }

  window.openLineOrder = function (numbers, forced) {
    var valid = numbers.filter(function (n) { return /^[\w-]{1,40}$/.test(n); });
    if (!valid.length) return;
    locked = !!forced;
    closeBtn.hidden = locked;
    hint.hidden = !locked;
    doneBtn.disabled = locked;
    if (locked) window.setTimeout(unlockDone, SCAN_MS);
    numberEl.textContent = valid.join(', ');
    copyBtn.textContent = '複製';
    show();
  };

  document.getElementById('line-order-open').addEventListener('click', unlockDone);

  copyBtn.addEventListener('click', function () {
    unlockDone();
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
