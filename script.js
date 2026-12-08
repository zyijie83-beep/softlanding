(() => {
  const languageButtons = [...document.querySelectorAll('[data-language-toggle]')];
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.nav');
  const welcome = document.querySelector('.welcome');
  const site = document.querySelector('.site-content');
  const motionButton = document.querySelector('.welcome-motion');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMenu = window.matchMedia('(max-width: 900px)');
  let language = 'zh';
  let entering = false;
  let navigationTimer;

  function animate(element, frames, options = {}) {
    if (!element || reduceMotion.matches || !element.animate) return;
    return element.animate(frames, { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)', ...options });
  }
  function updateMotionLabel() {
    const paused = motionButton.getAttribute('aria-pressed') === 'true';
    motionButton.dataset.labelZh = paused ? '恢复背景动画' : '暂停背景动画';
    motionButton.dataset.labelEn = paused ? 'Resume background motion' : 'Pause background motion';
    motionButton.setAttribute('aria-label', language === 'zh' ? motionButton.dataset.labelZh : motionButton.dataset.labelEn);
  }
  function setLanguage(next, withMotion = false) {
    language = next;
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-zh][data-en]').forEach((element) => {
      const value = element.dataset[next];
      if (element.matches('h1, h2, .welcome-description')) element.innerHTML = value;
      else element.textContent = value;
    });
    document.querySelectorAll('[data-label-zh][data-label-en]').forEach((element) => element.setAttribute('aria-label', element.dataset[next === 'zh' ? 'labelZh' : 'labelEn']));
    document.querySelectorAll('[data-alt-zh][data-alt-en]').forEach((element) => element.setAttribute('alt', element.dataset[next === 'zh' ? 'altZh' : 'altEn']));
    languageButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(next === 'en'));
      button.setAttribute('aria-label', next === 'zh' ? 'Switch to English' : '切换为中文');
    });
    document.title = next === 'zh' ? 'SoftLanding 安落 | 你的信息秘书' : 'SoftLanding | Your information secretary';
    updateMenuLabel();
    updateMotionLabel();
    if (withMotion) {
      const target = welcome.hidden ? document.querySelector('.hero-title') : document.querySelector('.welcome-copy');
      animate(target, [{ opacity: .5, filter: 'blur(2px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 260 });
    }
  }
  function updateMenuLabel() {
    const open = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-label', language === 'zh' ? (open ? '关闭菜单' : '打开菜单') : (open ? 'Close menu' : 'Open menu'));
    nav.inert = mobileMenu.matches && !open;
  }
  function closeMenu() {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    updateMenuLabel();
  }
  languageButtons.forEach((button) => button.addEventListener('click', () => setLanguage(language === 'zh' ? 'en' : 'zh', true)));
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    updateMenuLabel();
  });
  mobileMenu.addEventListener('change', closeMenu);

  function focusSection(target) {
    const heading = target.querySelector('h1, h2') || target;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
  function navigateTo(target, smooth = true) {
    clearTimeout(navigationTimer);
    target.scrollIntoView({ behavior: smooth && !reduceMotion.matches ? 'smooth' : 'instant', block: 'start' });
    navigationTimer = setTimeout(() => {
      focusSection(target);
      animate(target.querySelector('h1, h2'), [{ opacity: .55, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }]);
    }, smooth && !reduceMotion.matches ? 550 : 0);
  }
  function showWelcome() {
    if (entering) return;
    clearTimeout(navigationTimer);
    closeMenu();
    welcome.hidden = false;
    welcome.classList.remove('is-leaving');
    site.classList.remove('site-is-entering');
    document.documentElement.dataset.view = 'welcome';
    welcome.focus({ preventScroll: true });
    site.inert = true;
    site.setAttribute('aria-hidden', 'true');
  }
  async function enterSite(destination = 'top') {
    if (entering || welcome.hidden) return;
    entering = true;
    // Enter immediately, independently of asset loading.
    window.scrollTo({ top: 0, behavior: 'instant' });
    site.classList.add('site-is-entering');
    welcome.classList.add('is-leaving');
    if (!reduceMotion.matches) await new Promise((resolve) => setTimeout(resolve, 650));
    welcome.hidden = true;
    welcome.classList.remove('is-leaving');
    document.documentElement.dataset.view = 'site';
    site.inert = false;
    site.removeAttribute('aria-hidden');
    entering = false;
    const target = document.getElementById(destination) || document.getElementById('top');
    if (destination !== 'top' || location.hash) {
      try { history.pushState(null, '', `#${target.id}`); } catch { /* Local-file previews may restrict history. */ }
    }
    navigateTo(target, false);
    setTimeout(() => site.classList.remove('site-is-entering'), 900);
  }
  document.querySelector('[data-enter-site]').addEventListener('click', () => enterSite());
  document.querySelector('[data-enter-report]').addEventListener('click', (event) => { event.preventDefault(); enterSite('report'); });
  const replay = document.querySelector('[data-open-welcome]');
  replay.hidden = false;
  replay.addEventListener('click', showWelcome);
  motionButton.addEventListener('click', () => {
    const paused = motionButton.getAttribute('aria-pressed') !== 'true';
    motionButton.setAttribute('aria-pressed', String(paused));
    welcome.dataset.paused = String(paused);
    updateMotionLabel();
  });
  document.addEventListener('visibilitychange', () => {
    document.documentElement.dataset.pageHidden = String(document.hidden);
  });
  document.querySelectorAll('.site-content a[href^="#"]:not(.skip)').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      closeMenu();
      try { history.pushState(null, '', link.hash); } catch { /* Scrolling still works when history is unavailable. */ }
      navigateTo(target);
    });
  });

  const reportTabs = [...document.querySelectorAll('.report-tabs [role="tab"]')];
  function selectReportTab(tab, focus = false) {
    const changed = tab.getAttribute('aria-selected') !== 'true';
    reportTabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    if (changed) {
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.getAnimations().forEach((animation) => animation.cancel());
      animate(panel, [{ opacity: .2, transform: 'translateY(9px) scale(.993)', filter: 'blur(3px)' }, { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0)' }], { duration: 430 });
    }
    if (focus) tab.focus();
  }
  reportTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectReportTab(tab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? reportTabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + reportTabs.length) % reportTabs.length;
      selectReportTab(reportTabs[next], true);
    });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!welcome.hidden) enterSite();
    else { const wasOpen = menu.getAttribute('aria-expanded') === 'true'; closeMenu(); if (wasOpen) menu.focus(); }
  });
  setLanguage('zh');
  if (!location.hash || location.hash === '#welcome') showWelcome();
  else document.documentElement.dataset.view = 'site';
})();
