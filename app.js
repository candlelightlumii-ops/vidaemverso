(() => {
  'use strict';
  const app = document.getElementById('app');
  const menu = document.getElementById('main-nav');
  const menuToggle = document.querySelector('.menu-toggle');
  const soundToggle = document.getElementById('sound-toggle');
  const volumeControl = document.getElementById('volume-control');
  let works = Array.isArray(window.AVE_OBRAS_FALLBACK) ? window.AVE_OBRAS_FALLBACK : [];
  let gardenScrollY = 0;
  let audioEngine = null;
  let audioTimers = [];
  let currentPath = window.location.pathname.replace(/\/$/, '') || '/';

  const pages = {
    '/quem-sou': {
      title: 'Quem Sou',
      text: 'Olá! Não precisa me chamar pelo nome, mas se quiser me chamo Limão do Cerrado. Espero que se divirta explorando o site!',
      image: '/assets/images/playground.jpg',
      line: 'Um pequeno oi antes de começar a caminhada.'
    },
    '/por-que-criei': {
      title: 'Por Que Criei o Site',
      text: 'Bom, criei esse lugar para que eu possa me expressar livremente e também para compartilhar pedaços da minha vida com qualquer pessoa disposta a ler. Não vou garantir atualizações recorrentes, mas espero que leia mesmo assim<3',
      image: '/assets/images/casinha.jpg',
      line: 'Um lugar para dividir palavras e pedaços da vida.'
    },
    '/dedicatoria': {
      title: 'Dedicatória',
      text: 'Dedico este site para minha vó materna e para meu pai, ambos grandes escritores e grandes inspirações na minha vida. Eles que me motivaram a escrever, e espero que um dia possa escrever tão bem quanto eles.',
      image: '/assets/images/portao.jpg',
      line: 'Para quem plantou as primeiras sementes.'
    }
  };

  const flower = `<svg viewBox="0 0 64 64" aria-hidden="true"><g><ellipse class="petal" cx="32" cy="12" rx="8" ry="13"/><ellipse class="petal alt" cx="49" cy="24" rx="8" ry="13" transform="rotate(58 49 24)"/><ellipse class="petal" cx="46" cy="44" rx="8" ry="13" transform="rotate(120 46 44)"/><ellipse class="petal alt" cx="19" cy="45" rx="8" ry="13" transform="rotate(45 19 45)"/><ellipse class="petal" cx="14" cy="24" rx="8" ry="13" transform="rotate(-58 14 24)"/><circle class="center" cx="32" cy="32" r="9"/></g></svg>`;

  const scenes = [
    { id: 'casinha', name: 'A casinha de porta rosa', image: '/assets/images/casinha.jpg', caption: 'Uma porta pequena, um jardim florido e muitas palavras escondidas.' },
    { id: 'cogumelo', name: 'O carrossel cogumelo', image: '/assets/images/cogumelo.jpg', caption: 'Um passeio colorido guarda outras pequenas descobertas.' },
    { id: 'playground', name: 'O playground das flores', image: '/assets/images/playground.jpg', caption: 'Entre flores enormes e brinquedos, há histórias esperando.' },
    { id: 'melancia', name: 'O arco de melancia', image: '/assets/images/melancia.jpg', caption: 'Uma passagem inesperada para mais um punhado de versos.' },
    { id: 'portao', name: 'O portão das vinhas', image: '/assets/images/portao.jpg', caption: 'O caminho continua, serpenteando por entre os jardins.' }
  ];

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function slugPath(slug) { return `/obra/${encodeURIComponent(slug)}`; }
  function go(path, options = {}) {
    if (currentPath === '/jardim' && path !== '/jardim') gardenScrollY = window.scrollY;
    history.pushState({ path }, '', path);
    currentPath = path;
    render();
    if (options.restoreGarden) requestAnimationFrame(() => window.scrollTo({ top: gardenScrollY, behavior: 'instant' }));
    else window.scrollTo({ top: 0, behavior: 'instant' });
    closeMenu();
  }
  function closeMenu() {
    menu.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
  function anchor(path, label, className = '') {
    return `<a class="${className}" href="${path}" data-link>${label}</a>`;
  }
  function renderHome() {
    app.innerHTML = `
      <section class="hero">
        <div class="hero-copy">
          <h1>A Vida Em Versos</h1>
          <p class="hero-subtitle">Um jardim de palavras, encontros e pequenas descobertas.</p>
          ${anchor('/jardim', 'Explorar o jardim <span aria-hidden="true">↗</span>', 'primary-link')}
        </div>
        <div class="hero-art">
          <img src="/assets/images/casinha.jpg" alt="Casinha amarela com porta rosa, telhado rosado e jardim de flores" fetchpriority="high">
          <svg class="hero-flower" viewBox="0 0 64 64" aria-hidden="true"><path d="M31 6 C41 -1 48 8 42 18 C57 11 64 23 51 31 C65 41 56 52 43 45 C43 61 27 64 25 48 C12 60 1 49 14 39 C-1 32 4 18 19 22 C13 8 25 1 31 6Z"/><circle cx="32" cy="32" r="9"/></svg>
        </div>
      </section>
      <p class="welcome-ribbon">Entre sem pressa. Há palavras pelo caminho.</p>
      <section class="home-scenes-tease" aria-label="Um vislumbre do jardim">
        <a href="/jardim" data-link><img src="/assets/images/portao.jpg" alt="Portão verde ornamental aberto para um caminho de pedras sinuoso, cercado por flores"><p>O caminho está aberto. Venha descobrir.</p></a>
      </section>`;
  }
  function renderPage(path) {
    const page = pages[path];
    app.innerHTML = `<section class="page-shell">
      <h1 class="page-heading">${escapeHTML(page.title)}</h1>
      <p class="page-kickerline">${escapeHTML(page.line)}</p>
      <p class="page-lead">${escapeHTML(page.text)}</p>
      <img class="page-illustration" src="${page.image}" alt="Cenário do jardim encantado">
      <div class="page-actions">${anchor('/jardim','Explorar o jardim','primary-link')}</div>
    </section>`;
  }
  function renderGarden() {
    const byScene = Object.fromEntries(scenes.map(s => [s.id, works.filter(w => w.gardenPosition.scene === s.id)]));
    const sections = scenes.map((scene, idx) => {
      const entries = byScene[scene.id] || [];
      const buttons = entries.map(w => `<a class="discovery" style="left:${w.gardenPosition.x}%;top:${w.gardenPosition.y}%" href="${slugPath(w.slug)}" data-link aria-label="Abrir ${escapeHTML(w.title)}">${flower}<span class="discovery-tip">${escapeHTML(w.title)}</span></a>`).join('');
      return `<section class="scene ${idx===2?'scene-wide':''}" aria-label="${escapeHTML(scene.name)}">
        <div class="scene-photo"><img src="${scene.image}" alt="${escapeHTML(scene.name)}" loading="${idx===0?'eager':'lazy'}">${buttons}</div>
        <h2 class="scene-heading">${escapeHTML(scene.name)}</h2>
        <p class="scene-caption">${escapeHTML(scene.caption)}</p>
      </section>`;
    }).join('');
    app.innerHTML = `<section class="garden-intro"><h1 class="page-heading">Explore o jardim</h1><p>Não existe uma ordem certa. Siga sua curiosidade e descubra o que floresceu pelo caminho.</p><a class="primary-link" href="#caminho" data-scroll>Começar a caminhada <span aria-hidden="true">↓</span></a></section><div class="garden-path" id="caminho">${sections}</div>`;
  }
  function renderReader(path) {
    const slug = decodeURIComponent(path.split('/').filter(Boolean).pop() || '');
    const item = works.find(w => w.slug === slug);
    if (!item) { renderNotFound(); return; }
    const index = works.indexOf(item);
    const prev = works[(index - 1 + works.length) % works.length];
    const next = works[(index + 1) % works.length];
    const paragraphs = item.text.split(/\n\s*\n/).map(p => `<p>${escapeHTML(p.trim())}</p>`).join('');
    app.innerHTML = `<article class="reader-shell">
      <div class="reader-top">${anchor('/jardim','← Voltar ao jardim','secondary-link reader-back')}<button class="reader-copy-link" id="copy-link" type="button">Copiar link da obra</button></div>
      <div class="reader-layout">
        <div class="reader-art"><img src="${item.image}" alt="Cenário do jardim associado à obra ${escapeHTML(item.title)}" loading="eager"></div>
        <div class="reader-content"><h1 class="reader-title">${escapeHTML(item.title)}</h1><p class="reader-subtitle">Uma página do jardim aberta para você.</p>
          <div class="reader-paper"><div class="reader-text">${paragraphs}</div></div>
          <nav class="reader-actions" aria-label="Navegar entre obras">${anchor(slugPath(prev.slug),'← Obra anterior','secondary-link')}${anchor(slugPath(next.slug),'Próxima obra →','primary-link')}</nav>
          <div class="reader-actions">${anchor('/jardim','Voltar às descobertas','text-link')}</div>
        </div>
      </div>
    </article>`;
    const copy = document.getElementById('copy-link');
    copy?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(window.location.href); copy.textContent = 'Link copiado!'; }
      catch { copy.textContent = 'Copie o endereço do navegador'; }
    });
  }
  function renderNotFound() {
    app.innerHTML = `<section class="page-shell"><h1 class="page-heading">Este caminho ainda não existe</h1><p class="page-lead">Talvez essa descoberta esteja escondida em outro canto do jardim.</p>${anchor('/jardim','Voltar ao jardim','primary-link')}</section>`;
  }
  function render() {
    const path = window.location.pathname.replace(/\/$/,'') || '/';
    currentPath = path;
    if (path === '/') renderHome();
    else if (path === '/jardim') renderGarden();
    else if (pages[path]) renderPage(path);
    else if (path.startsWith('/obra/')) renderReader(path);
    else renderNotFound();
    document.title = path.startsWith('/obra/') ? `${works.find(w=>w.slug===decodeURIComponent(path.split('/').pop()))?.title || 'Obra'} — A Vida Em Versos` : `${pages[path]?.title || (path==='/jardim'?'Explore o jardim':'A Vida Em Versos')} — A Vida Em Versos`;
    if (menuToggle) menuToggle.setAttribute('aria-expanded', menu.classList.contains('is-open') ? 'true' : 'false');
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-link]');
    if (link) {
      const url = new URL(link.href, window.location.origin);
