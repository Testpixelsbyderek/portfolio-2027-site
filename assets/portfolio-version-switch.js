(() => {
  'use strict';
  const grid = location.pathname.startsWith('/playground');
  const app = document.getElementById('app');
  if (!app) return;
  const create = () => {
    const wrap = document.createElement('div');
    wrap.className = 'portfolio-version-switch' + (grid ? ' is-floating' : '');
    wrap.innerHTML = '<button class="version-switch-trigger" type="button" aria-label="Switch portfolio version" aria-expanded="false" aria-controls="portfolio-version-menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div id="portfolio-version-menu" class="version-switch-menu" hidden><a href="/" data-version="classic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="5" rx="1"/><rect x="3" y="10" width="18" height="5" rx="1"/><rect x="3" y="17" width="18" height="4" rx="1"/></svg>Classic</a><a href="/playground/" data-version="grid"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>Grid</a></div>';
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
    document.addEventListener('pointerdown', e=>{if(wrap.isConnected&&!wrap.contains(e.target))close()});
    document.addEventListener('keydown',e=>{if(wrap.isConnected&&e.key==='Escape'&&!menu.hidden){e.preventDefault();close(true)}});
    return wrap;
  };
  const attach = () => {
    const target = grid ? app.querySelector('.playground-page') : app.querySelector('.portfolio-nav nav .portfolio-resume');
    if (!target || document.querySelector('.portfolio-version-switch')) return;
    const wrap = create();
    if(grid)target.append(wrap);else target.after(wrap);
  };
  new MutationObserver(attach).observe(app,{childList:true,subtree:true});
  attach();
})();
