const RAIZ_DE_3 = Math.sqrt(3);

//clave para cada celda 
const claveDe = (q, r) => `${q},${r}`; 

const vecinosAxiales = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1]
];

//convierte coordenadas q,r a x,y
function axialAPixel(q, r, size) {
  return {
    x: size * (RAIZ_DE_3 * q + (RAIZ_DE_3 / 2) * r),
    y: size * (3 / 2 * r)
  };
}

function rutaPoligonoHex(cx, cy, size) {
  const puntos = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + i * Math.PI / 3;
    const x = cx + size * Math.cos(a);
    const y = cy + size * Math.sin(a);
    puntos.push(`${x},${y}`);
  }
  return puntos.join(' ');
}

//mapitas
const NIVELES = [
  (() => {
    const id = 'Colmena';
    const TAM = 26; 
    const celdas = [];
    const radio = 3;

    for (let q = -radio; q <= radio; q++) {
      const r1 = Math.max(-radio, -q - radio);
      const r2 = Math.min(radio, -q + radio);
      for (let r = r1; r <= r2; r++) {
        celdas.push({ q, r });
      }
    }

    let bombas = celdas
    .filter(c => Math.max(Math.abs(c.q), Math.abs(c.r), Math.abs(-c.q - c.r)) === 2)
    .filter((_, i) => i % 2 === 0);

    const extra = celdas.filter(c => !bombas.some(b => b.q === c.q && b.r === c.r))
    .sort(() => Math.random() - 0.5)
    .slice(0, 4);
    bombas = bombas.concat(extra);

    return { id, size: TAM, cells: celdas, bombs: bombas };
  })(),

  (() => {
    const id = 'Media luna';
    const TAM = 26;
    const celdas = [];

    for (let q = -4; q <= 4; q++) {
      for (let r = -2; r <= 4; r++) {
        const dentroDisco = q * q + (r + 1) * (r + 1) <= 18;
        const mordida = (q <= -1 && r >= 2);
        if (dentroDisco && !mordida) celdas.push({ q, r });
      }
    }

    let bombas = celdas
    .filter(c => (c.q + c.r) % 3 === 0)
    .slice(0, Math.floor(celdas.length * 0.22));

    const extra = celdas.filter(c => !bombas.some(b => b.q === c.q && b.r === c.r))
    .sort(() => Math.random() - 0.5)
    .slice(0, 4);
    bombas = bombas.concat(extra);

    return { id, size: TAM, cells: celdas, bombs: bombas };
  })(),

  (() => {
    const id = 'Espina';
    const TAM = 26;
    const celdas = [];

    for (let r = -4; r <= 4; r++) {
      celdas.push({ q: 0, r });
      if (Math.abs(r) % 2 === 0) {
        celdas.push({ q: 1, r });
        celdas.push({ q: -1, r });
      }
      if (Math.abs(r) % 3 === 0) {
        celdas.push({ q: 2, r });
        celdas.push({ q: -2, r });
      }
    }

    const bombas = celdas
      .filter(c =>
        (Math.abs(c.q) === 1 && Math.abs(c.r) % 2 === 0) ||
        (c.q === 0 && Math.abs(c.r) % 3 === 0)
      );

    return { id, size: TAM, cells: celdas, bombs: bombas };
  })(),

  (() => {
    const id = 'Flecha';
    const TAM = 26;
    const celdas = [];
    const puntaQ = 5;

    for (let r = -3; r <= 3; r++) {
      for (let q = -2; q <= (r === 0 ? puntaQ : 3); q++) {
        if (Math.abs(r) <= 3) celdas.push({ q, r });
      }
    }

    let bombas = celdas
    .filter(c => c.r === -3 || c.r === 3 || c.q === -2 || (c.r === 0 && c.q >= 3))
    .filter((_, i) => i % 2 === 0);

    const extra = celdas.filter(c => !bombas.some(b => b.q === c.q && b.r === c.r))
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);
    bombas = bombas.concat(extra);

    return { id, size: TAM, cells: celdas, bombs: bombas };
  })(),

  (() => {
    const id = 'Remolino';
    const TAM = 26;
    const celdas = [];
    const radio = 4;

    for (let q = -radio; q <= radio; q++) {
      const r1 = Math.max(-radio, -q - radio);
      const r2 = Math.min(radio, -q + radio);
      for (let r = r1; r <= r2; r++) celdas.push({ q, r });
    }

    const mascara = celdas
      .filter(c => !(
        (Math.max(Math.abs(c.q), Math.abs(c.r), Math.abs(-c.q - c.r)) === 3 && (c.q + c.r) % 2 === 0) ||
        (Math.max(Math.abs(c.q), Math.abs(c.r), Math.abs(-c.q - c.r)) === 1 && c.q === 1)
      ));

    const bombas = mascara
      .filter((c, i) =>
        i % 3 === 0 &&
        Math.max(Math.abs(c.q), Math.abs(c.r), Math.abs(-c.q - c.r)) >= 2
      )
      .slice(0, Math.floor(mascara.length * 0.25));

    return { id, size: TAM, cells: mascara, bombs: bombas };
  })()
];

let estado = {
  indiceNivel: 0,
  modo: 'mostrar',
  celdas: [],
  porClave: new Map(), 
  totalBombas: 0,
  contadorReveladas: 0,
  contadorBanderas: 0,
  juegoTerminado: false, 
  gano: false,        
  tamano: 26,           
  margen: 30           
};

const svg = document.getElementById('svg');
const nivelSel = document.getElementById('levelSel'); 
const modoSel  = document.getElementById('modeSel'); 
const btnReiniciar = document.getElementById('btnReset'); 
const totalBombasEl = document.getElementById('bombTotal'); 
const contadorBanderasEl = document.getElementById('flagCount'); 
const contadorReveladasEl = document.getElementById('revCount'); 
const banner = document.getElementById('banner'); 

//selector de niveles
NIVELES.forEach((Nivel, i) => {
  const opt = document.createElement('option');
  opt.value = i;
  opt.textContent = Nivel.id;
  nivelSel.appendChild(opt);
});

//bombas vecinas
function calcularNumeros() { 
  for (const c of estado.celdas) {
    if (c.bomb) {
      c.num = -1;
      continue;
    }
    let n = 0;
    for (const [dq, dr] of vecinosAxiales) { 
      const vecino = estado.porClave.get(claveDe(c.q + dq, c.r + dr));
      if (vecino && vecino.bomb) n++;
    }
    c.num = n;
  }
}

function establecerBanner(msg, kind = '') {
  banner.textContent = msg;
  banner.className = 'banner ' + kind;
}

function actualizarEstadisticas() { 
  totalBombasEl.textContent = (estado.modo === 'mostrar')
    ? String(estado.totalBombas)
    : '¿?';
  contadorBanderasEl.textContent = String(estado.contadorBanderas);
  contadorReveladasEl.textContent  = String(estado.contadorReveladas);
}

//dibujo del tablero
function dibujarTablero() { 
  svg.innerHTML = 
    `<defs>
       <linearGradient id="gradHex" x1="0" x2="0" y1="0" y2="1">
         <stop offset="0%" stop-color="#1a2148" />
         <stop offset="100%" stop-color="#12183a" />
       </linearGradient>
     </defs>`;

  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');

  for (const c of estado.celdas) {
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    poly.setAttribute('points', rutaPoligonoHex(c.x, c.y, estado.tamano - 1)); 
    poly.setAttribute('class', 'hex' + (c.revealed ? ' rev' : '') + (c.bomb ? ' bomb' : ''));
    poly.dataset.key = c.key;

    if (c.flagged && !c.revealed) {
      const f = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      f.setAttribute('x', c.x);
      f.setAttribute('y', c.y + 3);
      f.setAttribute('text-anchor', 'middle');
      f.setAttribute('class', 'flag');
      f.textContent = '🚩';
      g.appendChild(poly);
      g.appendChild(f);
    } else if (c.revealed) {
      if (c.bomb) {
        const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t.setAttribute('x', c.x);
        t.setAttribute('y', c.y + 4);
        t.setAttribute('text-anchor', 'middle');
        t.setAttribute('class', 'number n5');
        t.textContent = '💣';
        g.appendChild(poly);
        g.appendChild(t);
      } else if (c.num > 0) {
        const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t.setAttribute('x', c.x);
        t.setAttribute('y', c.y + 4);
        t.setAttribute('text-anchor', 'middle');
        t.setAttribute('class', 'number n' + Math.min(c.num, 8));
        t.textContent = String(c.num);
        g.appendChild(poly);
        g.appendChild(t);
      } else {
        g.appendChild(poly);
      }
    } else {
      g.appendChild(poly);
    }
  }

  svg.appendChild(g);
}

function revelacionPorInundacion(inicio) {
  const cola = [inicio.key]; 
  const vistos = new Set([inicio.key]); 

  while (cola.length) {
    const k = cola.shift();
    const c = estado.porClave.get(k);
    if (c.revealed || c.flagged) continue;

    c.revealed = true;
    estado.contadorReveladas++;

    if (c.num === 0) {
      for (const [dq, dr] of vecinosAxiales) {
        const vecino = estado.porClave.get(claveDe(c.q + dq, c.r + dr)); 
        if (vecino && !vistos.has(vecino.key) && !vecino.bomb) {
          vistos.add(vecino.key);
          cola.push(vecino.key);
        }
      }
    }
  }
}

//acciones de juego
function revelar(c) {
  if (estado.juegoTerminado || c.revealed || c.flagged) return; 

  if (c.bomb) {
    c.revealed = true;
    for (const x of estado.celdas) if (x.bomb) x.revealed = true; 
    estado.juegoTerminado = true; 
    estado.gano = false;
    establecerBanner('💥 ¡Bomba! Perdiste. Reinicia.', 'lose');
    dibujarTablero(); 
    actualizarEstadisticas();
    return;
  }

  if (c.num === 0) {
    revelacionPorInundacion(c); 
  } else {
    c.revealed = true;
    estado.contadorReveladas++; 
  }

  verificarVictoria(); 
  dibujarTablero(); 
  actualizarEstadisticas(); 
}

function alternarBandera(c) { 
  if (estado.juegoTerminado || c.revealed) return; 
  c.flagged = !c.flagged;
  estado.contadorBanderas += c.flagged ? 1 : -1;
  dibujarTablero(); 
  actualizarEstadisticas(); 
}

function verificarVictoria() { 
  const totalSeguras = estado.celdas.length - estado.totalBombas; 
  if (estado.contadorReveladas >= totalSeguras) {
    estado.juegoTerminado = true;
    estado.gano = true; 
    establecerBanner('🏆 ¡Victoria!', 'win'); 
  } else {
    establecerBanner('Clic izquierdo: revelar • Clic derecho: bandera • ');
  }
}

svg.addEventListener('contextmenu', e => e.preventDefault());

svg.addEventListener('mousedown', e => {
  const t = e.target;
  if (!(t instanceof SVGPolygonElement)) return;
  const c = estado.porClave.get(t.dataset.key);
  if (!c) return;
  if (e.button === 0) revelar(c); 
  if (e.button === 2) alternarBandera(c); 
});

//cargar un nivel
function cargarNivel(i) { 
  const Nivel = NIVELES[i]; 
  estado.indiceNivel = i;
  document.body.setAttribute('data-level', i);
  estado.modo = modoSel.value;
  estado.tamano = Nivel.size; 
  estado.juegoTerminado = false; 
  estado.gano = false; 
  estado.contadorReveladas = 0; 
  estado.contadorBanderas = 0;
  estado.porClave.clear();

  const celdas = []; 
  for (const c of Nivel.cells) {
    const { x, y } = axialAPixel(c.q, c.r, estado.tamano); 
    const clave = claveDe(c.q, c.r);
    const bomb = Nivel.bombs.some(b => b.q === c.q && b.r === c.r);
    celdas.push({
      key: clave, q: c.q, r: c.r, x, y, bomb,
      revealed: false,
      flagged: false,
      num: 0
    });
  }

  estado.celdas = celdas; 
  for (const c of celdas) estado.porClave.set(c.key, c);
  estado.totalBombas = Nivel.bombs.length;

  calcularNumeros();

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const c of celdas) {
    minX = Math.min(minX, c.x);
    maxX = Math.max(maxX, c.x);
    minY = Math.min(minY, c.y);
    maxY = Math.max(maxY, c.y);
  }

  const m = estado.margen;
  const w = (maxX - minX) + m * 2;
  const h = (maxY - minY) + m * 2;
  const vx = minX - m;
  const vy = minY - m;

  svg.setAttribute('viewBox', `${vx} ${vy} ${w} ${h}`);

  dibujarTablero();
  actualizarEstadisticas(); 
  establecerBanner('Clic izquierdo: revelar • Clic derecho: bandera • '); 
}

//selectores y botón
nivelSel.addEventListener('change', () => {
  cargarNivel(Number(nivelSel.value));
});

modoSel.addEventListener('change', () => {
  estado.modo = modoSel.value;
  actualizarEstadisticas(); 
});

btnReiniciar.addEventListener('click', () => {
  cargarNivel(estado.indiceNivel);
});

//inicio de la app
(function inicio() {
  nivelSel.value = '0';
  cargarNivel(0); 
})();