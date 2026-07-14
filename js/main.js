/* ============================================================
   НАПИТКИ ВМЕСТЕ — общие скрипты
   Age Gate · Cookie Consent · RU/EN · Hero-слайдер · Reveal ·
   Счётчики · AI-ассистент · Фильтры брендов · Этапы пивоварения
   ============================================================ */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Помечаем документ как JS-активный: скрытые reveal-состояния применяются
  // только при наличии .js — контент не «пропадает» без JS и в headless.
  document.documentElement.classList.add('js');

  /* ---------------- Age Gate (18+) ---------------- */
  const gate = $('#age-gate');
  if (gate) {
    if (localStorage.getItem('nv_age_ok') === '1') {
      gate.hidden = true;
    } else {
      document.body.style.overflow = 'hidden';
      $('#age-yes').addEventListener('click', () => {
        localStorage.setItem('nv_age_ok', '1');
        gate.classList.add('is-leaving');
        document.body.style.overflow = '';
        setTimeout(() => { gate.hidden = true; }, 650);
      });
      $('#age-no').addEventListener('click', () => {
        window.location.href = 'https://xn--80aidkcem6achqdued.xn--p1ai/';
      });
    }
  }

  /* ---------------- Cookie Consent ---------------- */
  const cookieBar = $('#cookie-bar');
  if (cookieBar && !localStorage.getItem('nv_cookies_ok')) {
    setTimeout(() => cookieBar.classList.add('is-shown'), 1600);
    $('#cookie-accept').addEventListener('click', () => {
      localStorage.setItem('nv_cookies_ok', '1');
      cookieBar.classList.remove('is-shown');
    });
  }

  /* ---------------- Header: scroll + burger + поиск ---------------- */
  const header = $('.header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const burger = $('.burger');
  const nav = $('.nav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
  }

  const searchOverlay = $('#search-overlay');
  if (searchOverlay) {
    $('#search-open').addEventListener('click', () => {
      searchOverlay.classList.add('is-open');
      setTimeout(() => $('input', searchOverlay).focus(), 200);
    });
    $('.search-close', searchOverlay).addEventListener('click', () => searchOverlay.classList.remove('is-open'));
    searchOverlay.addEventListener('keydown', e => { if (e.key === 'Escape') searchOverlay.classList.remove('is-open'); });
  }

  /* ---------------- Мультиязычность RU/EN (демо) ----------------
     Подменяем текстовые ноды с data-i18n. Полноценная локализация
     в продакшене делается на уровне CMS — здесь демо-механика. */
  const I18N = {
    en: {
      'nav.about': 'About us', 'nav.brands': 'Brands', 'nav.sustain': 'Sustainability',
      'nav.career': 'Career TOGETHER', 'nav.press': 'Press office', 'nav.contacts': 'Contacts',
      'nav.brewing': 'Brewing',
      'hero.mission': 'Dreaming bigger, filling the future with joyful moments TOGETHER',
      'hero.cta': 'About the company', 'hero.cta2': 'Our brands',
      'home.brands': 'Our brands', 'home.brands.all': 'All brands',
      'home.numbers': 'The company in numbers',
      'home.career': 'Career TOGETHER', 'home.career.text': 'Grow with the leading brewing company in Russia.',
      'home.career.cta': 'Join the team',
      'about.title': 'Who we are', 'about.principles': '10 principles of the company',
      'about.geo': 'Production geography', 'about.history': 'Our history',
      'brands.title': 'Our brands', 'brewing.title': 'Brewing',
      'career.title': 'Career TOGETHER', 'career.values': 'Why us',
      'career.jobs': 'Open positions', 'career.students': 'For students and graduates',
      'footer.subscribe': 'Subscribe to press releases',
    },
    ru: {} // русские строки — исходные, восстанавливаем из data-i18n-ru
  };

  const langBtns = $$('.lang-switch button');
  function setLang(lang) {
    $$('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (!el.dataset.i18nRu) el.dataset.i18nRu = el.textContent.trim();
      if (lang === 'en' && I18N.en[key]) el.textContent = I18N.en[key];
      if (lang === 'ru') el.textContent = el.dataset.i18nRu;
    });
    langBtns.forEach(b => b.classList.toggle('is-active', b.dataset.lang === lang));
    document.documentElement.lang = lang;
    localStorage.setItem('nv_lang', lang);
  }
  langBtns.forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  if (localStorage.getItem('nv_lang') === 'en') setLang('en');

  /* ---------------- Hero-слайдер (листание, CMWP-приём) ---------------- */
  const deck = $('.hero-deck');
  if (deck) {
    const slides = $$('.hero-slide', deck);
    const dots = $$('.hero-pag button', deck);
    const progress = $('.hero-progress', deck);
    let idx = 0, timer = null;
    const DUR = 7000;

    function go(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
      restartProgress();
    }
    function restartProgress() {
      if (!progress || reduced) return;
      progress.style.transition = 'none';
      progress.style.width = '0';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        progress.style.transition = `width ${DUR}ms linear`;
        progress.style.width = '100%';
      }));
    }
    function play() { if (!reduced) timer = setInterval(() => go(idx + 1), DUR); }
    dots.forEach((d, i) => d.addEventListener('click', () => { clearInterval(timer); go(i); play(); }));
    let touchY = null;
    deck.addEventListener('wheel', e => {
      // листание колесом внутри hero, пока не долистали до конца
      if (window.scrollY > 10) return;
      if (e.deltaY > 30 && idx < slides.length - 1) { e.preventDefault(); clearInterval(timer); go(idx + 1); play(); }
      else if (e.deltaY < -30 && idx > 0) { e.preventDefault(); clearInterval(timer); go(idx - 1); play(); }
    }, { passive: false });
    deck.addEventListener('touchstart', e => { touchY = e.touches[0].clientY; }, { passive: true });
    deck.addEventListener('touchend', e => {
      if (touchY === null) return;
      const dy = touchY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 60 && window.scrollY < 10) { clearInterval(timer); go(idx + (dy > 0 ? 1 : -1)); play(); }
      touchY = null;
    }, { passive: true });
    go(0); play();
  }

  /* ---------------- Reveal при скролле ---------------- */
  const revealEls = $$('.reveal, .reveal-stagger');
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  revealEls.forEach(el => io.observe(el));
  // Подстраховка: всё, что уже в зоне видимости на момент загрузки, показываем
  // без ожидания скролла (важно для headless-рендера, печати, восстановления позиции).
  const revealInView = () => revealEls.forEach(el => {
    if (el.classList.contains('is-visible')) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.94) el.classList.add('is-visible');
  });
  window.addEventListener('load', () => setTimeout(revealInView, 300));

  /* ---------------- Счётчики цифр ---------------- */
  const counterIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      counterIO.unobserve(en.target);
      const el = en.target, target = parseInt(el.dataset.count, 10);
      if (reduced) { el.firstChild.textContent = target; return; }
      const t0 = performance.now(), dur = 1600;
      (function tick(t) {
        const p = Math.min((t - t0) / dur, 1);
        el.firstChild.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach(el => counterIO.observe(el));

  /* ---------------- Карусель брендов (главная) ---------------- */
  const strip = $('.brand-strip__track');
  if (strip) {
    const step = () => Math.min(strip.clientWidth * 0.8, 640);
    $('#strip-prev') && $('#strip-prev').addEventListener('click', () => strip.scrollBy({ left: -step(), behavior: 'smooth' }));
    $('#strip-next') && $('#strip-next').addEventListener('click', () => strip.scrollBy({ left: step(), behavior: 'smooth' }));
  }

  /* ---------------- Фильтр брендов (brands.html) ---------------- */
  const filterBar = $('.filter-bar');
  if (filterBar) {
    const cards = $$('.product-card');
    filterBar.addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      $$('.filter-btn', filterBar).forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const f = btn.dataset.filter;
      cards.forEach(c => {
        const show = f === 'all' || c.dataset.cat === f;
        c.classList.toggle('is-hidden', !show);
      });
    });
  }

  /* ---------------- Этапы пивоварения (brewing.html) ---------------- */
  const flow = $('.process-flow');
  if (flow) {
    const detail = {
      img: $('#step-img'), h: $('#step-title'), p: $('#step-text')
    };
    flow.addEventListener('click', e => {
      const card = e.target.closest('.step-card');
      if (!card) return;
      $$('.step-card', flow).forEach(c => c.classList.remove('is-active'));
      card.classList.add('is-active');
      if (detail.h) {
        detail.h.textContent = card.dataset.title;
        detail.p.textContent = card.dataset.text;
        if (card.dataset.img) { detail.img.src = card.dataset.img; detail.img.alt = card.dataset.title; }
      }
    });
    const first = $('.step-card', flow);
    if (first) first.click();
  }

  /* ---------------- География: карта ↔ список ---------------- */
  $$('.geo-item').forEach(item => {
    item.addEventListener('mouseenter', () => activateGeo(item.dataset.city));
    item.addEventListener('click', () => activateGeo(item.dataset.city));
  });
  $$('.geo-dot').forEach(dot => {
    dot.addEventListener('mouseenter', () => activateGeo(dot.dataset.city));
  });
  function activateGeo(city) {
    $$('.geo-item').forEach(i => i.classList.toggle('is-active', i.dataset.city === city));
    $$('.geo-dot').forEach(d => d.classList.toggle('is-active', d.dataset.city === city));
    $$('.geo-dot-label').forEach(l => l.classList.toggle('is-active', l.dataset.city === city));
  }

  /* ---------------- Фирменный волновой паттерн (брендбук, стр. 32) ----------------
     Вертикальные штрихи с синусоидальной высотой — сигнатура бренда. */
  $$('[data-wavebars]').forEach(host => {
    const color = host.dataset.wavebars || '#FECFA5';
    const H = 140, W = 1440, n = 64;
    let bars = '';
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * (W / n);
      const h = 34 + 70 * Math.abs(Math.sin(i * 0.24 + 1.2)) + 24 * Math.sin(i * 0.61);
      bars += `<rect x="${(x - 2.4).toFixed(1)}" y="${(H - h).toFixed(1)}" width="4.8" height="${h.toFixed(1)}" rx="2.4" fill="url(#wb-${host.id})"/>`;
    }
    host.innerHTML =
      `<svg class="wavebars${host.dataset.top !== undefined ? ' wavebars--top' : ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">` +
      `<defs><linearGradient id="wb-${host.id}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${color}" stop-opacity="0"/><stop offset="1" stop-color="${color}" stop-opacity=".55"/>` +
      `</linearGradient></defs>${bars}</svg>`;
  });

  /* ---------------- AI-ассистент (фронтенд-заглушка) ---------------- */
  const fab = $('#ai-fab'), chat = $('#ai-chat');
  if (fab && chat) {
    const log = $('.ai-chat__log', chat);
    const input = $('.ai-chat__input input', chat);
    let greeted = false;

    const answers = [
      { re: /ваканс|карьер|работ|job|career/i, text: 'Мы всегда рады новым людям! Актуальные вакансии, программы стажировок и лидерские программы — в разделе <a href="career.html">Карьера ВМЕСТЕ</a>.' },
      { re: /бренд|пиво|напит|kozel|efes|essa|натахтари|volt|zeno|brand/i, text: 'В нашем портфеле более 60 брендов — от Velkopopovický Kozel до лимонадов «Натахтари». Смотрите весь портфель на странице <a href="brands.html">Бренды</a>.' },
      { re: /завод|производ|пивовар|варк|brew|factor/i, text: 'У нас 11 заводов и 3 солодовенных комплекса по всей России. Об этапах производства — на странице <a href="brewing.html">Пивоварение</a>, о географии — в разделе <a href="about.html">Кто мы</a>.' },
      { re: /компан|о нас|истори|принцип|миссия|about/i, text: 'Компания «Напитки Вместе» — крупнейшая пивоваренная компания России. Наша история с 1999 года, миссия и 10 принципов — в разделе <a href="about.html">Кто мы</a>.' },
      { re: /контакт|связ|адрес|почт|телефон|contact/i, text: 'Связаться с нами можно через раздел «Контакты» в меню, а для СМИ работает Пресс-офис. Подписка на пресс-релизы — в подвале сайта.' },
    ];
    const fallback = 'Я пока учусь и лучше всего ориентируюсь в разделах сайта. Попробуйте спросить про <a href="brands.html">бренды</a>, <a href="career.html">вакансии</a> или <a href="brewing.html">производство</a>.';

    function addMsg(html, who) {
      const div = document.createElement('div');
      div.className = 'ai-msg ai-msg--' + who;
      div.innerHTML = html;
      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
      return div;
    }
    function botReply(userText) {
      const typing = document.createElement('div');
      typing.className = 'ai-msg ai-msg--bot ai-typing';
      typing.innerHTML = '<i></i><i></i><i></i>';
      log.appendChild(typing);
      log.scrollTop = log.scrollHeight;
      setTimeout(() => {
        typing.remove();
        const hit = answers.find(a => a.re.test(userText));
        addMsg(hit ? hit.text : fallback, 'bot');
      }, 900 + Math.random() * 600);
    }
    function send(text) {
      if (!text.trim()) return;
      addMsg(text.replace(/</g, '&lt;'), 'user');
      botReply(text);
    }

    fab.addEventListener('click', () => {
      const open = chat.classList.toggle('is-open');
      fab.setAttribute('aria-expanded', open);
      if (open && !greeted) {
        greeted = true;
        setTimeout(() => addMsg('Здравствуйте! Я виртуальный помощник «Напитки Вместе». Помогу сориентироваться на сайте 🙂', 'bot'), 300);
        setTimeout(() => addMsg('Ищете вакансии? Хотите узнать о наших брендах? Спросите меня или выберите тему ниже.', 'bot'), 1100);
      }
      if (open) input.focus();
    });
    $('.ai-chat__close', chat).addEventListener('click', () => chat.classList.remove('is-open'));
    $$('.ai-quick button', chat).forEach(b => b.addEventListener('click', () => send(b.textContent)));
    $('.ai-chat__input', chat).addEventListener('submit', e => {
      e.preventDefault();
      send(input.value);
      input.value = '';
    });
  }
})();
