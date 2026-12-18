// Novam Concept v2 — Interactive modules (Configurator, LiDAR Point-Cloud Scanner, 6 Fears, SAL Monitor, Floorplan, Leaflet Map)
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (n) => Math.round(n).toLocaleString('it-IT', { useGrouping: 'always' });

  /* ---------- 1. Adaptive Glass Header (switches dark/light cleanly by section) ---------- */
  const hdr = $('[data-hdr]');
  const themedSections = $$('section[data-theme]');
  if (hdr && themedSections.length) {
    const syncHeaderTheme = () => {
      const probeY = hdr.getBoundingClientRect().bottom + 4;
      for (const sec of themedSections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          hdr.classList.toggle('is-light', sec.dataset.theme === 'light');
          break;
        }
      }
    };
    window.addEventListener('scroll', syncHeaderTheme, { passive: true });
    window.addEventListener('resize', syncHeaderTheme, { passive: true });
    syncHeaderTheme();
  }

  /* ---------- 2. Visual + Financial Configurator ---------- */
  const cfg = $('[data-cfg]');
  if (cfg) {
    const PACKS = {
      smart: {
        name: 'Smart', price: 550,
        chips: ['Progetto e pratiche', 'Impianti nuovi Liv.1', 'Forniture finitura a parte'],
        split: [0.38, 0.36, 0.12, 0.14],
      },
      full: {
        name: 'Full', price: 750,
        chips: ['Infissi PVC inclusi', 'Ceramiche fino 25 €/m²', 'Porte interne + Blindato Cl.3'],
        split: [0.32, 0.28, 0.26, 0.14],
      },
      excellent: {
        name: 'Excellent', price: 990,
        chips: ['Impianto domotico + Split', 'Infissi Alluminio', 'Sanitari lusso + Cl.4'],
        split: [0.30, 0.23, 0.33, 0.14],
      },
      royal: {
        name: 'Royal', price: 1200,
        chips: ['Architetto + Render 3D', 'Clima canalizzato + Antifurto', 'Legno/Alluminio + 50 €/m²'],
        split: [0.28, 0.20, 0.37, 0.15],
      },
    };
    const TYPES = {
      epoca: {
        label: "Palazzo d'epoca",
        weeksOffset: 2,
        note: "Palazzo d'epoca: soffitti alti e muri portanti vanno misurati dal vivo prima di confermare tempi e computo. Pratiche MUDE Piemonte incluse.",
      },
      anni60: {
        label: "Anni '60-'80",
        weeksOffset: 0,
        note: "Stabile anni '60-'80: di solito gli impianti vanno rifatti integralmente e gli orari del condominio entrano nel cronoprogramma prima dell'avvio. IVA da confermare sul computo.",
      },
      recente: {
        label: 'Costruzione recente',
        weeksOffset: -1,
        note: "Costruzione recente: se parte degli impianti è già a norma si verifica al sopralluogo cosa tenere per ridurre tempi e spesa.",
      },
    };
    const SPLIT_LABELS = [
      { label: 'Impianti', color: 'var(--amber)' },
      { label: 'Murature e massetti', color: 'var(--cyan)' },
      { label: 'Finiture e infissi', color: 'var(--brass)' },
      { label: 'Progetto e pratiche', color: 'var(--emerald)' },
    ];

    const state = { m2: 80, type: 'anni60', pack: 'full', ded: 0.5 };
    const range = $('[data-in-m2]', cfg);

    const renderCfg = () => {
      const pk = PACKS[state.pack];
      const ty = TYPES[state.type];
      const tot = state.m2 * pk.price;
      const ded = Math.min(tot, 96000) * state.ded;
      const net = tot - ded;
      const rate = ded / 10;
      const baseWeeks = Math.max(7, Math.round(state.m2 / 9) + 2 + ty.weeksOffset);

      $('[data-out-m2]', cfg).textContent = state.m2;
      range.style.setProperty('--fill', `${((state.m2 - 40) / 160) * 100}%`);
      $('[data-out-pname]', cfg).textContent = pk.name;
      $('[data-out-tot]', cfg).textContent = fmt(tot);
      $('[data-out-net]', cfg).textContent = fmt(net);
      $('[data-out-ded]', cfg).textContent = fmt(ded);
      $('[data-out-rate]', cfg).textContent = fmt(rate);
      $('[data-out-weeks]', cfg).textContent = `${baseWeeks} - ${baseWeeks + 2} settimane`;
      $('[data-out-note]', cfg).textContent = ty.note;

      // Visual room swap
      $$('[data-vis]', cfg).forEach((img) => img.classList.toggle('is-active', img.dataset.vis === state.pack));
      $('[data-vis-label]', cfg).textContent = `RESA INDICATIVA · PACCHETTO ${pk.name.toUpperCase()} (${fmt(pk.price)} €/m²)`;
      $('[data-vis-chips]', cfg).innerHTML = pk.chips.map((c) => `<span>${c}</span>`).join('');

      // Stacked budget breakdown bar
      pk.split.forEach((ratio, idx) => {
        const seg = $(`[data-seg="${idx}"]`, cfg);
        if (seg) seg.style.width = `${Math.round(ratio * 100)}%`;
      });
      $('[data-bbar-legend]', cfg).innerHTML = pk.split
        .map((ratio, idx) => `<span><em><i style="background:${SPLIT_LABELS[idx].color}"></i>${SPLIT_LABELS[idx].label}</em><strong class="mono">${fmt(tot * ratio)} €</strong></span>`)
        .join('');

      // Sync Comparator table totals
      const cmpM2 = $('[data-cmp-m2]');
      if (cmpM2) cmpM2.textContent = state.m2;
      $$('[data-cmp-tot]').forEach((el) => {
        el.textContent = `${fmt(state.m2 * Number(el.dataset.cmpTot))} €`;
      });
    };

    range.addEventListener('input', () => { state.m2 = Number(range.value); renderCfg(); });
    $$('[data-in-type]', cfg).forEach((btn) => btn.addEventListener('click', () => {
      state.type = btn.dataset.inType;
      $$('[data-in-type]', cfg).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderCfg();
    }));
    $$('[data-in-pack]', cfg).forEach((btn) => btn.addEventListener('click', () => {
      state.pack = btn.dataset.inPack;
      $$('[data-in-pack]', cfg).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderCfg();
    }));
    $$('[data-in-ded]', cfg).forEach((btn) => btn.addEventListener('click', () => {
      state.ded = Number(btn.dataset.inDed);
      $$('[data-in-ded]', cfg).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderCfg();
    }));

    $$('[data-cfg-send]', cfg).forEach((btn) => btn.addEventListener('click', () => {
      const pk = PACKS[state.pack];
      const ty = TYPES[state.type];
      const tot = state.m2 * pk.price;
      const fMq = $('#f-mq');
      const fPack = $('#f-pack');
      const fKind = $('#f-kind');
      const summary = $('[data-form-summary]');
      if (fMq) fMq.value = state.m2;
      if (fPack) fPack.value = state.pack;
      if (fKind) fKind.value = btn.dataset.cfgSend;
      if (summary) {
        summary.textContent = `Configurazione allegata: ${state.m2} m² · ${pk.name} (${fmt(pk.price)} €/m²) · ${ty.label} · Stima ${fmt(tot)} €`;
        summary.hidden = false;
      }
    }));

    renderCfg();
  }

  /* ---------- 3. Comparator Toggle ---------- */
  const cmpWrap = $('[data-cmp]');
  const cmpDiff = $('[data-cmp-diff]');
  if (cmpWrap && cmpDiff) {
    cmpDiff.addEventListener('change', () => cmpWrap.classList.toggle('only-diff', cmpDiff.checked));
  }

  /* ---------- 4. SHOWSTOPPER: LiDAR 3D Point-Cloud + Laser Scanner ---------- */
  const lidar = $('[data-lidar]');
  if (lidar) {
    const vp = $('[data-lidar-vp]', lidar);
    const canvas = $('[data-lidar-canvas]', lidar);
    const handle = $('[data-lidar-handle]', lidar);
    const coordsEl = $('[data-lidar-coords]', lidar);
    const statusEl = $('[data-lidar-status]', lidar);
    const ctx = canvas.getContext('2d');

    let scanPct = 56;
    let dragging = false;
    let autoSweep = true;
    let sweepDir = 1;
    let currentMode = 'scan';
    let isVisible = false;
    let points = [];

    // Generate architectural 3D-like LiDAR point cloud aligned to walls, floor grid, ceiling, MEP runs
    const buildPoints = (w, h) => {
      points = [];
      const count = 950;
      for (let i = 0; i < count; i++) {
        // Cluster points along architectural planes (walls, ceiling, floor, MEP verticals)
        const r = Math.random();
        let x, y, color, size;
        if (r < 0.34) {
          // Floor perspective grid
          x = Math.random() * w;
          y = h * (0.72 + Math.random() * 0.28);
          color = '72,213,151';
          size = 1.1 + Math.random() * 1.1;
        } else if (r < 0.62) {
          // Left & electrical chase cluster
          x = w * (0.08 + Math.random() * 0.42);
          y = h * (0.14 + Math.random() * 0.66);
          color = Math.random() < 0.35 ? '245,185,66' : '87,199,255';
          size = 1 + Math.random() * 1.2;
        } else if (r < 0.86) {
          // Plumbing & back wall plane
          x = w * (0.38 + Math.random() * 0.52);
          y = h * (0.24 + Math.random() * 0.56);
          color = Math.random() < 0.3 ? '255,107,107' : '87,199,255';
          size = 1 + Math.random() * 1.2;
        } else {
          // Ceiling & window frame dots
          x = Math.random() * w;
          y = h * (0.04 + Math.random() * 0.22);
          color = '200,164,107';
          size = 1 + Math.random() * 1;
        }
        points.push({ x, y, color, size, phase: Math.random() * Math.PI * 2 });
      }
    };

    const resizeCanvas = () => {
      const rect = vp.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildPoints(rect.width, rect.height);
    };

    const setScan = (pct) => {
      scanPct = Math.max(6, Math.min(94, pct));
      vp.style.setProperty('--scan-x', `${scanPct.toFixed(2)}%`);
      handle.setAttribute('aria-valuenow', String(Math.round(scanPct)));
      const metersX = (scanPct / 100 * 6.1).toFixed(2);
      const metersZ = (2.75 + Math.sin(scanPct * 0.08) * 0.25).toFixed(2);
      if (coordsEl) coordsEl.textContent = `X ${metersX}m · Z ${metersZ}m`;
    };

    // Animation loop (paused when scrolled offscreen)
    let lastTs = 0;
    const tick = (ts) => {
      if (!isVisible) return;
      const dt = Math.min(40, ts - lastTs || 16);
      lastTs = ts;

      if (autoSweep && currentMode === 'scan' && !dragging) {
        scanPct += sweepDir * (dt * 0.011);
        if (scanPct >= 82) sweepDir = -1;
        if (scanPct <= 24) sweepDir = 1;
        setScan(scanPct);
      }

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // Subtle architectural perspective grid
      ctx.strokeStyle = 'rgba(87, 199, 255, 0.07)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 42) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 42) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }

      // Render glowing LiDAR point cloud, intensifying near laser beam
      const beamX = (scanPct / 100) * w;
      const t = ts * 0.002;
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const dist = Math.abs(p.x - beamX);
        const boost = Math.max(0, 1 - dist / 95);
        const alpha = 0.22 + 0.25 * Math.sin(t + p.phase) + boost * 0.55;
        ctx.fillStyle = `rgba(${p.color}, ${Math.min(0.95, alpha).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + boost * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
      if (isVisible) {
        resizeCanvas();
        lastTs = performance.now();
        requestAnimationFrame(tick);
      }
    }, { rootMargin: '120px' });
    io.observe(vp);
    new ResizeObserver(resizeCanvas).observe(vp);

    // Drag curtain interaction
    const updateFromPointer = (clientX) => {
      const r = vp.getBoundingClientRect();
      setScan(((clientX - r.left) / r.width) * 100);
    };
    handle.addEventListener('pointerdown', (e) => {
      dragging = true;
      autoSweep = false;
      handle.setPointerCapture(e.pointerId);
      updateFromPointer(e.clientX);
    });
    handle.addEventListener('pointermove', (e) => { if (dragging) updateFromPointer(e.clientX); });
    handle.addEventListener('pointerup', () => { dragging = false; });
    handle.addEventListener('keydown', (e) => {
      autoSweep = false;
      if (e.key === 'ArrowLeft') setScan(scanPct - 4);
      if (e.key === 'ArrowRight') setScan(scanPct + 4);
    });

    // Mode buttons
    const MODE_TEXT = {
      scan: 'LIVELLO: SCHEMA COMPLETO',
      el: 'LIVELLO: SOLO IMPIANTO ELETTRICO',
      water: 'LIVELLO: IDRAULICO E GUAINE',
      finished: 'LIVELLO: CASA FINITA',
    };
    $$('[data-lidar-mode]', lidar).forEach((btn) => btn.addEventListener('click', () => {
      currentMode = btn.dataset.lidarMode;
      $$('[data-lidar-mode]', lidar).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      vp.classList.remove('mode-finished', 'mode-full', 'filter-el', 'filter-water');
      if (currentMode === 'finished') {
        vp.classList.add('mode-finished');
      } else if (currentMode === 'el') {
        vp.classList.add('mode-full', 'filter-el');
      } else if (currentMode === 'water') {
        vp.classList.add('mode-full', 'filter-water');
      } else {
        autoSweep = false;
        setScan(58);
      }
      if (statusEl) statusEl.textContent = MODE_TEXT[currentMode];
    }));

    // Sync hotspots and sidebar accordion
    const SPOT_X = [28, 64, 54, 62, 92];
    const selectSpot = (idx) => {
      $$('.lidar-spot', lidar).forEach((s) => s.classList.toggle('is-on', s.dataset.spot === String(idx)));
      $$('[data-spot-item]', lidar).forEach((li) => li.classList.toggle('is-on', li.dataset.spotItem === String(idx)));
      if (currentMode === 'scan') {
        autoSweep = false;
        setScan(Math.min(92, (SPOT_X[idx] || 60) + 12));
      }
    };
    $$('[data-spot]', lidar).forEach((btn) => btn.addEventListener('click', () => selectSpot(Number(btn.dataset.spot))));
    setScan(56);
  }

  /* ---------- 5. 6 Fears -> 6 Written Guarantees Flip Matrix ---------- */
  $$('[data-fear]').forEach((card) => {
    card.addEventListener('click', () => {
      const open = card.getAttribute('aria-pressed') === 'true';
      card.setAttribute('aria-pressed', String(!open));
      const status = $('.fear-card__status', card);
      const foot = $('.fear-card__foot span:first-child', card);
      if (status) status.textContent = open ? 'PAURA' : 'GARANZIA SCRITTA';
      if (foot) foot.textContent = open ? 'Clicca per aprire la garanzia' : 'Torna alla domanda';
    });
  });

  /* ---------- 6. SAL Payment Milestones + Live 4G Monitor ---------- */
  const sal = $('[data-sal]');
  if (sal) {
    const SAL_DATA = [
      {
        title: 'Fase 01 · Avvio e demolizioni',
        week: 'SETT. 1 - 2',
        img: 'https://novamristrutturazioni.it/wp-content/uploads/2024/01/via-saorgio-camera-prima.webp',
        checks: ['Protocollo CILA/SCIA presentato su MUDE Piemonte', 'Protezione ascensore e scale condominiali posata', 'Demolizioni e smaltimento macerie completati'],
      },
      {
        title: 'Fase 02 · Impianti a muro aperto',
        week: 'SETT. 3 - 5',
        img: 'https://novamristrutturazioni.it/wp-content/uploads/2024/01/4.1-camera-via-sanremo-prima.webp',
        checks: ['Linee elettriche separate e quadro cablato', 'Prova di tenuta impianto idraulico completata', 'Foto di tutte le tracce inviate prima della chiusura'],
      },
      {
        title: 'Fase 03 · Massetti, guaine e rivestimenti',
        week: 'SETT. 6 - 8',
        img: 'https://novamristrutturazioni.it/wp-content/uploads/2024/02/5-bagno-verso-finestra-ortigara-scaled-e1707226424885.webp',
        checks: ['Massetti asciugati e quote pavimenti verificate', 'Guaina impermeabile posata nei bagni', 'Pavimenti e rivestimenti posati secondo capitolato'],
      },
      {
        title: 'Fase 04 · Infissi, porte e finiture',
        week: 'SETT. 9 - 10',
        img: 'https://novamristrutturazioni.it/wp-content/uploads/2024/02/6-cucina-angolo-cottura-e-finestra-dopo.jpg',
        checks: ['Serramenti esterni e blindato installati', 'Porte interne, sanitari e placche montati', 'Tinteggiatura e finiture completate'],
      },
      {
        title: 'Fase 05 · Chiavi e conformità',
        week: 'SETT. 11 - 12',
        img: 'https://novamristrutturazioni.it/wp-content/uploads/2024/01/via-saorgio-camera-dopo.webp',
        checks: ['Pulizia fine cantiere e controllo dettagli con Lino', 'Consegna Dichiarazioni di Conformità D.M. 37/08', 'Aggiornamento catastale, APE e fascicolo detrazioni'],
      },
    ];
    $$('[data-sal-idx]', sal).forEach((btn) => btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.salIdx);
      const d = SAL_DATA[idx];
      $$('[data-sal-idx]', sal).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      $('[data-sal-img]', sal).src = d.img;
      $('[data-sal-title]', sal).textContent = d.title;
      $('[data-sal-week]', sal).textContent = d.week;
      $('[data-sal-checks]', sal).innerHTML = d.checks.map((c) => `<li>${c}</li>`).join('');
    }));
  }

  /* ---------- 7. Before / After Slider ---------- */
  const ba = $('[data-ba]');
  if (ba) {
    const knob = $('[data-ba-knob]', ba);
    let drag = false;
    const setPos = (p) => {
      const clamped = Math.max(4, Math.min(96, p));
      ba.style.setProperty('--pos', `${clamped}%`);
      knob.setAttribute('aria-valuenow', String(Math.round(clamped)));
    };
    const move = (clientX) => {
      const r = ba.getBoundingClientRect();
      setPos(((clientX - r.left) / r.width) * 100);
    };
    ba.addEventListener('pointerdown', (e) => { drag = true; ba.setPointerCapture(e.pointerId); move(e.clientX); });
    ba.addEventListener('pointermove', (e) => { if (drag) move(e.clientX); });
    ba.addEventListener('pointerup', () => { drag = false; });
    knob.addEventListener('keydown', (e) => {
      const cur = parseFloat(getComputedStyle(ba).getPropertyValue('--pos')) || 52;
      if (e.key === 'ArrowLeft') setPos(cur - 5);
      if (e.key === 'ArrowRight') setPos(cur + 5);
    });
  }

  /* ---------- 8. Floorplan Switch ---------- */
  const fp = $('[data-fp]');
  if (fp) {
    const oldG = $('[data-fp-old]', fp);
    const newG = $('[data-fp-new]', fp);
    $$('[data-fp-mode]', fp).forEach((btn) => btn.addEventListener('click', () => {
      const isOld = btn.dataset.fpMode === 'old';
      $$('[data-fp-mode]', fp).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (oldG) oldG.style.display = isOld ? 'block' : 'none';
      if (newG) newG.style.display = isOld ? 'none' : 'block';
    }));
  }

  /* ---------- 9. Torino Interactive Leaflet Map (with ResizeObserver + invalidateSize fix) ---------- */
  const mapCanvas = $('[data-map-canvas]');
  if (mapCanvas && window.L) {
    const PINS = [
      { name: 'Via Saorgio', zone: 'Madonna di Campagna, Torino', lat: 45.09938, lng: 7.67256 },
      { name: 'Corso Ferrucci', zone: 'Cit Turin, Torino', lat: 45.07446, lng: 7.65590 },
      { name: 'Via Sanremo', zone: 'Mirafiori Nord, Torino', lat: 45.03234, lng: 7.63594 },
      { name: 'Via Buenos Aires', zone: 'Santa Rita, Torino', lat: 45.03715, lng: 7.64160 },
      { name: 'Via La Thuile', zone: 'Pozzo Strada, Torino', lat: 45.06111, lng: 7.62073 },
      { name: 'Via Guido Reni', zone: 'Mirafiori Nord, Torino', lat: 45.05517, lng: 7.62933 },
      { name: 'Bruino', zone: 'Provincia di Torino', lat: 45.02107, lng: 7.46947 },
    ];
    const map = L.map(mapCanvas, { scrollWheelZoom: false }).setView([45.062, 7.63], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      keepBuffer: 4,
      className: 'osm-dark',
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    const markers = PINS.map((p) => {
      const icon = L.divIcon({ className: '', html: '<div class="map-pin"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });
      return L.marker([p.lat, p.lng], { icon }).addTo(map).bindPopup(`<strong>${p.name}</strong><br>${p.zone}`);
    });
    map.fitBounds(L.latLngBounds(PINS.map((p) => [p.lat, p.lng])).pad(0.18));

    const refreshMap = () => map.invalidateSize();
    new ResizeObserver(refreshMap).observe(mapCanvas);
    window.addEventListener('load', () => setTimeout(refreshMap, 300));
    map.on('moveend', refreshMap);

    $$('[data-pin]').forEach((btn) => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.pin);
      $$('[data-pin]').forEach((b) => b.classList.toggle('is-on', b === btn));
      map.flyTo(markers[i].getLatLng(), 14, { duration: 0.9 });
      setTimeout(() => { refreshMap(); markers[i].openPopup(); }, 700);
    }));
  }

  /* ---------- 10. Visit CTA + Form Preview ---------- */
  const visitBtn = $('[data-visit-btn]');
  if (visitBtn) {
    visitBtn.addEventListener('click', () => {
      const fKind = $('#f-kind');
      const summary = $('[data-form-summary]');
      if (fKind) fKind.value = 'visita-cantiere';
      if (summary) {
        summary.textContent = 'Richiesta selezionata: visita guidata di 20 minuti su un cantiere attivo a Torino.';
        summary.hidden = false;
      }
    });
  }

  const form = $('[data-form]');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = $('[data-form-msg]', form);
      if (msg) msg.hidden = false;
    });
  }
})();
