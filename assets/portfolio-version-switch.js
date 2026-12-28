(() => {
  'use strict';
  const grid = location.pathname.startsWith('/playground');
  const app = document.getElementById('app');
  if (!app) return;
  const projectPath = () => {
    const parts = location.pathname.split('/').filter(Boolean);
    const key = parts[grid ? 1 : 0];
    return ['empower','cfa','motive','chg'].includes(key) ? key + '/' : '';
  };
  const syncLinks = wrap => {
    const project = projectPath();
    wrap.querySelector('[data-version="classic"]').href = '/' + project;
    wrap.querySelector('[data-version="grid"]').href = '/playground/' + project;
  };
  const create = (sheet = false) => {
    const wrap = document.createElement('div');
    wrap.className = 'portfolio-version-switch' + (sheet ? ' is-sheet-action' : grid ? ' is-grid-header' : ' is-nav-action');
    wrap.innerHTML = '<button class="version-switch-trigger" type="button" aria-label="Switch portfolio version" aria-expanded="false" aria-controls="portfolio-version-menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div id="portfolio-version-menu" class="version-switch-menu" hidden><a href="/" data-version="classic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="5" rx="1"/><rect x="3" y="10" width="18" height="5" rx="1"/><rect x="3" y="17" width="18" height="4" rx="1"/></svg>Classic</a><a href="/playground/" data-version="grid"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>Grid</a></div>';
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
      const active = a.dataset.version === (grid ? 'grid' : 'classic');
      if(active){a.setAttribute('aria-current','page');const tick=document.createElement('span');tick.className='version-switch-current';tick.setAttribute('aria-hidden','true');tick.textContent='✓';a.append(tick)}
      a.onclick = e => {if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;if(active){e.preventDefault();close(true);return}try{sessionStorage.setItem('portfolio-version-v2',a.dataset.version);sessionStorage.setItem('portfolio-version-arrival-v2','yes')}catch{}};
    }
    wrap.addEventListener('keydown', e => {
      if(e.key === 'Escape' && !menu.hidden){ e.preventDefault(); e.stopPropagation(); close(true); }
    });
    wrap.closeMenu = close;
    return wrap;
  };
  // Classic uses the top navigation; Playground uses its optional title row.
  let current = null;
  const attach = () => {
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
  new MutationObserver(attach).observe(app,{childList:true,subtree:true});
  attach();
})();
