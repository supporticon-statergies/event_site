(() => {
  const deadline = new Date("2026-09-16T23:59:59+05:30").getTime();
  const ids = ["days","hours","minutes","seconds"];

  function tick(){
    const box = document.getElementById("countdown");
    if(!box) return;
    const diff = deadline - Date.now();

    if(diff <= 0){
      box.innerHTML = '<div class="closed"><strong>REGISTRATION CLOSED</strong><span>16 SEPTEMBER 2026</span></div>';
      return;
    }

    const values = [
      Math.floor(diff / 86400000),
      Math.floor((diff % 86400000) / 3600000),
      Math.floor((diff % 3600000) / 60000),
      Math.floor((diff % 60000) / 1000)
    ];

    ids.forEach((id,i) => {
      const el = document.getElementById(id);
      if(el) el.textContent = String(values[i]).padStart(2,"0");
    });
  }
  tick();
  setInterval(tick,1000);

  const menu = document.querySelector(".menu");
  const nav = document.querySelector(".nav");
  if(menu) menu.addEventListener("click", () => {
    nav.classList.toggle("open");
  });
})();

// Premium scroll-reveal animation for the HACKFEST page.
(() => {
  const targets = document.querySelectorAll(
    '.section-title, .trust-strip, .countdown, .detail-card, .about-card, .day-card, .map-box, .cta, .idea-quote-inner'
  );
  if (!targets.length) return;

  targets.forEach(el => el.classList.add('motion-reveal'));

  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

  targets.forEach(el => observer.observe(el));
})();


// Previous-year hackathon gallery: curated filters + accessible lightbox + swipe navigation.
(() => {
  const cards = [...document.querySelectorAll('.gallery-card')];
  const lightbox = document.getElementById('galleryLightbox');
  const image = document.getElementById('galleryLightboxImage');
  const caption = document.getElementById('galleryCaption');
  const filters = [...document.querySelectorAll('.gallery-filter')];
  if (!cards.length || !lightbox || !image) return;

  let index = 0;
  let visibleCards = cards.slice();

  cards.forEach((card, i) => {
    card.style.transitionDelay = `${Math.min(i * 35, 420)}ms`;
    card.addEventListener('click', () => openByCard(card));
  });

  function refreshVisible(){
    visibleCards = cards.filter(card => card.dataset.hidden !== 'true');
    cards.forEach(card => card.classList.remove('filter-lead','filter-second','filter-third','filter-wide','filter-portrait'));
    const grid = document.querySelector('.gallery-grid-v2');
    const active = document.querySelector('.gallery-filter.active')?.dataset.filter || 'all';
    if (grid) grid.classList.toggle('filtering', active !== 'all');
    if (active !== 'all') {
      visibleCards.forEach((card, i) => {
        if (i === 0) card.classList.add('filter-lead');
        else if (i === 1) card.classList.add('filter-second');
        else if (i === 2) card.classList.add('filter-third');
        if (card.classList.contains('wide')) card.classList.add('filter-wide');
        if (card.classList.contains('portrait')) card.classList.add('filter-portrait');
      });
    }
  }

  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    cards.forEach(card => {
      const category = card.dataset.category;
      const hidden = filter !== 'all' && !category.split(/\s+/).includes(filter);
      card.dataset.hidden = hidden ? 'true' : 'false';
      card.classList.toggle('is-visible', !hidden);
    });
    refreshVisible();
  }));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:.08, rootMargin:'0px 0px -30px 0px'});
    cards.forEach(card => observer.observe(card));
  } else cards.forEach(card => card.classList.add('is-visible'));

  function openByCard(card){
    refreshVisible();
    const pos = visibleCards.indexOf(card);
    index = pos >= 0 ? pos : 0;
    render();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden','false');
    document.body.style.overflow='hidden';
  }
  function render(){
    const card = visibleCards[index];
    if(!card) return;
    const img = card.querySelector('img');
    const title = card.querySelector('.gallery-overlay strong')?.textContent || 'Hackathon moment';
    image.src = img.src;
    image.alt = img.alt;
    caption.textContent = `${index + 1} / ${visibleCards.length} · ${title}`;
  }
  function close(){
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden','true');
    document.body.style.overflow='';
  }
  function move(step){
    if(!visibleCards.length) return;
    index=(index+step+visibleCards.length)%visibleCards.length;
    render();
  }

  lightbox.querySelector('.gallery-close').addEventListener('click', close);
  lightbox.querySelector('.gallery-prev').addEventListener('click', () => move(-1));
  lightbox.querySelector('.gallery-next').addEventListener('click', () => move(1));
  lightbox.addEventListener('click', e => { if(e.target === lightbox) close(); });
  document.addEventListener('keydown', e => {
    if(!lightbox.classList.contains('open')) return;
    if(e.key === 'Escape') close();
    if(e.key === 'ArrowLeft') move(-1);
    if(e.key === 'ArrowRight') move(1);
  });

  let startX=0;
  lightbox.addEventListener('touchstart', e => { startX=e.changedTouches[0].clientX; }, {passive:true});
  lightbox.addEventListener('touchend', e => {
    const dx=e.changedTouches[0].clientX-startX;
    if(Math.abs(dx)>45) move(dx<0 ? 1 : -1);
  }, {passive:true});
})();
