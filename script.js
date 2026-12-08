(() => {
  const languageButton = document.querySelector('.language');
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.nav');
  let language = 'zh';
  function setLanguage(next) {
    language = next;
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-zh][data-en]').forEach((element) => {
      const value = element.dataset[next];
      if (element.tagName === 'H1' || element.tagName === 'H2') element.innerHTML = value;
      else element.textContent = value;
    });
    document.querySelectorAll('[data-label-zh][data-label-en]').forEach((element) => element.setAttribute('aria-label', element.dataset[next === 'zh' ? 'labelZh' : 'labelEn']));
    document.querySelectorAll('[data-alt-zh][data-alt-en]').forEach((element) => element.setAttribute('alt', element.dataset[next === 'zh' ? 'altZh' : 'altEn']));
    languageButton.setAttribute('aria-pressed', String(next === 'en'));
    languageButton.setAttribute('aria-label', next === 'zh' ? 'Switch to English' : '切换为中文');
    document.title = next === 'zh' ? 'SoftLanding 安落 | 你的信息秘书' : 'SoftLanding | Your information secretary';
    updateMenuLabel();
  }
  function updateMenuLabel() {
    const open = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-label', language === 'zh' ? (open ? '关闭菜单' : '打开菜单') : (open ? 'Close menu' : 'Open menu'));
  }
  function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); updateMenuLabel(); }
  languageButton.addEventListener('click', () => setLanguage(language === 'zh' ? 'en' : 'zh'));
  menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); updateMenuLabel(); });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  const reportTabs = [...document.querySelectorAll('.report-tabs [role="tab"]')];
  function selectReportTab(tab, focus = false) {
    reportTabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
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
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
})();
