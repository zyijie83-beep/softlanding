(() => {
  const html = document.documentElement;
  const languageButtons = [...document.querySelectorAll('[data-language-toggle]')];
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.nav');
  const welcome = document.querySelector('.welcome');
  const site = document.querySelector('.site-content');
  const motionButton = document.querySelector('.welcome-motion');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMenu = window.matchMedia('(max-width: 900px)');
  const storage = {
    get(key, session = false) { try { return (session ? sessionStorage : localStorage).getItem(key); } catch { return null; } },
    set(key, value, session = false) { try { (session ? sessionStorage : localStorage).setItem(key, value); } catch { /* Storage is optional in local previews. */ } }
  };
  let language = 'zh';
  let entering = false;
  let navigating = false;
  let navigationTimer;
  let departureTimer;
  let restoreTimer;
  const activeAnimations = new WeakMap();

  function animate(element, frames, options = {}) {
    if (!element || reduceMotion.matches || !element.animate) return;
    activeAnimations.get(element)?.cancel();
    const result = element.animate(frames, { duration: 450, easing: 'cubic-bezier(.16, 1, .3, 1)', ...options });
    activeAnimations.set(element, result);
    return result;
  }
  function updateMotionLabel() {
    if (!motionButton) return;
    const paused = motionButton.getAttribute('aria-pressed') === 'true';
    motionButton.dataset.labelZh = paused ? '恢复背景动画' : '暂停背景动画';
    motionButton.dataset.labelEn = paused ? 'Resume background motion' : 'Pause background motion';
    motionButton.setAttribute('aria-label', language === 'zh' ? motionButton.dataset.labelZh : motionButton.dataset.labelEn);
  }
  function updateMenuLabel() {
    if (!menu || !nav) return;
    const open = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-label', language === 'zh' ? (open ? '关闭菜单' : '打开菜单') : (open ? 'Close menu' : 'Open menu'));
    nav.inert = mobileMenu.matches && !open;
  }
  function closeMenu() {
    nav?.classList.remove('open');
    menu?.setAttribute('aria-expanded', 'false');
    updateMenuLabel();
  }
  function isLocalPage(url) {
    return url.origin === location.origin && /\.html$/.test(url.pathname) && url.pathname.substring(0, url.pathname.lastIndexOf('/')) === location.pathname.substring(0, location.pathname.lastIndexOf('/'));
  }
  function setLanguage(next, withMotion = false) {
    language = next === 'en' ? 'en' : 'zh';
    html.lang = language === 'zh' ? 'zh-CN' : 'en';
    storage.set('softlanding-language', language);
    if (withMotion) {
      const currentURL = new URL(location.href);
      currentURL.searchParams.set('lang', language);
      history.replaceState(null, '', currentURL.href);
    }
    document.querySelectorAll('[data-zh][data-en]').forEach(element => {
      if (element.matches('h1, h2, .welcome-description, [data-i18n-html]')) element.innerHTML = element.dataset[language];
      else element.textContent = element.dataset[language];
    });
    document.querySelectorAll('[data-label-zh][data-label-en]').forEach(element => element.setAttribute('aria-label', element.dataset[language === 'zh' ? 'labelZh' : 'labelEn']));
    document.querySelectorAll('[data-alt-zh][data-alt-en]').forEach(element => element.setAttribute('alt', element.dataset[language === 'zh' ? 'altZh' : 'altEn']));
    languageButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(language === 'en'));
      button.setAttribute('aria-label', language === 'zh' ? 'Switch to English' : '切换为中文');
    });
    document.title = document.body.dataset[language === 'zh' ? 'titleZh' : 'titleEn'];
    document.querySelectorAll('a[href]').forEach(link => {
      if (link.getAttribute('href').startsWith('#')) return;
      const url = new URL(link.href);
      if (!isLocalPage(url)) return;
      url.searchParams.set('lang', language);
      link.href = `${url.pathname.split('/').pop()}${url.search}${url.hash}`;
    });
    updateMenuLabel();
    updateMotionLabel();
    document.dispatchEvent(new CustomEvent('softlanding:language', { detail: { language } }));
    if (withMotion) animate(welcome && !welcome.hidden ? document.querySelector('.welcome-copy') : document.querySelector('main h1'), [{ opacity: .5, filter: 'blur(2px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 260 });
  }
  languageButtons.forEach(button => button.addEventListener('click', () => setLanguage(language === 'zh' ? 'en' : 'zh', true)));
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    updateMenuLabel();
  });
  mobileMenu.addEventListener('change', closeMenu);

  function focusSection(target) {
    if (!target) return;
    const heading = target.querySelector('h1, h2') || target;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
  function navigateTo(target, smooth = true) {
    if (!target) return;
    clearTimeout(navigationTimer);
    target.scrollIntoView({ behavior: smooth && !reduceMotion.matches ? 'smooth' : 'instant', block: 'start' });
    navigationTimer = setTimeout(() => {
      focusSection(target);
      animate(target.querySelector('h1, h2'), [{ opacity: .6, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }]);
    }, smooth && !reduceMotion.matches ? 500 : 0);
  }
  function showWelcome() {
    if (!welcome || entering) return;
    clearTimeout(navigationTimer);
    closeMenu();
    welcome.hidden = false;
    welcome.classList.remove('is-leaving');
    site.classList.remove('site-is-entering');
    html.dataset.view = 'welcome';
    welcome.focus({ preventScroll: true });
    site.inert = true;
    site.setAttribute('aria-hidden', 'true');
  }
  async function enterSite(destination = 'top') {
    if (!welcome || entering || welcome.hidden) return;
    entering = true;
    storage.set('softlanding-welcome-seen', '1', true);
    window.scrollTo({ top: 0, behavior: 'instant' });
    site.classList.add('site-is-entering');
    welcome.classList.add('is-leaving');
    if (!reduceMotion.matches) await new Promise(resolve => setTimeout(resolve, 620));
    welcome.hidden = true;
    welcome.classList.remove('is-leaving');
    html.dataset.view = 'site';
    site.inert = false;
    site.removeAttribute('aria-hidden');
    entering = false;
    const target = document.getElementById(destination) || document.getElementById('top');
    if (location.hash === '#welcome') history.replaceState(null, '', `${location.pathname}${location.search}#top`);
    navigateTo(target, false);
    setTimeout(() => site.classList.remove('site-is-entering'), 950);
  }
  document.querySelector('[data-enter-site]')?.addEventListener('click', () => enterSite());
  document.querySelector('[data-enter-report]')?.addEventListener('click', event => { event.preventDefault(); enterSite('report'); });
  const replay = document.querySelector('[data-open-welcome]');
  if (replay && welcome) { replay.hidden = false; replay.addEventListener('click', showWelcome); }
  motionButton?.addEventListener('click', () => {
    const paused = motionButton.getAttribute('aria-pressed') !== 'true';
    motionButton.setAttribute('aria-pressed', String(paused));
    welcome.dataset.paused = String(paused);
    updateMotionLabel();
  });
  document.addEventListener('visibilitychange', () => { html.dataset.pageHidden = String(document.hidden); });

  function resetDeparture() {
    clearTimeout(departureTimer);
    clearTimeout(restoreTimer);
    navigating = false;
    html.classList.remove('page-leaving');
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('download') || link.target === '_blank') return;
    const url = new URL(link.href);
    const sameDocument = url.origin === location.origin && url.pathname === location.pathname;
    if (sameDocument && url.hash) {
      if (url.hash === '#welcome' && welcome) { event.preventDefault(); showWelcome(); return; }
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      closeMenu();
      history.pushState(null, '', url.hash);
      navigateTo(target, !link.classList.contains('skip'));
      return;
    }
    if (!isLocalPage(url) || sameDocument || reduceMotion.matches) return;
    event.preventDefault();
    if (navigating) return;
    navigating = true;
    closeMenu();
    html.classList.add('page-leaving');
    departureTimer = setTimeout(() => { location.href = url.href; }, 170);
    // Restore visibility if navigation is stopped, fails, or returns through bfcache.
    restoreTimer = setTimeout(resetDeparture, 1700);
  });
  window.addEventListener('pageshow', resetDeparture);
  window.addEventListener('popstate', () => {
    resetDeparture();
    if (welcome && location.hash === '#welcome') showWelcome();
    else if (welcome && !welcome.hidden) enterSite();
  });

  const reportTabs = [...document.querySelectorAll('.report-tabs [role="tab"]')];
  function selectReportTab(tab, focus = false) {
    const changed = tab.getAttribute('aria-selected') !== 'true';
    reportTabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    if (changed) animate(document.getElementById(tab.getAttribute('aria-controls')), [{ opacity: .3, transform: 'translateY(9px) scale(.993)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }]);
    if (focus) tab.focus();
  }
  reportTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectReportTab(tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? reportTabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + reportTabs.length) % reportTabs.length;
      selectReportTab(reportTabs[next], true);
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (welcome && !welcome.hidden) enterSite();
    else { const wasOpen = menu?.getAttribute('aria-expanded') === 'true'; closeMenu(); if (wasOpen) menu.focus(); }
  });

  // One-shot entrances animate visible content without hiding it before JavaScript loads.
  const scenes = [...document.querySelectorAll('main > section')];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const section = entry.target;
      observer.unobserve(section);
      if (section === scenes[0]) return;
      const elements = section.querySelectorAll('h2, .feature-list article, .process-list li, .method-steps article, .situation-list article, .family-services article, .report-demo, .rpt-sheet, .rpt-guide-list article');
      [...elements].forEach((element, index) => animate(element, [{ opacity: .25, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 650, delay: Math.min(index * 65, 260) }));
    });
  }, { threshold: .08 });
  scenes.forEach(scene => observer.observe(scene));
  const progress = document.createElement('div');
  progress.className = 'read-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  let scrollQueued = false;
  const updateProgress = () => {
    const distance = html.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${distance > 0 ? Math.min(1, scrollY / distance) : 0})`;
    scrollQueued = false;
  };
  window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateProgress); } }, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  setLanguage(new URLSearchParams(location.search).get('lang') || storage.get('softlanding-language') || 'zh');
  html.classList.add('page-arriving');
  setTimeout(() => html.classList.remove('page-arriving'), 750);
  if (welcome && (location.hash === '#welcome' || (!location.hash && !storage.get('softlanding-welcome-seen', true)))) showWelcome();
  else { html.dataset.view = 'site'; if (welcome) welcome.hidden = true; }
})();
