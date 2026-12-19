// ===== Настройки сайта: всё, что будем дополнять, лежит здесь =====
const CONFIG = {
  // Ссылка на веб-приложение Google Apps Script (см. README). Пока пусто, анкета работает в демо-режиме.
  rsvpUrl: '',

  // Начало торжества. +03:00 — московское время.
  start: '2027-07-24T14:00:00+03:00',

  // Ссылка «Открыть на карте». Пока пусто, кнопка неактивна.
  mapUrl: '',

  plan: [
    ['14:00', 'Велком-зона'],
    ['14:30', 'Свадебная церемония'],
    ['15:00', 'Фото с гостями и подарки'],
    ['15:30', 'Банкет и программа'],
    ['16:00', 'Лаунж-зоны и бар'],
    ['21:00', 'Торт'],
    ['22:00', 'События на закате'],
    ['22:30', 'Танцы и диджей'],
  ],

  drinks: ['Шампанское', 'Белое вино', 'Красное вино', 'Водка', 'Коньяк', 'Виски', 'Только безалкогольные'],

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
  $('plan-list').innerHTML = CONFIG.plan
    .map(([t, n]) => `<li><span class="t">${esc(t)}</span><span class="n">${esc(n)}</span></li>`).join('');
  const fab = (list) => list
    .map(([f, n]) => `<li><img src="assets/dress/${esc(f)}" alt="" width="200" height="200" loading="lazy"><span>${esc(n)}</span></li>`).join('');
  $('dress-women').innerHTML = fab(CONFIG.dressWomen);
  $('dress-men').innerHTML = fab(CONFIG.dressMen);
  $('drinks').innerHTML = CONFIG.drinks
    .map((d, i) => `<label${i === CONFIG.drinks.length - 1 ? ' class="wide"' : ''}><input type="checkbox" name="drinks" id="drink-${i}" value="${esc(d)}"> ${esc(d)}</label>`).join('');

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
  form.addEventListener('change', () => {
    drinksBox.hidden = $('come-no').checked;
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('g-name').value.trim();
    const attend = form.querySelector('input[name=attend]:checked');
    if (!name) { say('Пожалуйста, напишите имя и фамилию', true); $('g-name').focus(); return; }
    if (!attend) { say('Пожалуйста, отметьте, сможете ли вы прийти', true); return; }
    const drinks = attend.value === 'Да'
      ? [...form.querySelectorAll('input[name=drinks]:checked')].map((x) => x.value).join(', ')
      : '';
    if (!CONFIG.rsvpUrl) {
      say('Анкета пока работает в демо-режиме: ответ никуда не отправлен');
      return;
    }
    const btn = $('send');
    btn.disabled = true;
    say('Отправляем…');
    try {
      await fetch(CONFIG.rsvpUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: new URLSearchParams({ name, attend: attend.value, drinks }),
      });
      form.reset();
      drinksBox.hidden = false;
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
