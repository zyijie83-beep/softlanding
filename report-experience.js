(() => {
  const root = document.querySelector('.report-experience');
  if (!root) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let language = document.documentElement.lang.startsWith('en') ? 'en' : 'zh';
  let selectedItem = 'trial';
  let selectedView = 'personal';
  const decisions = {};
  const items = {
    cloud: { title: ['云存储会员', 'Cloud storage'], description: ['这项年度会员计划在 12 月 18 日按 ¥98 续费。查看实际使用情况，再决定是否保留。', 'This annual membership is due to renew at ¥98 on Dec 18. Review how you use it, then decide whether to keep it.'], status: ['即将续费', 'Renewal approaching'] },
    music: { title: ['音乐会员', 'Music membership'], description: ['这项月度会员计划在 12 月 24 日按 ¥30 续费。你可以保留，或申请协助取消。', 'This monthly membership is due to renew at ¥30 on Dec 24. You can keep it or request cancellation assistance.'], status: ['即将续费', 'Renewal approaching'] },
    trial: { title: ['效率工具试用', 'Productivity tool trial'], description: ['这项试用将在 12 月 22 日结束，之后可能按 ¥28/月续费。你可以决定是否继续。', 'This trial ends on Dec 22 and may then renew at ¥28/month. You decide whether to continue.'], status: ['需要决定', 'Decision needed'] }
  };
  const copy = {
    next: ['等待你的选择', 'Waiting for your choice'],
    keep: ['已选择保留（演示）', 'Keeping this item (preview)'],
    cancel: ['已记录协助请求（演示）', 'Assistance requested (preview)'],
    defaultFeedback: ['点击按钮，只会改变此示例中的状态。', 'The buttons only change the state of this preview.'],
    keepFeedback: ['示范：已记下保留的选择。此页面没有连接或修改真实订阅。', 'Preview: your choice to keep this item is recorded here. No real subscription was connected or changed.'],
    cancelFeedback: ['示范：协助请求已记录在本页。真实服务会先核对授权与平台要求，再跟进处理。此操作没有取消任何订阅。', 'Preview: the assistance request is recorded on this page. The real service would check authorization and platform requirements before following up. No subscription has been cancelled.'],
    resetFeedback: ['示范已重置。你可以重新选择一个项目。', 'Preview reset. You can choose an item again.']
  };
  const tabs = [...root.querySelectorAll('[data-rpt-view]')];
  const detail = root.querySelector('.rpt-detail');
  let lastAnimation;

  function translate(element, values) {
    element.dataset.zh = values[0];
    element.dataset.en = values[1];
    element.textContent = values[language === 'en' ? 1 : 0];
  }
  function motion(element) {
    if (reducedMotion.matches || !element.animate) return;
    lastAnimation?.cancel();
    lastAnimation = element.animate([
      { opacity: .4, transform: 'translateY(8px) scale(.995)', filter: 'blur(2px)' },
      { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0)' }
    ], { duration: 380, easing: 'cubic-bezier(.16, 1, .3, 1)' });
  }
  function renderDetail(withMotion = false, reset = false) {
    const item = items[selectedItem];
    translate(root.querySelector('#rpt-detail-title'), item.title);
    translate(root.querySelector('.rpt-detail-description'), item.description);
    translate(root.querySelector('[data-rpt-next]'), copy[decisions[selectedItem] || 'next']);
    translate(root.querySelector('[data-rpt-feedback]'), reset ? copy.resetFeedback : copy[decisions[selectedItem] ? `${decisions[selectedItem]}Feedback` : 'defaultFeedback']);
    root.querySelector('[data-rpt-feedback]').classList.toggle('has-decision', Boolean(decisions[selectedItem]));
    root.querySelectorAll('[data-rpt-item]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.rptItem === selectedItem)));
    root.querySelectorAll('[data-rpt-state]').forEach(state => translate(state, decisions[state.dataset.rptState] ? copy[decisions[state.dataset.rptState]] : items[state.dataset.rptState].status));
    root.querySelectorAll('[data-rpt-decision]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.rptDecision === decisions[selectedItem])));
    if (withMotion) motion(detail);
  }
  function selectView(name, focus = false) {
    const changed = selectedView !== name;
    selectedView = name;
    tabs.forEach(tab => {
      const active = tab.dataset.rptView === name;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      root.querySelector(`#${tab.getAttribute('aria-controls')}`).hidden = !active;
      if (active && focus) tab.focus();
    });
    if (changed) motion(root.querySelector(`#rpt-panel-${name}`));
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectView(tab.dataset.rptView));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      selectView(tabs[next].dataset.rptView, true);
    });
  });
  root.querySelectorAll('[data-rpt-item]').forEach(button => button.addEventListener('click', () => {
    selectedItem = button.dataset.rptItem;
    renderDetail(true);
  }));
  root.querySelectorAll('[data-rpt-decision]').forEach(button => button.addEventListener('click', () => {
    decisions[selectedItem] = button.dataset.rptDecision;
    renderDetail();
    motion(root.querySelector('[data-rpt-feedback]'));
  }));
  root.querySelector('[data-rpt-reset]').addEventListener('click', () => {
    Object.keys(decisions).forEach(key => delete decisions[key]);
    selectedItem = 'trial';
    selectView('personal');
    renderDetail(false, true);
    root.querySelector('[data-rpt-item="trial"]').focus({ preventScroll: true });
  });
  document.addEventListener('softlanding:language', event => {
    language = event.detail?.language === 'en' ? 'en' : 'zh';
    renderDetail();
  });
  renderDetail();
})();
