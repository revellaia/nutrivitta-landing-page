(() => {
  const menu = window.NutrivittaMenu;
  const menuList = document.querySelector('[data-menu-list]');
  const menuCount = document.querySelector('[data-menu-count]');
  const filterList = document.querySelector('[data-menu-filters]');
  const menuAddons = document.querySelector('[data-menu-addons]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const siteHeader = document.querySelector('.site-header');

  const money = (value) => new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL', minimumFractionDigits: 2,
  }).format(value);

  function createMenuItem(item) {
    const article = document.createElement('article');
    article.className = 'menu-item reveal';

    const meta = document.createElement('div');
    meta.className = 'menu-item__meta';
    meta.innerHTML = `<span class="menu-item__category">${item.category}</span><span>${item.size}</span>`;

    const heading = document.createElement('h3');
    heading.textContent = item.name;

    const subtitle = document.createElement('p');
    subtitle.className = 'menu-item__subtitle';
    subtitle.textContent = item.subtitle;

    const ingredients = document.createElement('p');
    ingredients.className = 'menu-item__ingredients';
    ingredients.textContent = item.ingredients;

    const footer = document.createElement('div');
    footer.className = 'menu-item__footer';

    const price = document.createElement('strong');
    price.className = 'menu-item__price';
    price.textContent = money(item.price);

    const action = document.createElement('a');
    action.className = 'text-link';
    action.href = menu.buildWhatsAppUrl(item.name);
    action.target = '_blank';
    action.rel = 'noopener noreferrer';
    action.textContent = 'Pedir este bowl';

    footer.append(price, action);
    article.append(meta, heading, subtitle, ingredients, footer);
    return article;
  }

  function renderMenu(category = 'Todos') {
    const items = category === 'Todos'
      ? menu.bowls
      : menu.bowls.filter((item) => item.category === category);

    menuList.replaceChildren(...items.map(createMenuItem));
    menuCount.textContent = `${items.length} opções no cardápio`;

    filterList.querySelectorAll('button').forEach((button) => {
      const selected = button.dataset.category === category;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  function createAddonGroup(label, lines, trailingPrice = '') {
    const group = document.createElement('div');
    const title = document.createElement('span');
    title.textContent = label;
    const list = document.createElement('p');
    lines.forEach((line, index) => {
      if (index > 0) list.append(document.createElement('br'));
      list.append(document.createTextNode(line));
    });
    group.append(title, list);
    if (trailingPrice) {
      const price = document.createElement('b');
      price.textContent = trailingPrice;
      group.append(price);
    }
    return group;
  }

  function renderMenuAddons() {
    if (!menuAddons) return;
    const extras = menu.extras.map((item) => `${item.name} ${money(item.price)}`);
    const sauces = menu.sauces.map((item) => item.name);
    const juices = menu.juices.map((item) => item.name === 'Detox Verde'
      ? `${item.name} (${item.description})`
      : item.name);
    menuAddons.replaceChildren(
      createAddonGroup('Extras', extras),
      createAddonGroup('Molhos · 60 g', sauces),
      createAddonGroup('Sucos naturais · 300 ml', juices, money(menu.juices[0]?.price ?? 8)),
    );
  }

  menu.menuCategories.forEach((category) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.category = category;
    button.textContent = category;
    button.addEventListener('click', () => renderMenu(category));
    filterList.append(button);
  });
  renderMenu();
  renderMenuAddons();

  menuToggle?.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.querySelector('.menu-toggle__label').textContent = isOpen ? 'Fechar' : 'Navegação';
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      menuToggle?.setAttribute('aria-expanded', 'false');
      const label = menuToggle?.querySelector('.menu-toggle__label');
      if (label) label.textContent = 'Navegação';
    });
  });

  const updateHeader = () => siteHeader?.classList.toggle('is-scrolled', window.scrollY > 24);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const revealObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
    : null;

  document.querySelectorAll('.reveal').forEach((element) => {
    if (revealObserver) revealObserver.observe(element);
    else element.classList.add('is-visible');
  });

  const motionPlayer = document.querySelector('[data-motion-player]');
  const motionStage = document.querySelector('[data-motion-stage]');
  const motionStageFrame = document.querySelector('.motion-stage__frame');
  const motionVideo = document.querySelector('[data-motion-video]');
  const motionCaption = document.querySelector('[data-motion-caption]');
  const motionThumbs = [...document.querySelectorAll('[data-video-index]')];
  const motionPrevious = document.querySelector('[data-motion-prev]');
  const motionNext = document.querySelector('[data-motion-next]');
  let activeMotionIndex = 0;
  let touchStart = null;
  let motionInView = false;
  const motionVideoProfiles = [
    { fit: 'cover', position: '50% 50%' },
    { fit: 'cover', position: '50% 48%' },
    { fit: 'cover', position: '50% 50%' },
    { fit: 'cover', position: '50% 50%' },
    { fit: 'cover', position: '50% 48%' },
    { fit: 'cover', position: '50% 50%' },
  ];

  function setMotionSelection(index) {
    activeMotionIndex = (index + motionThumbs.length) % motionThumbs.length;
    motionThumbs.forEach((thumb, thumbIndex) => {
      const selected = thumbIndex === activeMotionIndex;
      thumb.classList.toggle('is-active', selected);
      thumb.setAttribute('aria-selected', String(selected));
      thumb.tabIndex = selected ? 0 : -1;
    });
    if (motionVideo) {
      const profile = motionVideoProfiles[activeMotionIndex] || motionVideoProfiles[0];
      motionVideo.style.objectFit = profile.fit;
      motionVideo.style.objectPosition = profile.position;
    }
    if (motionCaption) {
      const activeThumb = motionThumbs[activeMotionIndex];
      motionCaption.textContent = `Vídeo ${String(activeMotionIndex + 1).padStart(2, '0')} · ${activeThumb?.getAttribute('aria-label')?.replace(/^Vídeo \d+ — /, '') || 'conteúdo real da Nutrivitta'}`;
    }
  }

  function playMotionVideo() {
    if (!motionVideo || !motionInView) return;
    motionVideo.play().catch(() => {});
  }

  function loadActiveMotionVideo({ autoplay = true } = {}) {
    if (!motionVideo || !motionThumbs.length || !motionInView) return;
    const source = motionThumbs[activeMotionIndex].dataset.videoSrc;
    if (motionVideo.dataset.loadedSource === source) {
      if (autoplay) playMotionVideo();
      return;
    }

    motionVideo.pause();
    motionVideo.removeAttribute('src');
    motionVideo.load();
    motionVideo.classList.add('is-transitioning');
    motionVideo.src = source;
    motionVideo.dataset.loadedSource = source;
    motionVideo.preload = 'metadata';
    motionVideo.load();
    if (autoplay) playMotionVideo();
  }

  function selectMotionVideo(index) {
    if (!motionVideo || !motionThumbs.length) return;
    setMotionSelection(index);
    loadActiveMotionVideo();
  }

  motionVideo?.addEventListener('loadeddata', () => {
    motionVideo.classList.remove('is-transitioning');
    playMotionVideo();
  });

  motionThumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => selectMotionVideo(Number(thumb.dataset.videoIndex)));
    thumb.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      selectMotionVideo(Number(thumb.dataset.videoIndex) + (event.key === 'ArrowRight' ? 1 : -1));
      motionThumbs[activeMotionIndex].focus();
    });
  });
  motionPrevious?.addEventListener('click', () => selectMotionVideo(activeMotionIndex - 1));
  motionNext?.addEventListener('click', () => selectMotionVideo(activeMotionIndex + 1));
  motionStage?.addEventListener('keydown', (event) => {
    if (event.target !== motionStage) return;
    if (event.key === 'ArrowLeft') selectMotionVideo(activeMotionIndex - 1);
    if (event.key === 'ArrowRight') selectMotionVideo(activeMotionIndex + 1);
  });

  motionStageFrame?.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    touchStart = touch ? { x: touch.clientX, y: touch.clientY } : null;
  }, { passive: true });
  motionStageFrame?.addEventListener('touchend', (event) => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const deltaX = (touch?.clientX ?? touchStart.x) - touchStart.x;
    const deltaY = (touch?.clientY ?? touchStart.y) - touchStart.y;
    if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY)) {
      selectMotionVideo(activeMotionIndex + (deltaX < 0 ? 1 : -1));
    }
    touchStart = null;
  }, { passive: true });

  const motionObserver = motionPlayer && 'IntersectionObserver' in window
    ? new IntersectionObserver(([entry]) => {
      motionInView = entry.isIntersecting && entry.intersectionRatio > 0.16;
      if (motionInView) {
        loadActiveMotionVideo({ autoplay: true });
      } else if (motionVideo) {
        motionVideo.pause();
      }
    }, { rootMargin: '240px 0px', threshold: [0, 0.16, 0.5] })
    : null;

  if (motionObserver) motionObserver.observe(motionPlayer);
  else {
    motionInView = true;
    loadActiveMotionVideo();
  }
  setMotionSelection(0);

  document.querySelector('[data-year]').textContent = new Date().getFullYear();
})();
