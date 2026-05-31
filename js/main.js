/* ============================================================
   flores-animadas / js / main.js
   Genera flores SVG realistas, partículas y mariposas
============================================================ */

// ── Paleta de pétalos ────────────────────────────────────────
const PETAL_PALETTES = [
  ['#9b30d9','#c86bff','#7b1fa2','#b050e8'],
  ['#7c3aed','#a78bfa','#5b21b6','#8b5cf6'],
  ['#c026d3','#e879f9','#86198f','#d946ef'],
  ['#6d28d9','#8b5cf6','#4c1d95','#7c3aed'],
  ['#a21caf','#e040fb','#6a0080','#ba68c8'],
];

const SIZES = [
  { scale: 0.65, delayBase: 0.0 },
  { scale: 0.85, delayBase: 0.2 },
  { scale: 1.00, delayBase: 0.4 },
  { scale: 1.15, delayBase: 0.6 },
  { scale: 0.75, delayBase: 0.1 },
  { scale: 0.90, delayBase: 0.3 },
  { scale: 1.10, delayBase: 0.5 },
  { scale: 0.70, delayBase: 0.2 },
  { scale: 1.20, delayBase: 0.7 },
  { scale: 0.80, delayBase: 0.4 },
  { scale: 0.95, delayBase: 0.15 },
  { scale: 1.05, delayBase: 0.35 },
];

// ── Construir una flor SVG ───────────────────────────────────
function buildFlower(index) {
  const { scale, delayBase } = SIZES[index % SIZES.length];
  const palette = PETAL_PALETTES[index % PETAL_PALETTES.length];

  const svgH   = Math.round(220 * scale);
  const svgW   = Math.round(110 * scale);
  const cx     = svgW / 2;                // centro X del SVG
  const floorY = svgH;                    // base del tallo
  const stemTop= Math.round(svgH * 0.25);// donde empieza la cabeza

  /* ── Tallo curvo ─────────────────────────────────── */
  const stemCurve = Math.round((Math.random() - 0.5) * 18);
  const stemPath  = `M ${cx} ${floorY} Q ${cx + stemCurve} ${(floorY + stemTop) / 2} ${cx} ${stemTop}`;

  /* ── Hojas ────────────────────────────────────────── */
  const lh = Math.round(floorY * 0.55);
  const leafLeft  = `M ${cx} ${lh} C ${cx-28*scale} ${lh-18*scale} ${cx-40*scale} ${lh-5*scale} ${cx-5*scale} ${lh+8*scale} Z`;
  const leafRight = `M ${cx} ${lh-20*scale} C ${cx+28*scale} ${lh-38*scale} ${cx+40*scale} ${lh-25*scale} ${cx+5*scale} ${lh-12*scale} Z`;

  /* ── Pétalos (5 × 2 capas) ──────────────────────── */
  const headCY  = stemTop + Math.round(22 * scale);
  const R_outer = Math.round(28 * scale);
  const R_inner = Math.round(14 * scale);
  const petalRX = Math.round(11 * scale);
  const petalRY = Math.round(22 * scale);

  let petals = '';
  for (let layer = 1; layer >= 0; layer--) {
    const R       = layer === 0 ? R_outer : R_inner;
    const rotOff  = layer === 0 ? 0 : 36;
    const fill    = layer === 0 ? palette[0] : palette[1];
    const fillDk  = layer === 0 ? palette[2] : palette[3];
    const delay   = delayBase + layer * 0.15;

    for (let p = 0; p < 5; p++) {
      const angle = (p * 72 + rotOff) * (Math.PI / 180);
      const px = cx + Math.cos(angle) * R;
      const py = headCY + Math.sin(angle) * R * 0.7;

      const gradId = `pg_${index}_${layer}_${p}`;
      petals += `
        <defs>
          <radialGradient id="${gradId}" cx="50%" cy="80%" r="60%">
            <stop offset="0%"   stop-color="${fill}" />
            <stop offset="60%"  stop-color="${fill}" />
            <stop offset="100%" stop-color="${fillDk}" stop-opacity="0.85"/>
          </radialGradient>
        </defs>
        <ellipse
          class="petal"
          cx="${px.toFixed(1)}" cy="${py.toFixed(1)}"
          rx="${petalRX}" ry="${petalRY}"
          fill="url(#${gradId})"
          transform="rotate(${(p*72+rotOff+90).toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})"
          style="animation-delay:${delay.toFixed(2)}s"
        />`;
    }
  }

  /* ── Pistilo (centro) ───────────────────────────── */
  const pistilR  = Math.round(8 * scale);
  const pistilId = `pistGrad_${index}`;
  const pistil   = `
    <defs>
      <radialGradient id="${pistilId}" cx="40%" cy="35%" r="60%">
        <stop offset="0%"   stop-color="#fff9c4" />
        <stop offset="50%"  stop-color="#ffd54f" />
        <stop offset="100%" stop-color="#f57f17" />
      </radialGradient>
    </defs>
    <circle class="pistil" cx="${cx}" cy="${headCY}"
      r="${pistilR}" fill="url(#${pistilId})" />`;

  /* ── Wrapper y SVG final ─────────────────────────── */
  const wrap = document.createElement('div');
  wrap.className = 'flower-wrap';

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'flower-svg');
  svg.setAttribute('width',  svgW);
  svg.setAttribute('height', svgH);
  svg.setAttribute('viewBox',`0 0 ${svgW} ${svgH}`);
  svg.setAttribute('xmlns',  'http://www.w3.org/2000/svg');

  svg.innerHTML = `
    <!-- Tallo -->
    <path class="stem" d="${stemPath}" stroke-width="${Math.round(2.5*scale)}" />

    <!-- Hojas -->
    <path class="leaf"   d="${leafLeft}"  style="transform-origin:${cx}px ${lh}px" />
    <path class="leaf leaf-2" d="${leafRight}" style="transform-origin:${cx}px ${(lh-20*scale).toFixed(0)}px" />

    <!-- Pétalos -->
    ${petals}

    <!-- Pistilo -->
    ${pistil}
  `;

  wrap.appendChild(svg);
  return wrap;
}

// ── Inyectar flores en el jardín ─────────────────────────────
function buildGarden() {
  const garden = document.getElementById('garden');
  for (let i = 0; i < 12; i++) {
    garden.appendChild(buildFlower(i));
  }
}

// ── Partículas flotantes ──────────────────────────────────────
function buildParticles() {
  const container = document.getElementById('particles');
  const COLORS = ['#cc44ff','#aa22ee','#ee88ff','#9900cc','#ff66ff'];

  for (let i = 0; i < 55; i++) {
    const p    = document.createElement('div');
    p.className = 'particle';

    const size = 2 + Math.random() * 5;
    const x    = Math.random() * 100;
    const dur  = 7 + Math.random() * 10;
    const del  = Math.random() * 12;

    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${x}%;
      background:${COLORS[Math.floor(Math.random()*COLORS.length)]};
      --dur:${dur.toFixed(1)}s;
      --delay:-${del.toFixed(1)}s;
      filter: blur(${Math.random()>0.6? '1px':'0px'});
      box-shadow: 0 0 ${Math.round(size*2)}px currentColor;
    `;
    container.appendChild(p);
  }
}

// ── Mariposas SVG ─────────────────────────────────────────────
function buildButterflies() {
  const scene   = document.querySelector('.scene');
  const BCOLORS = ['#cc44ff','#9900cc','#ee88ff','#7700aa','#dd66ff'];

  for (let i = 0; i < 5; i++) {
    const b   = document.createElement('div');
    b.className = 'butterfly';
    const color = BCOLORS[i % BCOLORS.length];
    const topPct = 15 + Math.random() * 45;

    b.innerHTML = `
      <svg viewBox="0 0 40 28" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="10" cy="12" rx="10" ry="8"  fill="${color}" opacity=".85"
          transform="rotate(-25 10 12)"/>
        <ellipse cx="30" cy="12" rx="10" ry="8"  fill="${color}" opacity=".85"
          transform="rotate(25 30 12)"/>
        <ellipse cx="10" cy="18" rx="7"  ry="5"  fill="${color}" opacity=".6"
          transform="rotate(20 10 18)"/>
        <ellipse cx="30" cy="18" rx="7"  ry="5"  fill="${color}" opacity=".6"
          transform="rotate(-20 30 18)"/>
        <rect x="19" y="6" width="2" height="16" rx="1" fill="#3d003a"/>
        <line x1="19" y1="6" x2="14" y2="1" stroke="#3d003a" stroke-width="1.2"/>
        <line x1="21" y1="6" x2="26" y2="1" stroke="#3d003a" stroke-width="1.2"/>
      </svg>`;

    const dur   = 10 + Math.random() * 8;
    const delay = -(Math.random() * dur);
    b.style.cssText = `top:${topPct}%;--fly-dur:${dur.toFixed(1)}s;--fly-delay:${delay.toFixed(1)}s;
      filter: drop-shadow(0 0 6px ${color});`;

    scene.appendChild(b);
  }
}

// ── Inicia todo al cargar ─────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  buildParticles();
  buildGarden();
  buildButterflies();
});
