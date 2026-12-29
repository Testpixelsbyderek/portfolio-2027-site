(() => {
  'use strict';
  const grid = /^\/playground(?:\/|$)/.test(location.pathname);
  const carousel = /^\/carousel(?:\/|$)/.test(location.pathname);
  const version = carousel ? 'carousel' : grid ? 'grid' : 'classic';
  const app = document.getElementById('app');
  if (!app) return;
  const projectPath = () => {
    const parts = location.pathname.split('/').filter(Boolean);
    const key = carousel ? location.hash.slice(1) : parts[grid ? 1 : 0];
    return ['empower','cfa','motive','chg'].includes(key) ? key + '/' : '';
  };
  const destination = (mode, project = projectPath()) => mode === 'carousel' ? '/carousel/' + (project ? '#' + project.replace(/\/$/, '') : '') : mode === 'grid' ? '/playground/' + project : '/' + project;
  const syncLinks = wrap => {
    const project = projectPath();
    for (const link of wrap.querySelectorAll('[data-version]')) link.href = destination(link.dataset.version, project);
  };
  const create = (sheet = false) => {
    const wrap = document.createElement('div');
    wrap.className = 'portfolio-version-switch' + (sheet ? ' is-sheet-action' : grid ? ' is-grid-header' : ' is-nav-action');
    wrap.innerHTML = '<button class="version-switch-trigger" type="button" aria-label="Switch portfolio version" aria-expanded="false" aria-controls="portfolio-version-menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div id="portfolio-version-menu" class="version-switch-menu" hidden><a href="/" data-version="classic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="5" rx="1"/><rect x="3" y="10" width="18" height="5" rx="1"/><rect x="3" y="17" width="18" height="4" rx="1"/></svg>Classic</a><a href="/playground/" data-version="grid"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>Grid</a><a href="/carousel/" data-version="carousel"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="4" width="10" height="16" rx="1.5"/><path d="m4 9-3 3 3 3M20 9l3 3-3 3"/></svg>Carousel</a></div>';
    if (grid) {
      const resume = document.createElement('a');
      resume.className = 'portfolio-resume';
      resume.href = '/media/lez8k0Srv7roHkGn3T6Ufq4cGw.pdf';
      resume.download = 'Derek-Johnson-Resume.pdf';
      resume.textContent = 'Resume';
      wrap.prepend(resume);
    }
    syncLinks(wrap);
    const trigger = wrap.querySelector('button'), menu = wrap.querySelector('.version-switch-menu');
    const close = (focus=false) => { menu.hidden=true; trigger.setAttribute('aria-expanded','false'); if(focus)trigger.focus(); };
    const open = () => {menu.hidden=false; trigger.setAttribute('aria-expanded','true');};
    trigger.onclick = () => menu.hidden ? open() : close();
    trigger.onkeydown = e => {if(e.key==='ArrowDown'){e.preventDefault();open();menu.querySelector('a').focus()}};
    for (const a of menu.querySelectorAll('a')) {
      const active = a.dataset.version === version;
      if(active){a.setAttribute('aria-current','page');const tick=document.createElement('span');tick.className='version-switch-current';tick.setAttribute('aria-hidden','true');tick.textContent='✓';a.append(tick)}
      a.onclick = e => {if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;if(active){e.preventDefault();close(true);return}try{sessionStorage.setItem('portfolio-version-v2',a.dataset.version);sessionStorage.setItem('portfolio-version-arrival-v2','yes')}catch{}};
    }
    wrap.addEventListener('keydown', e => {
      if(e.key === 'Escape' && !menu.hidden){ e.preventDefault(); e.stopPropagation(); close(true); }
    });
    wrap.closeMenu = close;
    return wrap;
  };
  // Extend the existing password-gated chooser without replacing its authentication flow.
  let choosing = false;
  const selectVersion = (mode, button) => {
    if (choosing || button.disabled || button.closest('.version-options').querySelector('button:disabled')) return;
    choosing = true;
    const options = button.closest('.version-options');
    options.querySelectorAll('button').forEach(b => b.disabled = true);
    button.classList.add('version-card-selected');
    options.closest('.version-gate').classList.add('version-gate-leaving');
    try {sessionStorage.setItem('portfolio-version-v2',mode);sessionStorage.setItem('portfolio-version-arrival-v2','yes');} catch {}
    setTimeout(() => {
      const url = destination(mode);
      if (carousel && mode === 'carousel') location.reload();
      else location.replace(url);
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
  };
  const chooser = () => {
    const options = app.querySelector('.version-chooser .version-options');
    if (!options || options.querySelector('[data-carousel-choice]') || options.querySelector('button:disabled')) return;
    const card = document.createElement('div');
    card.className = 'version-option';
    card.innerHTML = '<button type="button" class="version-card" data-carousel-choice aria-label="Carousel portfolio — project slides" aria-describedby="version-carousel-status"><span class="version-icon version-icon-carousel" aria-hidden="true"><svg viewBox="0 0 80 80"><rect x="22" y="12" width="36" height="56" rx="5"/><path d="m14 33-7 7 7 7M66 33l7 7-7 7"/><path d="M31 48h18M31 54h12"/></svg></span></button><p id="version-carousel-status">Under construction</p>';
    options.append(card);
    card.querySelector('button').addEventListener('click', e => selectVersion('carousel',e.currentTarget));
    // The legacy gate knows only two routes; handle choices from the new route explicitly.
    if (carousel) options.addEventListener('click', e => {
      const b = e.target.closest('button.version-card');
      if (!b || b.hasAttribute('data-carousel-choice')) return;
      const index = [...options.querySelectorAll('button.version-card')].indexOf(b);
      if (index < 0 || index > 1) return;
      e.preventDefault(); e.stopPropagation(); selectVersion(index === 0 ? 'classic' : 'grid',b);
    },true);
  };
  // Classic and Carousel use the top navigation; Playground uses its optional title row.
  let current = null;
  const attach = () => {
    chooser();
    if (!grid && !carousel) {
      app.querySelectorAll('.portfolio-nav-links > a').forEach(link => {
        if (!link.hasAttribute('data-nav-label')) link.dataset.navLabel = link.textContent.trim();
      });
    }
    if (!grid && !carousel && new URLSearchParams(location.search).get('from') === 'carousel' && projectPath()) {
      const back = app.querySelector('.portfolio-case-page .portfolio-nav-home');
      if (back) back.href = destination('carousel');
    }
    const sheet = grid ? app.querySelector('.playground-sheet:has(.case-study) .playground-sheet-toolbar') : null;
    const target = grid
      ? sheet || app.querySelector('.playground-page .playground-intro')
      : app.querySelector('.portfolio-nav nav .portfolio-resume');
    if (!target) { current?.remove(); current = null; return; }
    if (current && (grid ? target.contains(current) : target.nextElementSibling === current)) { syncLinks(current); return; }
    current?.remove();
    current = create(Boolean(sheet));
    if (grid) target.append(current);
    else target.after(current);
  };
  document.addEventListener('pointerdown', e => {
    if (current?.isConnected && !current.contains(e.target)) current.closeMenu();
  });
  document.addEventListener('keydown', e => {
    if (current?.isConnected && e.key === 'Escape' && !current.querySelector('.version-switch-menu').hidden) {
      e.preventDefault(); current.closeMenu(true);
    }
  });
  window.addEventListener('popstate', attach);
  window.addEventListener('hashchange', attach);
  new MutationObserver(attach).observe(app,{childList:true,subtree:true});
  attach();
})();
