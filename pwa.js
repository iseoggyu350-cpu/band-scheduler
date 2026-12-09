// 밴드 합주 시간표 · 홈 화면 앱(PWA) 설치
// - 서비스 워커 등록
// - 안드로이드(크롬 등): "앱 설치" 버튼이 있는 안내를 띄워요.
// - 아이폰(사파리): "공유 → 홈 화면에 추가" 방법을 알려줘요.
// - 이미 앱으로 열었거나 "닫기"를 누르면 다시 띄우지 않아요.
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  const DISMISS_KEY = 'bandScheduler.installHintDismissed';
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) return;
  try { if (localStorage.getItem(DISMISS_KEY)) return; } catch (e) {}

  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIOSSafari = isIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//.test(ua);
  const isInApp = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//.test(ua);

  let deferredPrompt = null;
  let banner = null;

  function hide(remember) {
    if (banner) banner.remove();
    banner = null;
    if (remember) { try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {} }
  }

  function show(html, withInstall) {
    if (banner) banner.remove();
    banner = document.createElement('div');
    banner.className = 'fixed inset-x-0 bottom-0 z-[75] px-3 pointer-events-none';
    banner.style.paddingBottom = 'calc(env(safe-area-inset-bottom) + 12px)';
    banner.innerHTML =
      '<div class="pointer-events-auto max-w-md mx-auto flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-200 shadow-lg">' +
        '<img src="icons/icon-192.png" alt="" class="w-10 h-10 rounded-xl shrink-0" />' +
        '<div class="flex-1 min-w-0 text-xs text-slate-700 leading-relaxed">' + html + '</div>' +
        (withInstall
          ? '<button type="button" data-act="install" class="shrink-0 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700">설치</button>'
          : '') +
        '<button type="button" data-act="close" class="shrink-0 p-1 rounded-lg text-slate-400 hover:text-slate-600" aria-label="닫기">' +
          '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>' +
        '</button>' +
      '</div>';
    banner.addEventListener('click', async (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'close') hide(true);
      if (act === 'install' && deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        deferredPrompt = null;
        hide(outcome === 'accepted');
      }
    });
    document.body.appendChild(banner);
  }

  // 안드로이드 크롬·삼성 인터넷 등
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    show('<strong class="text-slate-900">합주시간표를 앱으로 설치</strong>할 수 있어요. 홈 화면에서 바로 열려요.', true);
  });
  window.addEventListener('appinstalled', () => hide(true));

  window.addEventListener('load', () => {
    setTimeout(() => {
      if (banner || deferredPrompt) return;
      if (isIOSSafari) {
        show('<strong class="text-slate-900">앱처럼 쓰려면</strong> 아래 <strong>공유 버튼</strong>' +
          ' <svg class="inline w-4 h-4 -mt-0.5 text-indigo-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v12m0-12l-4 4m4-4l4 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg>' +
          ' → <strong>홈 화면에 추가</strong>를 눌러요.', false);
      } else if (isInApp) {
        show('카톡 등 앱 안에서 열었어요. <strong class="text-slate-900">크롬·사파리로 열면</strong> 홈 화면 앱으로 설치할 수 있어요.', false);
      }
    }, 1500);
  });
})();
