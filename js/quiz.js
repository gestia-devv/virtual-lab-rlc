/* ========================================================
       KUIS
       ======================================================== */
    (function initQuiz() {
      const root = document.getElementById('quiz-root');
      if (!root) return;

      const KEY_BEST = 'vlab-quiz-best';
      const MAX_Q = 10;
      const TAU = 2 * Math.PI;

      const rnd = (a) => a[Math.floor(Math.random() * a.length)];
      const shuffle = (a) => {
        const b = a.slice();
        for (let i = b.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [b[i], b[j]] = [b[j], b[i]];
        }
        return b;
      };
      const fm = (x) => Number(x).toLocaleString('id-ID', { maximumSignificantDigits: 4 });
      const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

      /* ---------- Pembuat soal ---------- */
      // Mengembalikan null bila ada dua opsi yang teksnya sama (pembangkit akan mengulang)
      function build(q, correct, wrongs, exp) {
        const texts = [correct.t, ...wrongs.map((w) => w.t)];
        if (new Set(texts).size !== texts.length) return null;
        const opts = shuffle([{ t: correct.t, ok: true }, ...wrongs.map((w) => ({ t: w.t, why: w.why || '' }))]);
        return { q, opts, ans: opts.findIndex((o) => o.ok), exp };
      }
      const gen = (fn) => {
        for (let i = 0; i < 30; i++) { const r = fn(); if (r) return r; }
        return null;
      };
      // Soal konsep tetap: S_(pertanyaan, jawaban benar, [[opsi salah, alasan], ...], pembahasan)
      const S_ = (q, c, w, exp) => () => build(q, { t: c }, w.map((x) => ({ t: x[0], why: x[1] })), exp);

      /* ---------- Soal hitungan (angka diacak) ---------- */
      function genXL() {
        const L = rnd([10, 47, 100, 220, 470]), f = rnd([50, 60, 100, 200]);
        const XL = TAU * f * L / 1000;
        return build(
          `Sebuah induktor \\(L = ${L}\\ \\text{mH}\\) dipasang pada sumber AC berfrekuensi \\(f = ${f}\\ \\text{Hz}\\). Berapa reaktansi induktifnya?`,
          { t: `${fm(XL)} Ω` },
          [
            { t: `${fm(f * L / 1000)} Ω`, why: 'Kamu lupa faktor \\(2\\pi\\) pada \\(\\omega = 2\\pi f\\).' },
            { t: `${fm(TAU * f * L)} Ω`, why: 'Kamu lupa mengubah mH menjadi H (dibagi 1000).' },
            { t: `${fm(1 / (TAU * f * L / 1000))} Ω`, why: 'Itu rumus yang terbalik (mirip \\(X_C\\)). \\(X_L\\) naik bersama frekuensi, bukan turun.' }
          ],
          `\\(X_L = 2\\pi f L = 2\\pi \\times ${f} \\times ${L}\\times 10^{-3} = ${fm(XL)}\\ \\Omega\\)`
        );
      }

      function genXC() {
        const C = rnd([10, 22, 47, 100]), f = rnd([50, 60, 100, 200]);
        const XC = 1e6 / (TAU * f * C);
        return build(
          `Sebuah kapasitor \\(C = ${C}\\ \\mu\\text{F}\\) dipasang pada sumber AC berfrekuensi \\(f = ${f}\\ \\text{Hz}\\). Berapa reaktansi kapasitifnya?`,
          { t: `${fm(XC)} Ω` },
          [
            { t: `${fm(1e6 / (f * C))} Ω`, why: 'Kamu lupa faktor \\(2\\pi\\) pada \\(\\omega = 2\\pi f\\).' },
            { t: `${fm(1 / (TAU * f * C))} Ω`, why: 'Kamu lupa mengubah µF menjadi F (dikali \\(10^{-6}\\)).' },
            { t: `${fm(TAU * f * C / 1e6)} Ω`, why: 'Kamu tidak membalik: \\(X_C = 1/(\\omega C)\\), bukan \\(\\omega C\\).' }
          ],
          `\\(X_C = \\dfrac{1}{2\\pi f C} = \\dfrac{1}{2\\pi \\times ${f} \\times ${C}\\times 10^{-6}} = ${fm(XC)}\\ \\Omega\\)`
        );
      }

      function genVrms() {
        const Vm = rnd([100, 141, 200, 311, 400]);
        const Vr = Vm / Math.SQRT2;
        return build(
          `Tegangan AC sinusoidal memiliki nilai puncak \\(V_m = ${Vm}\\ \\text{V}\\). Berapa nilai RMS-nya?`,
          { t: `${fm(Vr)} V` },
          [
            { t: `${fm(Vm * Math.SQRT2)} V`, why: 'Kamu mengalikan dengan \\(\\sqrt{2}\\); seharusnya dibagi.' },
            { t: `${fm(Vm / 2)} V`, why: 'Kamu membagi dengan 2; faktor yang benar adalah \\(\\sqrt{2}\\).' },
            { t: `${fm(2 * Vm / Math.PI)} V`, why: 'Itu nilai rata-rata setengah periode (\\(2V_m/\\pi\\)), bukan RMS.' }
          ],
          `\\(V_{rms} = \\dfrac{V_m}{\\sqrt{2}} = \\dfrac{${Vm}}{1{,}414} = ${fm(Vr)}\\ \\text{V}\\)`
        );
      }

      function genZseri() {
        const R = rnd([47, 100, 220, 470]), L = rnd([47, 100, 220]), C = rnd([10, 22, 47]), f = rnd([50, 100, 200]);
        const XL = TAU * f * L / 1000, XC = 1e6 / (TAU * f * C), X = XL - XC;
        const Z = Math.sqrt(R * R + X * X);
        return build(
          `Rangkaian seri RLC: \\(R = ${R}\\ \\Omega\\), \\(L = ${L}\\ \\text{mH}\\), \\(C = ${C}\\ \\mu\\text{F}\\), pada \\(f = ${f}\\ \\text{Hz}\\). Berapa impedansi totalnya?`,
          { t: `${fm(Z)} Ω` },
          [
            { t: `${fm(Math.sqrt(R * R + Math.pow(XL + XC, 2)))} Ω`, why: 'Kamu menjumlahkan \\(X_L + X_C\\). Keduanya berlawanan, jadi dikurangkan: \\(X = X_L - X_C\\).' },
            { t: `${fm(R + Math.abs(X))} Ω`, why: 'R dan X tidak boleh dijumlahkan langsung. Keduanya saling tegak lurus, gunakan Pythagoras.' },
            { t: `${fm(Math.abs(X))} Ω`, why: 'Kamu lupa memasukkan resistansi R ke dalam akar.' }
          ],
          `\\(X_L = ${fm(XL)}\\ \\Omega,\\quad X_C = ${fm(XC)}\\ \\Omega,\\quad X = X_L - X_C = ${fm(X)}\\ \\Omega\\)<br>\\(Z = \\sqrt{R^2 + X^2} = \\sqrt{${R}^2 + (${fm(X)})^2} = ${fm(Z)}\\ \\Omega\\)`
        );
      }

      function genF0() {
        const L = rnd([47, 100, 220, 470]), C = rnd([10, 22, 47, 100]);
        const Ls = L / 1000, Cs = C / 1e6;
        const f0 = 1 / (TAU * Math.sqrt(Ls * Cs));
        return build(
          `Rangkaian seri RLC memiliki \\(L = ${L}\\ \\text{mH}\\) dan \\(C = ${C}\\ \\mu\\text{F}\\). Berapa frekuensi resonansinya?`,
          { t: `${fm(f0)} Hz` },
          [
            { t: `${fm(1 / Math.sqrt(Ls * Cs))} Hz`, why: 'Itu \\(\\omega_0\\) dalam rad/s. Untuk \\(f_0\\) dalam Hz masih harus dibagi \\(2\\pi\\).' },
            { t: `${fm(1 / (TAU * Ls * Cs))} Hz`, why: 'Kamu lupa tanda akar pada \\(\\sqrt{LC}\\).' },
            { t: `${fm(1 / (TAU * Math.sqrt(Ls * C)))} Hz`, why: 'Kamu lupa mengubah µF menjadi F.' }
          ],
          `\\(f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}} = \\dfrac{1}{2\\pi\\sqrt{${L}\\times 10^{-3} \\times ${C}\\times 10^{-6}}} = ${fm(f0)}\\ \\text{Hz}\\)`
        );
      }

      /* ---------- Bank soal contoh (tahap 1) ---------- */
      const LEVELS = {
        mudah: {
          label: 'Mudah', desc: 'Konsep dan istilah (Bab 1-5)', icon: 'sprout',
          makers: [
            S_('Pada induktor ideal, bagaimana hubungan fase antara tegangan dan arus?',
              'Tegangan mendahului arus 90°',
              [['Arus mendahului tegangan 90°', 'Itu sifat kapasitor (ICE), bukan induktor.'],
               ['Tegangan dan arus sefase', 'Sefase adalah sifat resistor.'],
               ['Tegangan tertinggal arus 45°', 'Pada komponen ideal selisih fasenya 90°, bukan 45°.']],
              'Ingat singkatan <strong>ELI</strong>: <em>E</em> (tegangan) mendahului <em>I</em> (arus) pada <em>L</em>. Lihat Bab 5.'),
            S_('Pada kapasitor ideal, bagaimana hubungan fase antara tegangan dan arus?',
              'Arus mendahului tegangan 90°',
              [['Tegangan mendahului arus 90°', 'Itu sifat induktor (ELI), bukan kapasitor.'],
               ['Tegangan dan arus sefase', 'Sefase adalah sifat resistor.'],
               ['Arus tertinggal tegangan 90°', 'Arahnya terbalik. Pada kapasitor arus yang lebih dulu.']],
              'Ingat singkatan <strong>ICE</strong>: <em>I</em> (arus) mendahului <em>E</em> (tegangan) pada <em>C</em>. Lihat Bab 5.'),
            S_('Mengapa transformator hanya dapat bekerja pada arus AC?',
              'Karena fluks magnet harus berubah-ubah agar timbul GGL induksi',
              [['Karena arus DC tidak dapat mengalir pada kawat tembaga', 'DC bisa mengalir di tembaga. Masalahnya ada pada fluks magnet yang konstan.'],
               ['Karena tegangan AC selalu lebih tinggi daripada DC', 'Tinggi rendah tegangan tidak ditentukan oleh jenis arusnya.'],
               ['Karena kumparan trafo dibuat dari bahan khusus AC', 'Bahan kumparannya tidak berbeda. Pada DC fluksnya konstan sehingga tidak ada GGL induksi.']],
              'Menurut Hukum Faraday, GGL induksi timbul bila fluks <em>berubah</em>. Arus AC menghasilkan fluks yang terus berubah, arus DC tidak. Lihat Bab 1.'),
            S_('Angka 220 V pada listrik PLN merupakan nilai...',
              'RMS (efektif)',
              [['Puncak (\\(V_m\\))', 'Nilai puncaknya \\(220\\sqrt{2} \\approx 311\\ \\text{V}\\).'],
               ['Rata-rata satu periode', 'Rata-rata satu periode gelombang sinus adalah nol.'],
               ['Puncak ke puncak', 'Nilai puncak ke puncak sekitar 622 V.']],
              'Tegangan listrik rumah dinyatakan dalam nilai efektif (RMS), yaitu setara DC yang menghasilkan panas yang sama. Lihat Bab 3.'),
            S_('Berapa nilai rata-rata tegangan sinusoidal selama satu periode penuh?',
              '0',
              [['\\(V_m/\\sqrt{2}\\)', 'Itu nilai RMS, bukan rata-rata.'],
               ['\\(2V_m/\\pi\\)', 'Itu rata-rata untuk setengah periode saja.'],
               ['\\(V_m\\)', 'Itu nilai puncak.']],
              'Separuh periode positif dan separuh negatif sama besar sehingga saling menghilangkan. Lihat Bab 3.')
          ]
        },
        sedang: {
          label: 'Sedang', desc: 'Hitungan satu langkah (Bab 2-5)', icon: 'flame',
          makers: [
            genXL, genXC, genVrms,
            S_('Tegangan \\(v(t) = 120\\sin(314t + 20^\\circ)\\ \\text{V}\\) dinyatakan dalam phasor (acuan cosinus) menjadi...',
              '\\(120\\angle{-70^\\circ}\\ \\text{V}\\)',
              [['\\(120\\angle 20^\\circ\\ \\text{V}\\)', 'Kamu lupa mengubah sinus ke cosinus lebih dulu.'],
               ['\\(120\\angle 110^\\circ\\ \\text{V}\\)', 'Arah pergeserannya terbalik: \\(\\sin x = \\cos(x - 90^\\circ)\\), bukan \\(x + 90^\\circ\\).'],
               ['\\(\\dfrac{120}{\\sqrt{2}}\\angle{-70^\\circ}\\ \\text{V}\\)', 'Pada konvensi phasor di modul ini, panjang phasor adalah amplitudo \\(V_m\\), bukan RMS.']],
              'Ubah ke cosinus: \\(120\\sin(314t+20^\\circ) = 120\\cos(314t + 20^\\circ - 90^\\circ) = 120\\cos(314t - 70^\\circ)\\). Maka \\(\\mathbf{V} = 120\\angle{-70^\\circ}\\). Lihat Bab 4.')
          ]
        },
        sulit: {
          label: 'Sulit', desc: 'Hitungan bertahap (Bab 5-7)', icon: 'mountain',
          makers: [
            genZseri, genF0,
            S_('Pada resonansi rangkaian seri RLC, pernyataan manakah yang benar?',
              'Impedansi minimum, arus maksimum, dan tegangan-arus sefase',
              [['Impedansi maksimum dan arus minimum', 'Itu ciri resonansi paralel. Pada seri justru impedansinya minimum.'],
               ['\\(X_L = 0\\) sehingga induktor tidak berpengaruh', 'Yang terjadi adalah \\(X_L = X_C\\), bukan \\(X_L = 0\\).'],
               ['Arus mendahului tegangan 90°', 'Itu sifat kapasitor murni. Saat resonansi \\(\\varphi = 0\\).']],
              'Saat \\(X_L = X_C\\), keduanya saling meniadakan, sehingga \\(Z = R\\) (minimum), \\(I = V/R\\) (maksimum), dan \\(\\varphi = 0\\). Lihat Bab 7.')
          ]
        }
      };

      /* ---------- Penyimpanan skor terbaik ---------- */
      function loadBest() {
        try { return JSON.parse(localStorage.getItem(KEY_BEST)) || {}; } catch (e) { return {}; }
      }
      function saveBest(level, s, n) {
        const all = loadBest();
        const old = all[level];
        if (!old || s / n > old.s / old.n) {
          all[level] = { s, n };
          try { localStorage.setItem(KEY_BEST, JSON.stringify(all)); } catch (e) {}
        }
      }

      /* ---------- State ---------- */
      const S = { level: null, qs: [], i: 0, score: 0, chosen: null, wrong: [] };

      function startSession(level) {
        const qs = LEVELS[level].makers.map(gen).filter(Boolean);
        S.level = level;
        S.qs = shuffle(qs).slice(0, MAX_Q);
        S.i = 0; S.score = 0; S.chosen = null; S.wrong = [];
        renderQuestion();
      }

           /* ---------- Tampilan ---------- */
      const META = {
        mudah:  { tone: 'emerald', bars: 1, bab: 'Bab 1-5', desc: 'Konsep dan istilah' },
        sedang: { tone: 'amber',   bars: 2, bab: 'Bab 2-5', desc: 'Hitungan satu langkah' },
        sulit:  { tone: 'rose',    bars: 3, bab: 'Bab 5-7', desc: 'Hitungan bertahap' }
      };
      const TONE = {
        emerald: { soft: 'bg-emerald-100 dark:bg-emerald-500/15', icon: 'text-emerald-500', grad: 'from-emerald-400 to-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', hover: 'hover:border-emerald-400', bar: 'bg-emerald-500', chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' },
        amber:   { soft: 'bg-amber-100 dark:bg-amber-500/15',     icon: 'text-amber-500',   grad: 'from-amber-400 to-amber-500',     text: 'text-amber-600 dark:text-amber-400',     hover: 'hover:border-amber-400',   bar: 'bg-amber-500',   chip: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400' },
        rose:    { soft: 'bg-rose-100 dark:bg-rose-500/15',       icon: 'text-rose-500',    grad: 'from-rose-400 to-rose-500',       text: 'text-rose-600 dark:text-rose-400',       hover: 'hover:border-rose-400',    bar: 'bg-rose-500',    chip: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400' }
      };

      const CARD = 'bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm';
      const OPT_BASE = 'w-full text-left flex items-start gap-3 rounded-2xl border-2 px-4 py-3 font-semibold';
      const OPT = OPT_BASE + ' border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-400 hover:-translate-y-0.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500';
      const OPT_OK = OPT_BASE + ' border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10';
      const OPT_BAD = OPT_BASE + ' border-rose-500 bg-rose-50 dark:bg-rose-500/10';
      const OPT_DIM = OPT_BASE + ' border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 opacity-50';
      const BADGE_BASE = 'shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-extrabold';
      const BADGE = BADGE_BASE + ' bg-slate-100 dark:bg-slate-700';
      const BADGE_OK = BADGE_BASE + ' bg-emerald-500 text-white';
      const BADGE_BAD = BADGE_BASE + ' bg-rose-500 text-white';
      const LETTERS = ['A', 'B', 'C', 'D'];

      const SVG_ATTR = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
      const ICON_CHECK = `<svg class="w-5 h-5" ${SVG_ATTR}><polyline points="20 6 9 17 4 12"/></svg>`;
      const ICON_X = `<svg class="w-5 h-5" ${SVG_ATTR}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
      const star = (filled, cls, style) =>
        `<svg viewBox="0 0 24 24" class="${cls}" style="${style || ''}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="${filled ? '#f59e0b' : 'none'}" stroke="${filled ? '#f59e0b' : '#94a3b8'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

      function paint(html, after) {
        root.innerHTML = html;
        if (window.lucide) lucide.createIcons();
        if (window.renderMathInElement) {
          renderMathInElement(root, {
            delimiters: [
              { left: '\\[', right: '\\]', display: true },
              { left: '\\(', right: '\\)', display: false }
            ],
            throwOnError: false
          });
        }
        if (after) after();
      }

      function confetti() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const cols = ['#0ea5e9', '#f59e0b', '#10b981', '#f43f5e', '#8b5cf6'];
        for (let i = 0; i < 70; i++) {
          const d = document.createElement('div');
          d.className = 'confetti';
          d.style.left = (Math.random() * 100) + 'vw';
          d.style.background = cols[i % cols.length];
          d.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
          d.style.animationDuration = (2.2 + Math.random() * 2) + 's';
          d.style.animationDelay = (Math.random() * 0.6) + 's';
          document.body.appendChild(d);
          setTimeout(() => d.remove(), 5500);
        }
      }

      function renderStart() {
        const u = (typeof getUser === 'function') ? getUser() : null;
        const best = loadBest();
        const cards = Object.keys(LEVELS).map((k) => {
          const lv = LEVELS[k], m = META[k], t = TONE[m.tone], b = best[k];
          const n = Math.min(MAX_Q, lv.makers.length);
          const bars = [1, 2, 3].map((i) =>
            `<span class="h-2 w-5 rounded-full ${i <= m.bars ? t.bar : 'bg-slate-200 dark:bg-slate-700'}"></span>`).join('');
          return `
            <button type="button" data-act="start" data-level="${k}"
              class="${CARD} ${t.hover} p-6 text-left flex flex-col h-full group hover:-translate-y-1 hover:shadow-lg transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">
              <div class="flex items-start justify-between">
                <div class="w-14 h-14 rounded-2xl ${t.soft} flex items-center justify-center">
                  <i data-lucide="${lv.icon}" class="w-7 h-7 ${t.icon} group-hover:scale-110 transition-transform"></i>
                </div>
                <div class="flex gap-1 mt-2" title="Tingkat kesulitan">${bars}</div>
              </div>
              <h2 class="text-xl font-extrabold mt-4">${lv.label}</h2>
              <div class="flex flex-wrap gap-1.5 mt-2">
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${t.chip}">${m.bab}</span>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">${n} soal</span>
              </div>
              <p class="text-sm text-slate-600 dark:text-slate-400 mt-3">${m.desc}</p>
              <p class="mt-auto pt-5 text-xs font-bold ${b ? t.text : 'text-slate-400'}">
                ${b ? 'Skor terbaik: ' + b.s + '/' + b.n : 'Belum dicoba'}
              </p>
            </button>`;
        }).join('');
        paint(`
          <p class="text-slate-600 dark:text-slate-400 mb-6">${u ? 'Halo, ' + esc(u.name) + '! ' : ''}Pilih tingkat kesulitan. Setiap sesi berisi maksimal ${MAX_Q} soal pilihan ganda dengan pembahasan langsung.</p>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">${cards}</div>`);
      }

      function renderQuestion() {
        const q = S.qs[S.i], n = S.qs.length;
        const t = TONE[META[S.level].tone];
        const answered = S.chosen !== null;
        const enter = S._lastQ !== q;   // animasi masuk hanya untuk soal baru
        S._lastQ = q;

        const opts = q.opts.map((o, k) => {
          let cls = OPT, badge = BADGE, mark = '', anim = '';
          if (answered) {
            if (k === q.ans) {
              cls = OPT_OK; badge = BADGE_OK; anim = 'opt-pop';
              mark = `<span class="ml-auto shrink-0 text-emerald-500">${ICON_CHECK}</span>`;
            } else if (k === S.chosen) {
              cls = OPT_BAD; badge = BADGE_BAD; anim = 'opt-shake';
              mark = `<span class="ml-auto shrink-0 text-rose-500">${ICON_X}</span>`;
            } else {
              cls = OPT_DIM;
            }
          }
          return `<button type="button" data-act="choose" data-k="${k}" class="${cls} ${anim}" ${answered ? 'disabled' : ''}>
            <span class="${badge}">${LETTERS[k]}</span><span class="pt-1">${o.t}</span>${mark}</button>`;
        }).join('');

        let fb = '';
        if (answered) {
          const ok = S.chosen === q.ans;
          const why = !ok && q.opts[S.chosen].why ? `<p class="mt-1">${q.opts[S.chosen].why}</p>` : '';
          fb = `
            <div class="q-in mt-5 rounded-2xl p-4 ${ok ? 'bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/40' : 'bg-rose-50 dark:bg-rose-500/10 border border-rose-300 dark:border-rose-500/40'}">
              <p class="font-extrabold ${ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}">${ok ? 'Benar! Keren.' : 'Kurang tepat, tidak apa-apa.'}</p>
              ${why}
              <p class="mt-2 text-sm"><strong>Pembahasan:</strong> ${q.exp}</p>
            </div>
            <div class="q-in mt-5 text-right">
              <button type="button" data-act="next"
                class="bg-sky-500 text-white rounded-full px-7 py-2.5 font-bold shadow-md shadow-sky-500/30 hover:scale-105 transition-transform focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/60">
                ${S.i + 1 < n ? 'Lanjut' : 'Lihat Hasil'}
              </button>
            </div>`;
        }

        const pct = ((S.i + (answered ? 1 : 0)) / n) * 100;
        paint(`
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="px-3 py-1 rounded-full text-xs font-extrabold ${t.chip}">${LEVELS[S.level].label}</span>
            <span class="text-sm font-bold text-slate-500 dark:text-slate-400">Soal ${S.i + 1} dari ${n}</span>
            <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">${star(true, 'w-4 h-4')} ${S.score}</span>
          </div>
          <div class="h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-6">
            <div class="h-full rounded-full bg-gradient-to-r ${t.grad} transition-all duration-500" style="width:${pct}%"></div>
          </div>
          <div class="${CARD} p-6 md:p-8 ${enter ? 'q-in' : ''}">
            <div class="flex items-start gap-4 mb-6">
              <div class="shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br ${t.grad} text-white flex items-center justify-center text-lg font-extrabold shadow-md">${S.i + 1}</div>
              <p class="text-lg font-bold leading-relaxed pt-1">${q.q}</p>
            </div>
            <div class="space-y-3">${opts}</div>
            ${fb}
          </div>`);
      }

      function renderResult() {
        const n = S.qs.length, s = S.score;
        const t = TONE[META[S.level].tone];
        const prev = loadBest()[S.level];
        const newRecord = !!prev && s / n > prev.s / prev.n;
        saveBest(S.level, s, n);

        const u = (typeof getUser === 'function') ? getUser() : null;
        const pct = s / n;
        const stars = pct >= 0.8 ? 3 : pct >= 0.5 ? 2 : s > 0 ? 1 : 0;
        const col = pct >= 0.8 ? '#10b981' : pct >= 0.5 ? '#f59e0b' : '#f43f5e';
        const msg = pct >= 0.8 ? 'Mantap, pemahamanmu sudah kuat!'
          : pct >= 0.5 ? 'Lumayan. Cek pembahasan di bawah, lalu coba lagi.'
          : 'Belum maksimal. Buka lagi Modul Teori, lalu coba lagi.';
        const C = 2 * Math.PI * 52;

        const starRow = [0, 1, 2].map((i) =>
          i < stars ? star(true, 'w-12 h-12 star-pop', `animation-delay:${(0.5 + i * 0.3).toFixed(1)}s`) : star(false, 'w-12 h-12', '')
        ).join('');

        const review = S.wrong.length === 0
          ? '<p class="text-center font-bold text-emerald-600 dark:text-emerald-400">Semua jawabanmu benar!</p>'
          : '<h3 class="font-extrabold">Pembahasan soal yang salah</h3>' + S.wrong.map((w, idx) => `
              <div class="${CARD} p-5">
                <p class="text-xs font-extrabold text-rose-500 mb-1">Soal salah ${idx + 1}</p>
                <p class="font-bold mb-3">${w.q.q}</p>
                <p class="text-sm"><span class="font-bold text-rose-600 dark:text-rose-400">Jawabanmu:</span> ${w.q.opts[w.chosen].t}</p>
                <p class="text-sm"><span class="font-bold text-emerald-600 dark:text-emerald-400">Jawaban benar:</span> ${w.q.opts[w.q.ans].t}</p>
                <p class="text-sm mt-2"><strong>Pembahasan:</strong> ${w.q.exp}</p>
              </div>`).join('');

        paint(`
          <div class="${CARD} overflow-hidden q-in">
            <div class="h-2 bg-gradient-to-r ${t.grad}"></div>
            <div class="p-8 text-center">
              <p class="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-sky-500">
                <i data-lucide="trophy" class="w-4 h-4"></i> Hasil ${LEVELS[S.level].label}
              </p>
              <div class="relative w-40 h-40 mx-auto mt-5">
                <svg viewBox="0 0 120 120" class="w-40 h-40 -rotate-90">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-width="10" class="text-slate-200 dark:text-slate-700"/>
                  <circle id="quiz-ring" cx="60" cy="60" r="52" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"
                    stroke-dasharray="${C}" stroke-dashoffset="${C}" class="ring-draw"/>
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center">
                  <span class="text-4xl font-extrabold">${s}<span class="text-xl text-slate-400">/${n}</span></span>
                  <span class="text-xs font-bold text-slate-500 dark:text-slate-400">${Math.round(pct * 100)}%</span>
                </div>
              </div>
              <div class="flex justify-center gap-2 mt-5">${starRow}</div>
              ${newRecord ? '<p class="mt-3 inline-block px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">Rekor baru!</p>' : ''}
              <p class="mt-4 text-slate-600 dark:text-slate-400">${u ? 'Skor kamu, ' + esc(u.name) + '. ' : ''}${msg}</p>
              <div class="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <button type="button" data-act="start" data-level="${S.level}"
                  class="bg-sky-500 text-white rounded-full px-7 py-2.5 font-bold shadow-md shadow-sky-500/30 hover:scale-105 transition-transform">Ulangi</button>
                <button type="button" data-act="home"
                  class="rounded-full px-7 py-2.5 font-bold border-2 border-sky-500 text-sky-600 dark:text-sky-400 hover:bg-sky-500 hover:text-white dark:hover:text-white transition-colors">Pilih Tingkat Lain</button>
              </div>
            </div>
          </div>
          <div class="mt-6 space-y-4">${review}</div>`,
          () => {
            setTimeout(() => {
              const r = document.getElementById('quiz-ring');
              if (r) r.style.strokeDashoffset = String(C * (1 - pct));
            }, 60);
            if (pct >= 0.8) confetti();
          });
      }

      /* ---------- Interaksi ---------- */
      root.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-act]');
        if (!btn) return;
        const act = btn.dataset.act;

        if (act === 'start') {
          startSession(btn.dataset.level);
        } else if (act === 'choose') {
          if (S.chosen !== null) return;
          const k = Number(btn.dataset.k);
          const q = S.qs[S.i];
          S.chosen = k;
          if (k === q.ans) S.score++; else S.wrong.push({ q, chosen: k });
          renderQuestion();
        } else if (act === 'next') {
          if (S.i + 1 < S.qs.length) { S.i++; S.chosen = null; renderQuestion(); }
          else renderResult();
        } else if (act === 'home') {
          renderStart();
        }
      });

      // Dipanggil setiap kali halaman Kuis dibuka
      window.vlabQuizOpen = renderStart;
      renderStart();
    })();
