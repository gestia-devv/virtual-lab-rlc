/* =========================================================
   circuit.js : skema rangkaian + animasi arus bolak-balik (AC)
   Titik muatan BERGETAR maju-mundur (tidak berputar searah):
   - kecepatan titik mengikuti arus sesaat (maju saat arus positif, mundur saat negatif)
   - besar ayunan menunjukkan besar arus (relatif)
   - tiap bagian kawat punya fase arusnya sendiri (cabang paralel: R sefase V, L tertinggal, C mendahului)
   - gerak diperlambat agar terlihat (frekuensi sebenarnya jauh lebih cepat)
   Dimuat SEBELUM lab.js.
   ========================================================= */
const Circuit = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  const COLOR = { I: '#ef4444', R: '#10b981', L: '#f59e0b', C: '#8b5cf6' };
  const SLOW_HZ = 0.5;    // satu ayunan penuh per 2 detik (diperlambat)
  const D_MAX = 16;       // ayunan maksimum (piksel pada viewBox)
  const I_REF = 0.1;      // arus acuan untuk skala ayunan (A)
  const SPACING = 14;     // jarak antar titik muatan

  let svg = null, sections = [], noteEl = null, raf = null;
  let reduce = false;
  const t0 = (typeof performance !== 'undefined' ? performance.now() : 0);

  // ---------- gambar komponen ----------
  function comp(x, y, type, lab) {
    const label = (t) => '<text x="' + (x + lab.dx) + '" y="' + (y + lab.dy) + '" font-size="12" font-weight="bold" fill="currentColor" text-anchor="middle">' + t + '</text>';
    if (type === 'R') {
      return '<path d="M ' + (x - 20) + ' ' + y + ' L ' + (x - 15) + ' ' + y + ' L ' + (x - 10) + ' ' + (y - 10) + ' L ' + (x - 2) + ' ' + (y + 10) +
        ' L ' + (x + 6) + ' ' + (y - 10) + ' L ' + (x + 14) + ' ' + (y + 10) + ' L ' + (x + 18) + ' ' + y + ' L ' + (x + 20) + ' ' + y +
        '" fill="none" stroke="currentColor" stroke-width="2.5"/>' + label('R');
    }
    if (type === 'L') {
      return '<path d="M ' + (x - 15) + ' ' + y + ' Q ' + (x - 10) + ' ' + (y - 15) + ' ' + (x - 5) + ' ' + y + ' Q ' + x + ' ' + (y - 15) + ' ' + (x + 5) + ' ' + y +
        ' Q ' + (x + 10) + ' ' + (y - 15) + ' ' + (x + 15) + ' ' + y + '" fill="none" stroke="currentColor" stroke-width="2.5"/>' + label('L');
    }
    if (type === 'C') {
      return '<line x1="' + (x - 10) + '" y1="' + (y - 15) + '" x2="' + (x - 10) + '" y2="' + (y + 15) + '" stroke="currentColor" stroke-width="2.5"/>' +
        '<line x1="' + (x + 10) + '" y1="' + (y - 15) + '" x2="' + (x + 10) + '" y2="' + (y + 15) + '" stroke="currentColor" stroke-width="2.5"/>' + label('C');
    }
    // sumber AC
    return '<circle cx="' + x + '" cy="' + y + '" r="15" fill="none" stroke="currentColor" stroke-width="2.5"/>' +
      '<path d="M ' + (x - 8) + ' ' + y + ' Q ' + (x - 4) + ' ' + (y - 8) + ' ' + x + ' ' + y + ' Q ' + (x + 4) + ' ' + (y + 8) + ' ' + (x + 8) + ' ' + y +
      '" fill="none" stroke="currentColor" stroke-width="2"/>';
  }
  const wire = (d) => '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>';

  // ---------- definisi rangkaian ----------
  function layout(parallel) {
    if (!parallel) {
      const below = { dx: 0, dy: 25 };
      return {
        viewBox: '0 0 300 125', noteY: 120,
        markup:
          wire('M 45 60 L 80 60 M 120 60 L 150 60 M 180 60 L 220 60 M 240 60 L 270 60 L 270 100 L 30 100 L 30 75') +
          comp(30, 60, 'AC', below) + comp(100, 60, 'R', below) + comp(165, 60, 'L', below) + comp(230, 60, 'C', { dx: 0, dy: 30 }),
        sections: [
          { key: 'loop', d: 'M 30 60 L 270 60 L 270 100 L 30 100 Z', closed: true, color: COLOR.I, hide: [{ x0: 220, x1: 240, y0: 57, y1: 63 }] }
        ]
      };
    }
    const above = (dy) => ({ dx: 0, dy: dy });
    return {
      viewBox: '0 0 300 150', noteY: 147,
      markup:
        wire('M 30 50 L 30 10 L 100 10 L 100 25') + 
        wire('M 100 25 L 100 105') + // Kabel vertikal kiri
        wire('M 240 25 L 240 105') + // Kabel vertikal kanan
        wire('M 100 25 L 150 25 M 190 25 L 240 25') + 
        wire('M 100 65 L 155 65 M 185 65 L 240 65') + 
        wire('M 100 105 L 160 105 M 180 105 L 240 105') +
        wire('M 240 105 L 240 135 L 30 135 L 30 80') +
        comp(30, 65, 'AC', above(0)) + comp(170, 25, 'R', above(-16)) + comp(170, 65, 'L', above(-16)) + comp(170, 105, 'C', above(-19)),
      sections: [
        { key: 'feed', d: 'M 30 50 L 30 10 L 100 10 L 100 25', closed: false, color: COLOR.I },
        { key: 'busL', d: 'M 100 25 L 100 105', closed: false, color: COLOR.I }, // Ditambahkan
        { key: 'R', d: 'M 100 25 L 240 25', closed: false, color: COLOR.R },
        { key: 'L', d: 'M 100 65 L 240 65', closed: false, color: COLOR.L },
        { key: 'C', d: 'M 100 105 L 240 105', closed: false, color: COLOR.C, hide: [{ x0: 160, x1: 180, y0: 102, y1: 108 }] },
        { key: 'busR', d: 'M 240 25 L 240 105', closed: false, color: COLOR.I }, // Ditambahkan
        { key: 'ret', d: 'M 240 105 L 240 135 L 30 135 L 30 80', closed: false, color: COLOR.I }
      ]
    };
  }

  // ---------- gambar ulang (saat ganti seri/paralel) ----------
  function draw(svgEl, parallel) {
    svg = svgEl;
    if (!svg) return;
    reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lay = layout(parallel);
    svg.setAttribute('viewBox', lay.viewBox);
    svg.innerHTML = lay.markup +
      '<text id="circuit-note" x="296" y="' + lay.noteY + '" font-size="8" fill="currentColor" opacity=".7" text-anchor="end">Animasi diperlambat</text>';
    noteEl = svg.querySelector('#circuit-note');

    sections = lay.sections.map((def) => {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', def.d);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'none');
      svg.appendChild(path);
      const len = path.getTotalLength();
      const n = Math.max(2, Math.floor(len / SPACING));
      const dots = [];
      for (let i = 0; i < n; i++) {
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('r', '3.2');
        c.setAttribute('fill', def.color);
        c.setAttribute('stroke', '#ffffff');
        c.setAttribute('stroke-width', '0.8');
        svg.appendChild(c);
        dots.push({ el: c, home: ((i + 0.5) * len) / n });
      }
      return { key: def.key, path: path, len: len, closed: def.closed, hide: def.hide || [], dots: dots, amp: 0, ph: 0, D: 0 };
    });
    frame(0);
    if (!raf && !reduce && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(loop);
  }

  // ---------- arus tiap bagian kawat ----------
  // amp = amplitudo arus (A), ph = fase arus terhadap tegangan sumber (radian)
  function setSection(key, amp, ph) {
    const s = sections.find((x) => x.key === key);
    if (!s) return;
    s.amp = amp;
    s.ph = ph;
    s.D = amp > 0 ? (D_MAX * amp) / (amp + I_REF) : 0;
  }

  function update(calc) {
    if (!svg || !calc) return;
    const sol = calc.sol, P = sol.parts;
    if (!calc.parallel) {
      setSection('loop', sol.I, -sol.phi);
    } else {
      setSection('feed', sol.I, -sol.phi);
      setSection('busL', sol.I, -sol.phi); // Ditambahkan animasi arus total
      setSection('busR', sol.I, -sol.phi); // Ditambahkan animasi arus total
      setSection('ret', sol.I, -sol.phi);
      ['R', 'L', 'C'].forEach((k) => setSection(k, Math.hypot(P[k].re, P[k].im), Math.atan2(P[k].im, P[k].re)));
    }
    if (noteEl) noteEl.textContent = 'Animasi diperlambat (sebenarnya ' + calc.act.f + ' Hz)';
    frame(typeof performance !== 'undefined' ? (performance.now() - t0) / 1000 : 0);
  }

  // ---------- satu bingkai animasi ----------
  // posisi = titik asal + simpangan; simpangan = -D cos(wt + fase), sehingga kecepatannya ~ sin(wt + fase) = arus sesaat
  function frame(t) {
    const W = reduce ? 0 : 2 * Math.PI * SLOW_HZ;
    sections.forEach((s) => {
      const delta = -s.D * Math.cos(W * t + s.ph);
      s.dots.forEach((d) => {
        let pos = d.home + delta;
        if (s.closed) pos = ((pos % s.len) + s.len) % s.len;
        else pos = Math.min(s.len, Math.max(0, pos));
        const p = s.path.getPointAtLength(pos);
        d.el.setAttribute('cx', p.x.toFixed(2));
        d.el.setAttribute('cy', p.y.toFixed(2));
        // tidak ada arus konduksi di antara pelat kapasitor
        const hidden = s.hide.some((r) => p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1);
        d.el.style.visibility = hidden ? 'hidden' : 'visible';
      });
    });
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const view = document.getElementById('lab-view');
    if (view && view.classList.contains('hidden')) return; // halaman Lab tidak tampil: tidak perlu dianimasikan
    frame((now - t0) / 1000);
  }

  return { draw: draw, update: update, _frame: frame, _sections: () => sections };
})();

if (typeof module !== 'undefined') module.exports = Circuit; // hanya untuk pengujian di Node