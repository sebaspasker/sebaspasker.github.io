'use strict';

(() => {
  const { PX, PREFS } = window;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  const quiet = () => PX.paused || PX.reduced.matches;

  const GALLERIES = {
    gloria: ['Gloria2', ['gloria_05', 'gloria_04', 'gloria_03', 'gloria_02', 'gloria_01']],
    deepfish: ['Deepfish2', ['webgis_05', 'webgis_04', 'webgis_03', 'webgis_02', 'webgis_01']],
    guide: ['BJJ Guide', ['bjj_01']],
    rol: ['ROL Game', ['sd_01', 'sd_02']],
    dots: ['dotfiles 2.0', ['hobby_linux']]
  };

  /* ---------- icons: 12 by 12, three hex digits per row ---------- */

  const ICONS = {
    wave: '0001803c0660473c3e8001803c3666c3c800',
    clock: '606ef7dfb30c66666667660630c1f830c204',
    target: '0601f836c666462f9ff9f46266636c1f8060',
    map: '000cccffff77eefdefddfebff7ffff333000',
    boat: '04006007007817c140140fff7fe7fe3fc000',
    fish: '0000000f13fd6fffff7ff3fd0f1000000000',
    link: '00079ec938619f99f9861c9379e000000000',
    route: '00e01b01b00e0040fc1001003806c06c0380',
    cable: '1081081083fc3fc3fc1f80f006006006603c',
    lens: '1e03306184885086183381f801c00e007002',
    radar: '1f82144228499c196192d8ed8014022041f8',
    bell: '0600f01f83fc3fc3fc3fc7fefff0000f0060',
    door: '7fe402402402402432432402402402402fff',
    board: 'fff999999e67e67999999e67e67999999fff',
    mail: '000fffc03b0d8f1861801801801fff000000',
    cloud: '0000f03f87fcffffff7fe000492492124124',
    caption: 'fff801801801801801bdd801b7d801fff000',
    broom: '00300600c0180301603e07f0fe0fc0f00400',
    pen: '00600f01f03606c0d81b03606c0780e00800',
    book: '000f9f8f1b6d861b6d861b6d861f9f0f0000',
    antenna: '402909a65af5a659694620600f00901083fc',
    sum: 'fff801bfd801bf1801bfd801bc1803ffe000',
    screens: 'f9f891a9d891f9f000000f9fa91e97891f9f',
    box: '0600600603fc1f80f0060801801801ffffff',
    chain: '07c0c60823c26a24a647c4204206603c0000',
    window: 'fffa81fff86186187f87f861861861861fff',
    drop: '0600600f00f01f83fc7fe6fe6fe73e3fc1f8',
    check: '00000300600c018c306603c0180000000000'
  };

  function drawIcon(svg, name) {
    const bits = ICONS[name];
    let d = '';
    for (let y = 0; y < 12; y += 1) {
      const row = parseInt(bits.substr(y * 3, 3), 16);
      for (let x = 0; x < 12; x += 1) if (row & (2048 >> x)) d += `M${x} ${y}h1v1h-1z`;
    }
    svg.setAttribute('viewBox', '0 0 12 12');
    svg.innerHTML = `<path d="${d}"/>`;
  }
  $$('[data-icon]').forEach((svg) => drawIcon(svg, svg.dataset.icon));

  /* ---------- words: English is in the HTML, the rest in js/words ---------- */

  const texts = $$('[data-i18n]').map((node) => [node, node.dataset.i18n, node.textContent]);
  const labels = $$('[data-i18n-label]').map((node) => [node, node.dataset.i18nLabel, node.getAttribute('aria-label')]);

  function word(key, english) {
    const words = PREFS.words[PREFS.lang] || {};
    if (PREFS.mode === 'easy') {
      const simple = words[`${key}.s`] || PREFS.words.en[`${key}.s`];
      if (simple) return simple;
    }
    return words[key] || english || PREFS.words.en[key];
  }
  const fill = (key, values) => word(key).replace(/{(\w+)}/g, (_, name) => values[name]);

  function applyWords() {
    root.lang = PREFS.lang;
    for (const [node, key, english] of texts) node.textContent = word(key, english);
    for (const [node, key, english] of labels) node.setAttribute('aria-label', word(key, english));
    PX.contact.word = word('contact.word');
    const night = stage('contact');
    if (night) {
      PX.contact.layout(night);
      night.redrawIfStill();
      say(-1);
    }
    trackScroll();
  }

  /* ---------- settings ---------- */

  function wireSettings() {
    const pick = (name, value) => $$(`input[name="${name}"]`).forEach((input) => (input.checked = input.value === value));

    const theme = (name) => {
      PREFS.theme = name;
      PREFS.set('pref-theme', name);
      PX.setTheme(name);
      pick('theme', name);
      paintWalker();
    };
    pick('theme', PREFS.theme);
    $$('input[name="theme"]').forEach((input) => input.addEventListener('change', () => theme(input.value)));
    $('#next-theme').addEventListener('click', () => theme(PREFS.themes[(PREFS.themes.indexOf(PREFS.theme) + 1) % PREFS.themes.length]));

    const mode = (value) => {
      PREFS.mode = value;
      PREFS.set('pref-mode', value);
      pick('mode', value);
      pick('mode-intro', value);
    };
    mode(PREFS.mode);
    $$('.mode input').forEach((input) =>
      input.addEventListener('change', () => {
        mode(input.value);
        applyWords();
      })
    );

    const lang = $('#lang');
    lang.value = PREFS.lang;
    lang.addEventListener('change', () =>
      PREFS.load(lang.value, () => {
        PREFS.lang = lang.value;
        PREFS.set('pref-lang', PREFS.lang);
        applyWords();
      })
    );

    $('#motion').addEventListener('change', (event) => {
      PX.setPaused(!event.target.checked);
      root.classList.toggle('still', PX.paused);
    });
  }

  /* ---------- scenes ---------- */

  const byName = {};
  const stage = (name) => byName[name];

  function buildScenes() {
    for (const canvas of $$('canvas[data-scene]')) {
      const name = canvas.dataset.scene;
      byName[name] = new PX.Stage(canvas, name.split('.').reduce((node, key) => node[key], PX));
    }
  }

  function press(buttons, index) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  function wireSteps() {
    for (const list of $$('.flow, .tools')) {
      const target = stage($('canvas[data-scene]', list.closest('[data-ground]')).dataset.scene);
      const buttons = $$('button', list);
      target.onStep = (index) => press(buttons, index);
      press(buttons, target.step);
      buttons.forEach((button, index) => button.addEventListener('click', () => target.choose(index, true)));
    }
    const mat = stage('mat');
    const moves = $$('.moves button');
    mat.onStep = (index) => press(moves, index);
    press(moves, 0);
    moves.forEach((button, index) => button.addEventListener('click', () => mat.play(index)));
  }

  function wireWave() {
    const input = $('#wave');
    const output = $('.wave output');
    const sync = () => {
      const value = Number(input.value);
      PX.work.gloria.wave = value;
      output.textContent = `${value.toFixed(1)} m`;
      input.style.setProperty('--risk', PX.riskColor(value));
      stage('work.gloria').redrawIfStill();
    };
    input.addEventListener('input', () => {
      sync();
      stage('work.gloria').choose(3, true);
    });
    sync();
  }

  /* Lists build up piece by piece the first time they are on screen. */
  function wireLists() {
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          target.classList.add('in');
          seen.unobserve(target);
        }),
      { threshold: 0.15 }
    );
    for (const list of $$('.flow, .jobs, .day ul')) {
      [...list.children].forEach((item, i) => item.style.setProperty('--i', i));
      list.classList.add('build');
      seen.observe(list);
    }
  }

  /* ---------- the character speaks ---------- */

  const bubble = $('.bubble');
  let hush = 0;
  function say(index) {
    clearTimeout(hush);
    bubble.hidden = index < 0;
    if (index < 0) return;
    const hero = stage('hero');
    bubble.textContent = word(`say.${index}`);
    /* Beside the name when there is room, above it on narrow screens. */
    const x = hero.actor.x * hero.scale;
    const room = hero.vw * hero.scale - x > 280;
    const top = hero.panel.h + 16;
    bubble.classList.toggle('flipped', !room);
    bubble.style.left = room ? `${x - 18}px` : 'auto';
    bubble.style.right = room ? 'auto' : '12px';
    bubble.style.bottom = `${(hero.vh - hero.actor.y + (room ? 63 : top)) * hero.scale}px`;
    hush = setTimeout(() => (bubble.hidden = true), 14000);
  }

  /* ---------- navigation ---------- */

  const nav = $('#nav');
  const menu = $('.menu');
  const walker = $('.walker');
  const brush = walker.getContext('2d');
  brush.scale(PX.D, PX.D);
  const links = $$('a', nav);
  const sections = links.map((link) => $(link.hash));
  let current = null;
  let position = 0;
  let resting = 0;

  function paintWalker(pose = PX.poses.stand(0), flip = false) {
    brush.clearRect(0, 0, 44, 59);
    PX.light = { color: PX.tone('#ff5a4a'), side: 1 };
    PX.drawFigure(brush, 21, 58, pose, 'everyday', flip);
  }

  /* Reading moves him along the menu: between two links while you are between two sections. */
  function trackScroll() {
    /* measure first, write afterwards: the other way round the page is laid out twice */
    const line = window.innerHeight * 0.4;
    const end = root.scrollHeight - window.innerHeight;
    const tops = sections.map((section) => section.getBoundingClientRect().top - line);
    $('.bar').style.setProperty('--read', end > 0 ? (window.scrollY / end).toFixed(4) : 0);
    let index = tops.findLastIndex((top) => top <= 0);
    if (window.scrollY >= end - 4) index = links.length - 1;

    const link = links[index] || null;
    if (link !== current) {
      current = link;
      $('.brand i').textContent = link ? `~/${link.hash.slice(1)}` : '~';
      for (const item of links) {
        if (item === link) item.setAttribute('aria-current', 'true');
        else item.removeAttribute('aria-current');
      }
    }
    walker.classList.toggle('on', Boolean(link));
    if (!link) return;
    const here = link.offsetLeft - 8;
    const after = links[index + 1];
    /* He sets off in the last quarter of each section. */
    const done = after ? Math.max(0, 1 - tops[index + 1] / Math.max(1, (tops[index + 1] - tops[index]) * 0.25)) : 0;
    const goal = after ? here + (after.offsetLeft - 8 - here) * done : here;
    const moved = goal - position;
    position = goal;
    walker.style.transform = `translateX(${Math.round(goal)}px)`;
    clearTimeout(resting);
    if (Math.abs(moved) > 0.4 && !quiet()) paintWalker(PX.poses.walk((goal / 30) % 1), moved < 0);
    resting = setTimeout(paintWalker, 160);
  }

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => event.target.closest('a') && setMenu(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });

  /* ---------- screenshots ---------- */

  const dialog = $('#gallery');
  const picture = $('img', dialog);
  let shown = null;
  let slide = 0;

  function showSlide(step) {
    const [name, files] = GALLERIES[shown];
    slide = (slide + step + files.length) % files.length;
    picture.src = `imgs/${files[slide]}.webp`;
    picture.alt = fill('count', { name, n: slide + 1, m: files.length });
    $('#gallery-title').textContent = picture.alt;
    $('.gallery-foot', dialog).hidden = files.length < 2;
  }
  $$('[data-gallery]').forEach((button) =>
    button.addEventListener('click', () => {
      shown = button.dataset.gallery;
      slide = 0;
      showSlide(0);
      dialog.showModal();
    })
  );
  $('[data-prev]', dialog).addEventListener('click', () => showSlide(-1));
  $('[data-next]', dialog).addEventListener('click', () => showSlide(1));
  $('[data-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => event.target === dialog && dialog.close());
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showSlide(-1);
    if (event.key === 'ArrowRight') showSlide(1);
  });

  /* ---------- start ---------- */

  PX.setTheme(PREFS.theme);
  wireSettings();
  applyWords();
  buildScenes();
  stage('hero').say = say;
  wireSteps();
  wireWave();
  wireLists();
  PX.run();
  trackScroll();
  window.addEventListener('scroll', trackScroll, { passive: true });
  window.addEventListener('resize', () => {
    trackScroll();
    say(-1);
  });
  if (document.fonts) document.fonts.ready.then(trackScroll);
})();
