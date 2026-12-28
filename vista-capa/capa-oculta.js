/* Capa oculta bajo la luz (maqueta para el inicio de rociodopazo.com).
   - La página se ve entera desde el primer segundo.
   - Al entrar, una luz dorada cruza la primera pantalla una vez y muestra
     que hay algo debajo. Después sigue al cursor, con un retardo suave.
   - En el celular, la luz sigue el dedo; si nadie toca, recorre la pantalla
     sola, despacio.
   - Con "reducir movimiento": sin recorrido automático, la luz sigue al
     cursor o al dedo directamente.
   Solo mueve una luz y una máscara: liviano, 60 cuadros por segundo. */
(function () {
  var hero = document.getElementById('universo');
  if (!hero) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  /* 1 · La capa escondida (SVG, se dibuja una vez) */
  var layer = document.createElement('div'); layer.className = 'rdco-layer'; layer.setAttribute('aria-hidden', 'true');
  var W = 1600, H = 1000;
  var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice">';
  // Trama: red triangular fina en todo el fondo
  svg += '<g class="rdco-grid">';
  var step = 120, h = step * Math.sqrt(3) / 2;
  for (var row = -1; row * h < H + h; row++) {
    var y = row * h;
    svg += '<line x1="0" y1="' + y.toFixed(1) + '" x2="' + W + '" y2="' + y.toFixed(1) + '"/>';
  }
  for (var k = -12; k < 26; k++) {
    var x0 = k * step;
    svg += '<line x1="' + x0 + '" y1="0" x2="' + (x0 + H / Math.tan(Math.PI / 3)).toFixed(1) + '" y2="' + H + '"/>';
    svg += '<line x1="' + x0 + '" y1="0" x2="' + (x0 - H / Math.tan(Math.PI / 3)).toFixed(1) + '" y2="' + H + '"/>';
  }
  // círculos concéntricos tenues
  [190, 300, 430, 560].forEach(function (r) { svg += '<circle cx="800" cy="520" r="' + r + '"/>'; });
  svg += '</g>';
  // Puntos de constelación (fijos, sin azar para que siempre sea igual)
  svg += '<g class="rdco-dots">';
  for (var d = 0; d < 70; d++) {
    var px = (d * 233.7) % W, py = (d * 151.3 + (d % 7) * 41) % H, pr = d % 5 === 0 ? 1.8 : 1;
    svg += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + pr + '"/>';
  }
  svg += '</g>';
  // Figura principal: la arquitectura viva
  var A = [800, 205], B = [455, 805], C = [1145, 805], O = [800, 605];
  var mid = function (p, q) { return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
  var ab = mid(A, B), bc = mid(B, C), ca = mid(C, A);
  svg += '<g class="rdco-main">';
  svg += '<circle class="orbit" cx="' + O[0] + '" cy="' + O[1] + '" r="400"/>';
  svg += '<circle class="orbit" cx="' + O[0] + '" cy="' + O[1] + '" r="200"/>';
  svg += '<path class="edge" d="M' + A + 'L' + B + 'L' + C + 'Z"/>';
  svg += '<path class="inner" d="M' + ab + 'L' + bc + 'L' + ca + 'Z"/>';
  [A, B, C].forEach(function (p) { svg += '<line class="thread" x1="' + p[0] + '" y1="' + p[1] + '" x2="' + O[0] + '" y2="' + O[1] + '"/>'; });
  [A, B, C].forEach(function (p) {
    svg += '<circle class="orbit" cx="' + p[0] + '" cy="' + p[1] + '" r="46"/>';
    svg += '<circle class="node" cx="' + p[0] + '" cy="' + p[1] + '" r="11"/><circle class="core" cx="' + p[0] + '" cy="' + p[1] + '" r="3.5"/>';
  });
  svg += '<circle class="node" cx="' + O[0] + '" cy="' + O[1] + '" r="7"/><circle class="core" cx="' + O[0] + '" cy="' + O[1] + '" r="2.5"/>';
  var label = function (txt, x, y, cls, anchor) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '">' + txt + '</text>'; };
  svg += label('DISCERNIR', A[0], A[1] - 72, 'vname');
  svg += label('Delimitar · Triangular · Evigilar', A[0], A[1] - 42, 'triad');
  svg += label('EXPLORAR', B[0], B[1] + 82, 'vname');
  svg += label('Percibir · Relacionar · Posibilitar', B[0], B[1] + 112, 'triad');
  svg += label('RECONFIGURAR', C[0], C[1] + 82, 'vname');
  svg += label('Transmutar · Observar · Intervenir', C[0], C[1] + 112, 'triad');
  svg += label('hacer visible la configuración invisible', O[0], O[1] + 52, 'motto');
  svg += '</g></svg>';
  layer.innerHTML = svg;

  /* 2 · La luz */
  var halo = document.createElement('div'); halo.className = 'rdco-halo'; halo.setAttribute('aria-hidden', 'true');
  var glow = document.createElement('div'); glow.className = 'rdco-glow'; halo.appendChild(glow);
  var photo = hero.querySelector('.hero-photo');
  hero.insertBefore(halo, photo ? photo.nextSibling : hero.firstChild);
  hero.insertBefore(layer, halo.nextSibling);

  /* 3 · Movimiento: posición objetivo + seguimiento suave */
  var cur = { x: -999, y: -999 }, tgt = { x: -999, y: -999 }, mode = 'idle', t0 = 0, lastInput = 0, raf = 0;
  var R = function () { return Math.max(210, Math.min(340, hero.clientWidth * 0.22)); };
  var setVars = function () {
    layer.style.setProperty('--x', cur.x.toFixed(1) + 'px');
    layer.style.setProperty('--y', cur.y.toFixed(1) + 'px');
    layer.style.setProperty('--r', R().toFixed(0) + 'px');
    glow.style.transform = 'translate3d(' + cur.x.toFixed(1) + 'px,' + cur.y.toFixed(1) + 'px,0)';
  };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var sweep = function (now) {
    // una pasada de izquierda a derecha, en arco, sobre la primera pantalla
    var w = hero.clientWidth, hh = Math.min(hero.clientHeight, innerHeight);
    var t = Math.min(1, (now - t0) / 3200), e = ease(t);
    tgt.x = w * (0.06 + 0.86 * e);
    tgt.y = hh * (0.62 - 0.30 * Math.sin(e * Math.PI));
    if (t >= 1) { mode = fine ? 'rest' : 'wander'; t0 = now; if (fine) { tgt.x = w * 0.42; tgt.y = hh * 0.52; } }
  };
  var wander = function (now) {
    var w = hero.clientWidth, hh = Math.min(hero.clientHeight, innerHeight), s = (now - t0) / 1000;
    tgt.x = w * (0.5 + 0.36 * Math.sin(s * 0.21));
    tgt.y = hh * (0.5 + 0.28 * Math.sin(s * 0.33 + 1.1));
  };
  var frame = function (now) {
    raf = requestAnimationFrame(frame);
    if (mode === 'sweep') sweep(now);
    else if (mode === 'wander') wander(now);
    else if (mode === 'touch' && now - lastInput > 3500 && !calm) { mode = 'wander'; t0 = now; }
    var k = mode === 'sweep' ? 0.16 : (calm ? 0.35 : 0.09);
    if (cur.x < -900) { cur.x = tgt.x; cur.y = tgt.y; }
    cur.x += (tgt.x - cur.x) * k; cur.y += (tgt.y - cur.y) * k;
    setVars();
  };
  var start = function () {
    hero.classList.add('rdco-on');
    if (calm) {
      var w = hero.clientWidth, hh = Math.min(hero.clientHeight, innerHeight);
      tgt.x = cur.x = w * 0.5; tgt.y = cur.y = hh * 0.5; mode = 'rest';
    } else { mode = 'sweep'; t0 = performance.now(); cur.x = -999; }
    if (!raf) raf = requestAnimationFrame(frame);
  };
  var local = function (e) { var b = hero.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  hero.addEventListener('pointermove', function (e) {
    if (mode === 'sweep') return; // dejar terminar la pasada inicial
    var p = local(e); tgt.x = p.x; tgt.y = p.y; lastInput = performance.now();
    mode = e.pointerType === 'mouse' ? 'mouse' : 'touch';
  }, { passive: true });
  hero.addEventListener('pointerdown', function (e) {
    var p = local(e); tgt.x = p.x; tgt.y = p.y; lastInput = performance.now();
    if (e.pointerType !== 'mouse') mode = 'touch';
  }, { passive: true });
  // Pausa cuando la primera pantalla no se ve (no gasta batería)
  new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) { if (!raf && hero.classList.contains('rdco-on')) raf = requestAnimationFrame(frame); }
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(hero);
  setTimeout(start, 700);

  /* Botón solo de la maqueta */
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'rdco-replay'; btn.textContent = '↻ Ver de nuevo la luz';
  btn.onclick = function () { scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(start, 450); };
  document.body.appendChild(btn);
})();
