(() => {
  'use strict';
  const icons = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/>',
    youtube: '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3Z"/>',
    tiktok: '<path d="M14 3v12.5a4 4 0 1 1-4-4h1M14 3c1 3.2 2.5 4.5 6 4.5V11c-2.3 0-4-1-6-2.5"/>',
    facebook: '<path d="M14 21v-8h3l.5-4H14V7c0-1.2.3-2 2-2h2V1.5a24 24 0 0 0-3-.2c-3 0-5 1.8-5 5V9H7v4h3v8"/>',
    telegram: '<path d="m3 11 18-8-4 18-6-6-4 3v-6Zm4 1 14-9M11 15l10-12"/>',
    book: '<path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v15"/>',
    sparkles: '<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4ZM20 2v4m-2-2h4"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4Z"/>',
    mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
    chat: '<path d="M21 11.5a9 9 0 0 1-13.3 7.9L3 21l1.6-4.7A9 9 0 1 1 21 11.5Z"/><path d="M8.5 7.5c1 4 3 6 7 7l1-2-3-1-1 1a7 7 0 0 1-3-3l1-1-1-2Z"/>'
  };
  document.querySelectorAll('[data-icon]').forEach(el => {
    const path = icons[el.dataset.icon];
    if (path) el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  });

  const config = window.MARINALVA_CONFIG || {};
  const intro = document.querySelector('#intro');
  const shell = document.querySelector('#site-shell');
  let introTimer;
  let cleanupTimer;
  let lastFocus;
  function closeIntro() {
    clearTimeout(introTimer);
    intro.classList.add('leaving');
    intro.setAttribute('aria-hidden','true');
    if (shell) shell.inert = false;
    document.body.classList.remove('intro-active');
    const video = intro.querySelector('video');
    if (video) video.pause();
    if (lastFocus) lastFocus.focus({preventScroll:true});
    else intro.blur();
    cleanupTimer = setTimeout(() => { intro.hidden = true; }, 320);
  }
  function showIntro(replay = false) {
    clearTimeout(cleanupTimer);
    clearTimeout(introTimer);
    lastFocus = replay ? document.activeElement : null;
    intro.hidden = false;
    intro.classList.remove('leaving');
    intro.removeAttribute('aria-hidden');
    if (shell) shell.inert = true;
    document.body.classList.add('intro-active');
    intro.focus({preventScroll:true});
    if (config.introVideo) {
      let video = intro.querySelector('video');
      if (!video) {
        video = document.createElement('video');
        video.className = 'intro-video';
        video.muted = true;
        video.playsInline = true;
        video.setAttribute('aria-hidden','true');
        video.src = config.introVideo;
        video.addEventListener('error', () => intro.classList.remove('has-video'));
        video.addEventListener('loadeddata', () => intro.classList.add('has-video'));
        video.addEventListener('ended', closeIntro);
        intro.prepend(video);
      }
      video.currentTime = 0;
      video.play().catch(() => intro.classList.remove('has-video'));
    }
    const duration = Math.min(2500, Math.max(1500, Number(config.introDuration) || 2000));
    intro.style.setProperty('--intro-duration', duration + 'ms');
    introTimer = setTimeout(closeIntro, duration);
    try { sessionStorage.setItem('marinalva-intro','seen'); } catch (_) {}
  }
  if (intro) {
    intro.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeIntro();
      if (event.key === 'Tab') { event.preventDefault(); intro.focus(); }
    });
    document.querySelector('#replay-intro')?.addEventListener('click', () => showIntro(true));
    let seen = false;
    try { seen = sessionStorage.getItem('marinalva-intro') === 'seen'; } catch (_) {}
    if (!config.showIntroOncePerTab || !seen || new URLSearchParams(location.search).has('intro')) showIntro();
  }

  const toast = document.querySelector('#toast');
  let toastTimer;
  function notify(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
  }
  const shareButton = document.querySelector('#share-button');
  const dialog = document.querySelector('#share-dialog');
  const urlInput = document.querySelector('#share-url');
  const shareUrl = new URL(location.pathname, location.origin).href;
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      if (dialog.open) dialog.close();
      notify('Link copiado.');
      return true;
    } catch (_) { return false; }
  }
  shareButton?.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({title:'Marinalva Callegario',text:'Livros, cursos e canais oficiais.',url:shareUrl}); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    if (await copyLink()) return;
    urlInput.value = shareUrl;
    dialog.showModal();
    urlInput.select();
  });
  document.querySelector('#copy-url')?.addEventListener('click', async () => {
    if (!await copyLink()) { urlInput.focus(); urlInput.select(); notify('Selecione e copie o link da página.'); }
  });
  document.querySelector('#close-share')?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', event => { if (event.target === dialog) { const r=dialog.getBoundingClientRect(); if (event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) dialog.close(); } });
})();
