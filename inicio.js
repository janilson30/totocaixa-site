// A totocaixa as a wheel: everyone has an equal part, and the one at the top
// is whose turn it is.
{
  const $ = (id) => document.getElementById(id);
  const TAU = 2 * Math.PI;
  const NAVY = '#12335a', CREAM = '#fbfaf6';
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => (x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
  const out = (x) => 1 - (1 - x) ** 3;
  const money = (n) => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const add = (parent, tag, set = {}) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in set) el.setAttribute(k, set[k]);
    return parent.appendChild(el);
  };

  /** A part that is [size] wide, in radians, pointing up. */
  const part = (size, inner) => {
    const outer = .8, gap = Math.min(.028, inner * size / 5);
    const at = (r, a) => `${r * Math.sin(a)} ${-r * Math.cos(a)}`;
    const u = size / 2 - Math.asin(gap / outer), i = size / 2 - Math.asin(gap / inner);
    return `M${at(outer, -u)}A${outer} ${outer} 0 ${u > Math.PI / 2 ? 1 : 0} 1 ${at(outer, u)}` +
      `L${at(inner, i)}A${inner} ${inner} 0 ${i > Math.PI / 2 ? 1 : 0} 0 ${at(inner, -i)}Z`;
  };
  /** From gold to orange, and from blue to cream. */
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t))})`;
  const slice = (t) => mix([242, 174, 91], [232, 98, 58], t);
  const person = (t) => mix([18, 51, 90], [251, 250, 246], t);

  /** With room in the middle up to [inner]. */
  const wheel = (svg, most, inner = .215) => {
    // Where people stand, and how large they are, with more room there.
    const mid = inner < .3 ? .5 : .56, large = inner < .3 ? 1 : .78;
    const parts = Array.from({ length: most }, () => {
      const g = add(svg, 'g');
      const who = add(g, 'g');
      const p = g.insertBefore(add(g, 'path'), who);
      add(who, 'circle', { cy: -.095, r: .098 });
      add(who, 'path', { d: 'M-.17 .185C-.17 -.035 .17 -.035 .17 .185Z' });
      return { g, p, who };
    });
    const hub = add(svg, 'circle', { r: .135, fill: CREAM });
    /** [n] people, which can be on the way between two numbers. */
    const draw = (n, turn = 0, come = () => 1) => {
      const step = TAU / n;
      parts.forEach(({ g, p, who }, i) => {
        const size = Math.min(1, n - i) * step;
        g.style.display = size < .02 ? 'none' : '';
        if (size < .02) return;
        const angle = i * step - (step - size) / 2 - turn * step;
        const far = Math.abs(((angle + Math.PI) % TAU + TAU) % TAU - Math.PI);
        const lit = clamp(1 - far / step), here = come(i);
        const deg = angle * 360 / TAU;
        g.setAttribute('transform', `rotate(${deg}) translate(0 ${-.1 * lit - .7 * (1 - here)})`);
        g.setAttribute('opacity', here);
        p.setAttribute('d', part(size, inner));
        p.setAttribute('fill', slice(lit));
        const s = large * Math.min(1, 5.6 / n) * Math.min(1, size / step);
        who.setAttribute('transform', `translate(0 ${-mid - .045 * lit - (1 - s) * .1}) rotate(${-deg}) scale(${s})`);
        who.setAttribute('fill', person(lit));
      });
    };
    return { draw, hub };
  };

  /** The logo in the middle of a wheel with room for it. */
  const ROOM = .37;
  const emblem = (svg) => add(svg, 'image', { href: 'logo.webp', x: -.33, y: -.33, width: .66, height: .66 });

  // At the top: five people put in 200 each, one gets it, and it turns.
  {
    const svg = $('roda'), N = 5, EACH = 200;
    const turns = ['Janeiro: é a vez da Maria', 'Fevereiro: é a vez do João',
      'Março: é a vez da Nilda', 'Abril: é a vez do Zeca', 'Maio: é a vez da Celeste'];
    const { draw, hub } = wheel(svg, N, ROOM);
    hub.remove();
    const coins = Array.from({ length: N }, () =>
      add(svg, 'circle', { r: .055, fill: CREAM, stroke: NAVY, 'stroke-width': .018 }));
    // Coins go in behind the shield, which shows how much there is.
    const shield = emblem(svg);
    const total = add(svg, 'g');
    add(total, 'rect', { x: -.17, y: .175, width: .34, height: .13, rx: .065, fill: CREAM, stroke: NAVY, 'stroke-width': .014 });
    const sum = add(total, 'text', { y: .242, fill: NAVY });
    sum.style.fontSize = '.09px';
    const pot = add(svg, 'g');
    add(pot, 'circle', { r: .24, fill: CREAM, stroke: NAVY, 'stroke-width': .02 });
    add(pot, 'text', { fill: NAVY }).textContent = money(N * EACH);

    // In seconds: the wheel comes together, then every turn takes TURN.
    const INTRO = 1.4, TURN = 6;
    const show = (time) => {
      const t = Math.max(0, time - INTRO);
      const turn = Math.floor(t / TURN), s = t % TURN;
      const spin = ease(clamp((s - 4.7) / 1.1));
      draw(N, turn + spin, (i) => out(clamp((time - i * .13) / .8)));
      let inside = 0;
      coins.forEach((c, i) => {
        const go = clamp((s - .3 - i * .36) / .7), a = i * TAU / N;
        if (go === 1) inside++;
        const r = .5 * (1 - ease(go));
        c.setAttribute('cx', r * Math.sin(a));
        c.setAttribute('cy', -r * Math.cos(a));
        c.style.display = go > 0 && go < 1 ? '' : 'none';
      });
      const give = ease(clamp((s - 3) / .8)), gone = clamp((s - 4.3) / .4);
      shield.setAttribute('transform', `scale(${out(clamp(time / .9))})`);
      total.style.display = inside && !give ? '' : 'none';
      sum.textContent = money(inside * EACH);
      pot.style.display = give > 0 && gone < 1 ? '' : 'none';
      pot.setAttribute('transform', `translate(0 ${-.6 * give}) scale(${.45 + .55 * give + .16 * Math.sin(Math.PI * give) - .5 * gone})`);
      pot.setAttribute('opacity', 1 - gone);
      const now = turns[(turn + (spin > .5 ? 1 : 0)) % N];
      if ($('legenda').textContent !== now) $('legenda').textContent = now;
    };

    let playing = !still.matches, seen = true, last = 0, frame = 0;
    let time = playing ? 0 : INTRO + 2.9;
    const tick = (now) => {
      time += Math.min(.05, (now - last) / 1000);
      last = now;
      show(time);
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (playing && seen) frame = requestAnimationFrame(tick);
      $('pausa').textContent = playing ? 'Parar a roda' : 'Girar a roda';
    };
    $('pausa').hidden = false;
    $('pausa').onclick = () => { playing = !playing; run(); };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(svg);
    show(time);
    run();
  }

  // At the bottom it turns along with the scrolling.
  {
    const { draw, hub } = wheel($('fim'), 5, ROOM);
    hub.replaceWith(emblem($('fim')));
    const roll = () => {
      const left = document.documentElement.scrollHeight - innerHeight - scrollY;
      if (left < 1.5 * innerHeight) draw(5, still.matches ? 0 : 2 * Math.max(0, left) / innerHeight);
    };
    draw(5);
    addEventListener('scroll', roll, { passive: true });
    roll();
  }

  // The cloth is woven once.
  {
    const watch = new IntersectionObserver((all) => {
      for (const e of all) if (e.isIntersecting) { e.target.classList.replace('waits', 'woven'); watch.unobserve(e.target); }
    }, { threshold: .4 });
    document.querySelectorAll('.cloth').forEach((c) => { c.classList.add('waits'); watch.observe(c); });
  }

  // The screen beside the step that is being read.
  {
    const screens = document.querySelectorAll('.big img');
    const watch = new IntersectionObserver((all) => {
      for (const e of all) {
        if (e.isIntersecting) screens.forEach((s, i) => s.classList.toggle('on', i === +e.target.dataset.screen));
      }
    }, { rootMargin: '-49% 0px -49% 0px' });
    document.querySelectorAll('[data-screen]').forEach((a) => watch.observe(a));
  }

  // The sums, with as many people in the wheel.
  {
    const { draw } = wheel($('grupo'), 16);
    const people = $('pessoas'), amount = $('valor'), form = $('calculo');
    let shown = +people.value, frame = 0;
    const grow = () => {
      const gap = people.value - shown;
      shown = still.matches || Math.abs(gap) < .01 ? +people.value : shown + gap * .16;
      draw(shown);
      if (shown !== +people.value) frame = requestAnimationFrame(grow);
    };
    const update = () => {
      const n = +people.value, each = +amount.value;
      for (const s of [people, amount]) s.style.setProperty('--p', `${100 * (s.value - s.min) / (s.max - s.min)}%`);
      $('pessoas-valor').textContent = n;
      $('valor-valor').textContent = money(each);
      amount.setAttribute('aria-valuetext', `${each} dólares`);
      $('recebe').textContent = money(n * each);
      const lasts = { semana: `${n} semanas`, quinzena: `${2 * n} semanas`, mes: `${n} meses` };
      $('explica').textContent = `é o que recebe quando chega a sua vez. A volta completa dura ${lasts[form.elements.ritmo.value]}.`;
      cancelAnimationFrame(frame);
      grow();
    };
    form.oninput = update;
    form.onsubmit = (e) => e.preventDefault();
    update();
  }
}
