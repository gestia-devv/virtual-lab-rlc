/* =========================================================
   physics.js : rumus rangkaian RLC (satu-satunya tempat rumus)
   Satuan SI: R, rL, esr = ohm | L = henry | C = farad | f = hertz
   ========================================================= */
const Physics = (function () {
  const TAU = 2 * Math.PI;

  // Bilangan kompleks sederhana: { re, im }
  const cx = (re, im) => ({ re: re, im: im || 0 });
  const cadd = (a, b) => cx(a.re + b.re, a.im + b.im);
  const cscale = (a, s) => cx(a.re * s, a.im * s);
  const cabs = (a) => Math.hypot(a.re, a.im);
  const carg = (a) => Math.atan2(a.im, a.re);
  const cinv = (a) => { const d = a.re * a.re + a.im * a.im; return cx(a.re / d, -a.im / d); };

  // Frekuensi resonansi LC murni: f0 = 1 / (2*pi*akar(LC))
  function f0Ideal(L, C) {
    return 1 / (TAU * Math.sqrt(L * C));
  }

  // Hitung semua besaran rangkaian.
  // p = { R, L, C, f, parallel, V, rL, esr }
  //   rL  = DCR induktor (seri dengan L), esr = ESR kapasitor (seri dengan C)
  //   rL dan esr dikosongkan (atau 0) untuk mode Ideal.
  function solve(p) {
    const V = p.V === undefined ? 10 : p.V;
    const rL = p.rL || 0;
    const esr = p.esr || 0;
    const w = TAU * p.f;
    const XL = w * p.L;
    const XC = 1 / (w * p.C);

    // Impedansi tiap komponen: R, induktor (rL + jXL), kapasitor (esr - jXC)
    const Zk = { R: cx(p.R, 0), L: cx(rL, XL), C: cx(esr, -XC) };

    let Z, parts;
    if (!p.parallel) {
      // Seri: arus I sama (acuan, sudut 0). parts = tegangan tiap komponen.
      Z = cadd(cadd(Zk.R, Zk.L), Zk.C);
      const I = V / cabs(Z);
      parts = { R: cscale(Zk.R, I), L: cscale(Zk.L, I), C: cscale(Zk.C, I) };
    } else {
      // Paralel: tegangan V sama (acuan, sudut 0). parts = arus tiap cabang.
      const Y = cadd(cadd(cinv(Zk.R), cinv(Zk.L)), cinv(Zk.C));
      Z = cinv(Y);
      parts = { R: cscale(cinv(Zk.R), V), L: cscale(cinv(Zk.L), V), C: cscale(cinv(Zk.C), V) };
    }

    const Zmag = cabs(Z);
    const phi = carg(Z); // sudut tegangan terhadap arus (positif = induktif)
    return {
      omega: w, XL: XL, XC: XC,
      Z: Zmag, Zc: Z,
      phi: phi, phiDeg: phi * 180 / Math.PI,
      I: V / Zmag,
      parts: parts
    };
  }

  // Frekuensi resonansi = frekuensi saat fase 0 (tegangan dan arus sefase).
  // Seri: X_L = X_C, sama dengan f0Ideal. Paralel dengan DCR/ESR: bergeser sedikit.
  // Mengembalikan null jika tidak ada.
  function resonance(p) {
    const f0 = f0Ideal(p.L, p.C);
    const rL = p.rL || 0;
    const esr = p.esr || 0;
    if (!p.parallel || (rL === 0 && esr === 0)) return f0;
    const q = p.L / p.C;
    const den = esr * esr - q;
    if (den === 0) return null;
    const k = (rL * rL - q) / den;
    return k > 0 ? f0 * Math.sqrt(k) : null;
  }

  // Perambatan ralat dengan metode diferensial (ralat maksimum).
  // p = parameter yang dipakai rumus (nilai aktual), d = { R, L, C } ralat mutlak tiap komponen (satuan SI).
  // Turunan parsial dihitung numerik (selisih terpusat), jadi berlaku untuk seri, paralel, ideal, dan real.
  // withF0 = false melewati perhitungan f0 (lebih ringan, dipakai untuk pita di grafik).
  function propagate(p, d, withF0) {
    const wantF0 = withF0 !== false;
    const s0 = solve(p);
    const f0 = wantF0 ? resonance(p) : null;
    const deriv = { Z: {}, I: {}, f0: {} };
    const term = { Z: {}, I: {}, f0: {} };
    let dZ = 0, dI = 0, df0 = 0;
    ['R', 'L', 'C'].forEach(function (k) {
      const h = Math.max(Math.abs(p[k]) * 1e-6, 1e-12);
      const up = Object.assign({}, p);
      const dn = Object.assign({}, p);
      up[k] = p[k] + h;
      dn[k] = p[k] - h;
      const su = solve(up), sd = solve(dn);
      const dzdx = (su.Z - sd.Z) / (2 * h);
      const didx = (su.I - sd.I) / (2 * h);
      let dfdx = 0;
      if (wantF0 && f0 !== null) {
        const fu = resonance(up), fd = resonance(dn);
        if (fu !== null && fd !== null) dfdx = (fu - fd) / (2 * h);
      }
      const dx = Math.abs(d[k] || 0);
      deriv.Z[k] = dzdx; deriv.I[k] = didx; deriv.f0[k] = dfdx;
      term.Z[k] = Math.abs(dzdx) * dx;
      term.I[k] = Math.abs(didx) * dx;
      term.f0[k] = Math.abs(dfdx) * dx;
      dZ += term.Z[k]; dI += term.I[k]; df0 += term.f0[k];
    });
    return { Z: s0.Z, I: s0.I, f0: f0, deriv: deriv, term: term, dZ: dZ, dI: dI, df0: df0 };
  }

  return { solve: solve, f0Ideal: f0Ideal, resonance: resonance, propagate: propagate };
})();

if (typeof module !== 'undefined') module.exports = Physics; // hanya untuk pengujian di Node