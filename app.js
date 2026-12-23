/* 冒险小助手 · 网页小程序公共能力：分享链接 / 轻提示 / 离线缓存 */
(function () {
  'use strict';

  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2400);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      } catch (e) {
        document.body.removeChild(ta);
        reject(e);
      }
    });
  }

  function shareCurrentPage() {
    var url = location.href;
    var title = document.title || '冒险小助手';
    var data = { title: title, text: title + ' · 手机点开就能用', url: url };
    if (navigator.share) {
      navigator.share(data).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyText(url).then(function () { toast('链接已复制，发给朋友即可'); })
          .catch(function () { toast('请手动复制浏览器地址栏链接'); });
      });
    } else {
      copyText(url).then(function () { toast('链接已复制，发给朋友即可'); })
        .catch(function () { toast('请手动复制浏览器地址栏链接'); });
    }
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-share]');
    if (btn) {
      e.preventDefault();
      shareCurrentPage();
    }
  });

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  window.AppHelper = { toast: toast, share: shareCurrentPage };
})();
