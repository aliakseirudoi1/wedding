// ===== Настройки сайта: всё, что будем дополнять, лежит здесь =====
const CONFIG = {
  // Ссылка на веб-приложение Google Apps Script (см. README). Пока пусто, анкета работает в демо-режиме.
  rsvpUrl: '',

  // Начало торжества. +03:00 — московское время.
  start: '2027-07-24T14:00:00+03:00',

  // Ссылка «Открыть на карте». Пока пусто, кнопка неактивна.
  mapUrl: '',

  // Время, событие, иконка: welcome, rings, photo, food, bar, cake, sunset, dance
  plan: [
    ['14:00', 'Велком-зона', 'welcome'],
    ['14:30', 'Свадебная церемония', 'rings'],
    ['15:00', 'Фото с гостями и подарки', 'photo'],
    ['15:30', 'Банкет и программа', 'food'],
    ['16:00', 'Лаунж-зоны и бар', 'bar'],
    ['21:00', 'Торт', 'cake'],
    ['22:00', 'События на закате', 'sunset'],
    ['22:30', 'Танцы и диджей', 'dance'],
  ],

  drinks: ['Шампанское', 'Белое вино', 'Красное вино', 'Водка', 'Коньяк', 'Виски', 'Коктейли от бармена', 'Только безалкогольные'],

  // Дресс-код: кружки тканей из папки assets/dress
  dressWomen: [
    ['w1-pearl.jpg', 'Жемчужный'],
    ['w2-champagne.jpg', 'Шампань'],
    ['w3-caramel.jpg', 'Карамель'],
    ['w4-chocolate.jpg', 'Шоколад'],
    ['w5-rose.jpg', 'Пыльная роза'],
  ],
  dressMen: [
    ['m1-ivory.jpg', 'Айвори'],
    ['m2-chocolate.jpg', 'Шоколад'],
    ['m3-black.jpg', 'Чёрный'],
  ],
};

// ===== Дальше код, его обычно трогать не нужно =====
{
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const heart = '<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 29C6 21 1 15 1 9a7.5 7.5 0 0 1 15-2 7.5 7.5 0 0 1 15 2c0 6-5 12-15 20z" fill="var(--ac)"/></svg>';

  // Календарь июля 2027, неделя с понедельника; сердце рисуется вокруг 24
  const first = (new Date(2027, 6, 1).getDay() + 6) % 7;
  const ring = '<svg viewBox="0 0 32 30" aria-hidden="true"><path pathLength="100" d="M16 28C6.5 20.5 1.5 15 1.5 9.3a7 7 0 0 1 14.5-2.3 7 7 0 0 1 14.5 2.3C30.5 15 25.5 20.5 16 28z" fill="none" stroke="var(--ac)" stroke-width="1.3"/></svg>';
  $('cal').innerHTML =
    ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => `<b>${d}</b>`).join('') +
    '<span></span>'.repeat(first) +
    Array.from({ length: 31 }, (_, i) => (i + 1 === 24
      ? `<span class="day">${ring}<em>24</em></span>`
      : `<span>${i + 1}</span>`)).join('');
  const inv = $('invite');
  const invSeen = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { inv.classList.add('on'); invSeen.disconnect(); }
  }), { threshold: 0.35 });
  invSeen.observe(inv);

  // План дня, палитра, напитки
  const ICONS = {
    welcome: '<path d="M8 3h8l-.8 6.2a3.2 3.2 0 0 1-6.4 0zM12 12.5V20M8.5 20.5h7M8.6 6.5h6.8"/>',
    rings: '<circle cx="9" cy="14.5" r="5"/><circle cx="15" cy="14.5" r="5"/><path d="M9 9.5l-1.6-2.3L9 5l1.6 2.2z"/>',
    photo: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l1.6-2.6h4.8L16 7"/><circle cx="12" cy="13.5" r="3.6"/>',
    food: '<path d="M6 3v5a2 2 0 0 0 4 0V3M8 3v18M16.5 21V3c-2 1.6-3 4.4-3 8h3"/>',
    bar: '<path d="M5 5h14l-7 8zM12 13v7M8.5 20.5h7M15.5 5l2.5-2.5M7.5 7.8h9"/>',
    cake: '<path d="M4 20.5h16M5 20.5v-7h14v7M7 13.5v-4h10v4M12 9.5V7"/><path d="M12 7c-1.2-.9-1-2.5 0-4 1 1.5 1.2 3.1 0 4z"/><path d="M5 16.5c1.2 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0"/>',
    sunset: '<path d="M3 17.5h18M6 20.5h12M7 17.5a5 5 0 0 1 10 0M12 5v3M5.2 10.7l1.8 1.5M18.8 10.7 17 12.2"/>',
    dance: '<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path d="M9 9l10-2"/>'
  };
  $('plan-list').innerHTML = CONFIG.plan
    .map(([t, n, k], i) => `<li style="--i:${i}"><div class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ICONS.welcome}</svg></div><div><time>${esc(t)}</time><span>${esc(n)}</span></div></li>`).join('');
  const planSec = $('plan');
  const planSeen = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { planSec.classList.add('on'); planSeen.disconnect(); }
  }), { threshold: 0.2 });
  planSeen.observe(planSec);
  const fab = (list) => list
    .map(([f, n]) => `<li><img src="assets/dress/${esc(f)}" alt="" width="200" height="200" loading="lazy"><span>${esc(n)}</span></li>`).join('');
  $('dress-women').innerHTML = fab(CONFIG.dressWomen);
  $('dress-men').innerHTML = fab(CONFIG.dressMen);
  $('drinks').innerHTML = CONFIG.drinks
    .map((d, i) => `<label><input type="checkbox" name="drinks" id="drink-${i}" value="${esc(d)}"> ${esc(d)}</label>`).join('')
    + '<label><input type="checkbox" id="drink-own"> Свой вариант</label>';

  // Фото площадки плавно отдаляется при прокрутке
  const venue = $('place');
  const venueSeen = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { venue.classList.add('on'); venueSeen.disconnect(); }
  }), { threshold: 0.25 });
  venueSeen.observe(venue);

  // Кружки тканей появляются по очереди
  const dress = $('dress');
  const dressSeen = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { dress.classList.add('on'); dressSeen.disconnect(); }
  }), { threshold: 0.3 });
  dressSeen.observe(dress);

  // Строки «Деталей» проявляются по очереди
  const det = $('details');
  const detSeen = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { det.classList.add('on'); detSeen.disconnect(); }
  }), { threshold: 0.25 });
  detSeen.observe(det);

  // Финальное фото и надпись проявляются в конце страницы
  const fin = $('final');
  const finSeen = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { fin.classList.add('on'); finSeen.disconnect(); }
  }), { threshold: 0.3 });
  finSeen.observe(fin);

  // Карта
  if (CONFIG.mapUrl.startsWith('https://')) {
    const m = $('map-btn');
    m.href = CONFIG.mapUrl;
    m.target = '_blank';
    m.rel = 'noopener';
    m.removeAttribute('aria-disabled');
  } else {
    $('map-btn').addEventListener('click', (e) => e.preventDefault());
  }

  // Таймер
  const units = ['дней', 'часов', 'минут', 'секунд'];
  $('countdown').innerHTML = units
    .map((u) => `<div><div class="hb">${heart}<strong>0</strong></div><small>${u}</small></div>`).join('');
  const nums = [...$('countdown').querySelectorAll('strong')];
  const target = new Date(CONFIG.start).getTime();
  const tick = () => {
    const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60]
      .forEach((v, i) => { nums[i].textContent = v; });
  };
  tick();
  setInterval(tick, 1000);

  // Анкета
  const form = $('rsvp-form');
  const msg = $('msg');
  const drinksBox = $('drinks-box');
  const say = (text, err) => { msg.textContent = text; msg.classList.toggle('err', !!err); };
  const send = $('send');
  const ownBox = $('own-box');
  const sync = () => {
    drinksBox.hidden = $('come-no').checked;
    ownBox.hidden = !$('drink-own').checked;
    send.textContent = $('come-yes').checked ? 'Я приду!' : 'Отправить ответ';
  };
  form.addEventListener('change', (e) => {
    sync();
    if (e.target.id === 'drink-own' && e.target.checked) $('g-own').focus();
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('g-name').value.trim();
    const attend = form.querySelector('input[name=attend]:checked');
    if (!name) { say('Пожалуйста, напишите имя и фамилию', true); $('g-name').focus(); return; }
    if (!attend) { say('Пожалуйста, отметьте, сможете ли вы прийти', true); return; }
    const own = $('drink-own').checked ? $('g-own').value.trim() : '';
    const drinks = attend.value === 'Да'
      ? [...form.querySelectorAll('input[name=drinks]:checked')].map((x) => x.value)
        .concat(own ? [`Свой вариант: ${own}`] : []).join(', ')
      : '';
    if (!CONFIG.rsvpUrl) {
      say('Анкета пока работает в демо-режиме: ответ никуда не отправлен');
      return;
    }
    const btn = send;
    btn.disabled = true;
    say('Отправляем…');
    try {
      await fetch(CONFIG.rsvpUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: new URLSearchParams({ name, attend: attend.value, drinks }),
      });
      form.reset();
      sync();
      say(attend.value === 'Да' ? 'Спасибо! Будем очень ждать вас' : 'Спасибо, что ответили! Нам будет вас не хватать');
    } catch {
      say('Не получилось отправить. Проверьте интернет и попробуйте ещё раз', true);
    } finally {
      btn.disabled = false;
    }
  });

  // Музыка: кнопка появится, только если положить файл assets/music.mp3
  const audio = $('audio');
  const mus = $('music');
  fetch(audio.getAttribute('src'), { method: 'HEAD' })
    .then((r) => { if (r.ok) mus.hidden = false; })
    .catch(() => {});
  mus.addEventListener('click', async () => {
    try {
      if (audio.paused) { await audio.play(); } else { audio.pause(); }
    } catch { /* браузер не дал включить звук */ }
    const on = !audio.paused;
    mus.setAttribute('aria-pressed', on);
    mus.setAttribute('aria-label', on ? 'Выключить музыку' : 'Включить музыку');
  });

  // Высота первого экрана фиксируется один раз: в Safari на iPhone панель браузера
  // сворачивается при прокрутке, и без этого фото «переобрезается» и дёргается
  let heroW = 0;
  const fixHero = () => {
    if (innerWidth === heroW) return;
    heroW = innerWidth;
    document.documentElement.style.setProperty('--hero-h', `${innerHeight}px`);
  };
  fixHero();
  addEventListener('resize', fixHero);

  // Меню
  const burger = $('burger');
  const setMenu = (on) => {
    document.body.classList.toggle('menu-open', on);
    burger.setAttribute('aria-expanded', on);
    burger.setAttribute('aria-label', on ? 'Закрыть меню' : 'Открыть меню');
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  document.querySelectorAll('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Плавное появление разделов и подсветка пункта меню
  const sections = [...document.querySelectorAll('main section')];
  const links = [...document.querySelectorAll('.nav a')];
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.remove('pre'); reveal.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top > window.innerHeight) { s.classList.add('pre'); reveal.observe(s); }
    });
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.hash === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }
}
