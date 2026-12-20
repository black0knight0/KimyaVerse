/* KV82 • BeherGlass: four indicator models, liquid motion and a virtual spectrum. */
(() => {
  'use strict';

  const SVG = 'http://www.w3.org/2000/svg';
  const el = (tag, value, cls) => {
    const n = document.createElement(tag);
    if (value !== undefined) n.textContent = value;
    if (cls) n.className = cls;
    return n;
  };
  const btn = (value, action) => {
    const n = el('button', value, 'kv76-btn');
    n.type = 'button';
    n.addEventListener('click', action);
    return n;
  };
  const sv = (tag, attrs = {}) => {
    const n = document.createElementNS(SVG, tag);
    for (const [key, value] of Object.entries(attrs)) n.setAttribute(key, String(value));
    return n;
  };
  const fmt = (number, digits = 1) => number.toLocaleString('tr-TR', {
    minimumFractionDigits: digits, maximumFractionDigits: digits,
  });
  const band = (p, start, end, colors) => p <= start ? colors[0] : p >= end ? colors[2] : colors[1];
  const indicators = [
    {
      name: 'Evrensel indikatör',
      range: 'Geniş aralık · renkler yaklaşık',
      colors: [
        ['#ef435d', 'Kırmızı'], ['#ef844d', 'Turuncu'], ['#f3cc56', 'Sarı'],
        ['#61b670', 'Yeşil'], ['#45a8a3', 'Mavi-yeşil'], ['#588de5', 'Mavi'],
        ['#9055d9', 'Mor'],
      ],
      get(p) { return this.colors[p <= 3 ? 0 : p <= 5 ? 1 : p < 6.7 ? 2 : p <= 7.3 ? 3 : p <= 9 ? 4 : p <= 11 ? 5 : 6]; },
    },
    {
      name: 'Turnusol', range: 'Geçiş aralığı: yaklaşık pH 5–8',
      colors: [['#ed506b', 'Kırmızı'], ['#a877ca', 'Mor'], ['#4b8deb', 'Mavi']],
      get(p) { return band(p, 5, 8, this.colors); },
    },
    {
      name: 'Metil oranj', range: 'Geçiş aralığı: pH 3,1–4,4',
      colors: [['#ec5258', 'Kırmızı'], ['#f7954d', 'Turuncu'], ['#f4d65d', 'Sarı']],
      get(p) { return band(p, 3.1, 4.4, this.colors); },
    },
    {
      name: 'Fenolftalein', range: 'Geçiş aralığı: yaklaşık pH 8,2–10',
      colors: [['#e0f0f6', 'Renksiz'], ['#ffacd9', 'Açık pembe'], ['#db439d', 'Pembe']],
      get(p) { return band(p, 8.2, 10, this.colors); },
    },
  ];

  function create({ box, stage, panel, controls, materials, draw }) {
    let selection = 0, lastVolume = null, lastExp = null, pulse = 0;
    box.classList.add('kv82-lab');
    const readout = el('div', undefined, 'kv82-glass-readout');
    readout.setAttribute('aria-hidden', 'true');
    stage.append(readout);
    const trayTitle = materials.previousElementSibling;
    const visualColumn = el('div', undefined, 'kv82-visual-column');
    stage.before(visualColumn);
    visualColumn.append(stage, controls, trayTitle, materials);
    const palette = el('section', undefined, 'kv82-indicator');
    palette.setAttribute('aria-label', 'İndikatör karşılaştırması');
    const caption = el('p', undefined, 'kv82-reading');
    caption.setAttribute('aria-live', 'polite');
    const heading = el('h4', 'Aynı pH, farklı renkler');
    const preview = el('div', undefined, 'kv82-dye-grid');

    const entries = indicators.map((d, i) => {
      const tile = btn('', () => { selection = i; draw(); });
      tile.classList.add('kv82-dye');
      const bar = el('span', undefined, 'kv82-dye-strip');
      bar.setAttribute('aria-hidden', 'true');
      bar.style.backgroundImage = 'linear-gradient(90deg,' + d.colors.map(([color]) => color).join(',') + ')';
      const swatch = el('span', undefined, 'kv82-dye-dot');
      swatch.setAttribute('aria-hidden', 'true');
      const label = el('strong', d.name);
      const result = el('span', undefined, 'kv82-dye-result');
      const range = el('small', d.range);
      tile.append(bar, label, range, swatch, result);
      preview.append(tile);
      return { tile, swatch, result };
    });
    palette.append(heading, caption, preview, el('small', 'Kartlardaki renkler aynı örneğin ayrı göstergelerle nasıl görüneceğini gösterir. Seçimi değiştirmek modelin pH değerini değiştirmez.'));
    panel.append(palette);

    const heat = el('section', undefined, 'kv82-energy');
    heat.setAttribute('aria-label', 'Tanecik hareketi');
    const heatLabel = el('h4', 'Tanecikler nasıl hareket ediyor?');
    const heatOutput = el('p');
    const meter = el('progress');
    meter.max = 75;
    meter.setAttribute('aria-label', 'Sıcaklığa bağlı göreli tanecik hareketi');
    heat.append(heatLabel, meter, heatOutput,
      el('small', 'Noktalar su taneciklerinin temsilidir. Hız farkı görünür olsun diye büyütülmüştür.'));
    panel.append(heat);

    const liquid = stage.querySelector('#kv76liquid');
    const surface = stage.querySelector('#kv76surface');
    const stream = stage.querySelector('#kv76stream');
    const oldParticles = stage.querySelector('#kv76particles');
    const layer = sv('g', { class: 'kv82-motes', 'aria-hidden': 'true' });
    const warm = sv('g', { class: 'kv82-warmth', 'aria-hidden': 'true' });
    oldParticles.before(layer, warm);
    const motes = Array.from({ length: 14 }, (_, i) => {
      const n = sv('circle', { cx: 143 + (i * 59) % 139, r: 2.1 + i % 3 * .55, class: 'kv82-mote' });
      n.style.setProperty('--delay', (-i * .159) + 's');
      n.style.setProperty('--dx', (i % 2 ? '-' : '') + (2 + i % 5) + 'px');
      layer.append(n);
      return n;
    });
    const meters = sv('g', { class: 'kv82-glass-marks', 'aria-hidden': 'true' });
    const svg = stage.querySelector('svg');
    const oldMarks = svg.lastElementChild;
    if (oldMarks?.querySelector('text')) oldMarks.remove();
    for (let volume = 2; volume <= 12; volume += 2) {
      const y = 440 - volume * 16;
      const label = sv('text', { x: 263, y: y + 4, 'text-anchor': 'end' });
      label.textContent = volume;
      meters.append(sv('path', { d: `M270 ${y}h${volume % 4 ? 11 : 18}` }), label);
    }
    svg.append(meters);
    const glow = sv('ellipse', { cx: 210, cy: 415, rx: 102, ry: 16, fill: '#ff9a56', opacity: '.11' });
    warm.append(glow);

    // Preserve focus after the base studio recreates the material buttons.
    box.addEventListener('click', event => {
      const bottle = event.target.closest?.('.kv76-bottle');
      if (!bottle || !box.contains(bottle)) return;
      const label = bottle.textContent;
      const enabled = document.activeElement === bottle;
      if (!enabled) return;
      queueMicrotask(() => {
        if (document.activeElement !== document.body) return;
        [...box.querySelectorAll('.kv76-bottle')].find(n => n.textContent === label)?.focus({ preventScroll: true });
      });
    }, true);

    function refresh({ exp, contents, temp, m, y, level }) {
      const isIndicator = exp.id === 'indicator', isHeat = exp.id === 'heat';
      const hasSample = !!(contents.Su || contents['Asidik örnek'] || contents['Bazik örnek']);
      const dye = !!contents['İndikatör'];
      palette.hidden = !isIndicator;
      heat.hidden = !isHeat;
      stage.dataset.kv82Mode = exp.id;
      readout.textContent = m.volume + ' birim' + (isIndicator && hasSample ? ' · pH ' + fmt(m.ph) : isHeat ? ' · ' + temp + ' °C' : '');
      if (isIndicator) {
        const reading = hasSample ? fmt(m.ph) : '—';
        if (box.querySelector('.kv76-stats span:nth-child(2)')) {
          box.querySelector('.kv76-stats span:nth-child(2)').textContent = hasSample ? 'pH ' + reading + ' (model)' : 'pH —';
        }
        const sentence = !hasSample ? 'Karşılaştırmak için önce sanal örnek ekle.'
          : 'Model pH: ' + reading + ' · ' + (dye ? 'Beherde: ' + indicators[selection].name : 'Rengi beherde görmek için raftan İndikatör ekle.');
        if (caption.textContent !== sentence) caption.textContent = sentence;
        entries.forEach(({ tile, swatch, result }, i) => {
          tile.setAttribute('aria-pressed', String(i === selection));
          const [color, name] = hasSample ? indicators[i].get(m.ph) : ['transparent', 'Örnek yok'];
          swatch.style.setProperty('--kv82-dye', color);
          result.textContent = name;
        });
        if (hasSample && dye) {
          const [color] = indicators[selection].get(m.ph);
          liquid.setAttribute('fill', color);
          surface.setAttribute('fill', color);
        } else {
          liquid.setAttribute('fill', '#a9d2de');
          surface.setAttribute('fill', '#c8e9ef');
        }
      }

      stream.setAttribute('d', 'M210 182 V' + Math.round(m.volume ? y : 432));
      if (m.volume > (lastVolume ?? m.volume) && exp.id === lastExp) {
        stage.classList.remove('kv82-pour');
        void stage.offsetWidth;
        stage.classList.add('kv82-pour');
        clearTimeout(pulse);
        pulse = setTimeout(() => stage.classList.remove('kv82-pour'), 650);
      }
      lastVolume = m.volume; lastExp = exp.id;

      layer.style.display = isHeat && m.volume ? '' : 'none';
      warm.style.display = isHeat && m.volume ? '' : 'none';
      if (isHeat) {
        // The distance scale is illustrative; the speed changes smoothly with T.
        const relative = (temp - 5) / 75;
        stage.style.setProperty('--kv82-motion', (2.65 - relative * 1.85).toFixed(2) + 's');
        stage.style.setProperty('--kv82-dy', (-2 - relative * 7).toFixed(1) + 'px');
        // Do not show the old static "heat" circles alongside moving motes.
        oldParticles.replaceChildren();
        meter.value = m.volume ? temp - 5 : 0;
        heatOutput.textContent = !m.volume ? 'Beher boş. Su ekle, sonra sıcaklığı değiştir.'
          : temp + ' °C · ' + (temp < 25 ? 'Daha yavaş' : temp < 50 ? 'Orta hız' : 'Daha hızlı');
        glow.setAttribute('opacity', String(.04 + relative * .27));
        motes.forEach((n, i) => {
          n.setAttribute('cy', String(y + 7 + (i * 37 % 101) * Math.max(0, level - 15) / 101));
          n.style.display = i < Math.min(14, m.volume * 5) ? '' : 'none';
        });
      }
    }
    return { draw: refresh };
  }

  // NIST Handbook of Basic Atomic Spectroscopic Data, selected lines in air.
  const spectrumData = [
    { label: 'Hidrojen', symbol: 'H', url: 'https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable2.htm', lines: [[410.2,'#a388ff'],[434.0,'#737bff'],[486.1,'#6bd5ff'],[656.3,'#ff4b62']] },
    { label: 'Sodyum', symbol: 'Na', url: 'https://physics.nist.gov/PhysRefData/Handbook/Tables/sodiumtable3.htm', lines: [[589.0,'#ffe65d'],[589.6,'#ffe65d']] },
    { label: 'Neon', symbol: 'Ne', url: 'https://physics.nist.gov/PhysRefData/Handbook/Tables/neontable2.htm', lines: [[585.2,'#ffe36d'],[588.2,'#ffe36d'],[603.0,'#ffc36c'],[614.3,'#ff9755'],[640.2,'#ff664d'],[650.7,'#ff5260']] },
  ];
  function spectrum(host) {
    const root = el('section', undefined, 'kv76-studio kv82-spectrum');
    const figure = el('div', undefined, 'kv82-spectrum-plot');
    figure.setAttribute('aria-hidden', 'true');
    const axis = el('div', undefined, 'kv82-spectrum-axis');
    axis.setAttribute('aria-hidden', 'true');
    const bars = el('div', undefined, 'kv82-spectrum-list');
    const readings = el('p', undefined, 'kv82-spectrum-readout');
    readings.setAttribute('aria-live', 'polite');
    for (const value of [400, 500, 600, 700]) {
      const tick = el('span', value + ' nm');
      tick.style.left = ((value - 385) / 330 * 100) + '%';
      axis.append(tick);
    }
    const controls = el('div', undefined, 'kv76-tools');
    let selection = 0, activeLine = 0;
    const buttons = spectrumData.map(({ label, symbol }, i) =>
      btn(symbol + ' · ' + label, () => { selection = i; activeLine = 0; render(); }));
    controls.append(...buttons);
    const source = el('a', 'Çizgi verileri: NIST');
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    root.append(el('small', 'ATOMUN IŞIK İMZASI'), el('h3', 'Işık Spektrumu'),
      el('p', 'Bir element seç. Elektronlar daha düşük enerji düzeyine dönerken belirli enerjilerde ışık yayar. Bu yüzden her element farklı bir çizgi deseni verir.'),
      controls, figure, axis, bars, readings,
      el('p', 'Grafikte görünür bölgeden seçilmiş çizgiler var. Çizgi renkleri temsilîdir. Sodyumun birbirine çok yakın iki sarı çizgisini alttaki değerlerden ayrı ayrı seçebilirsin.'), source);
    host.append(root);

    function pick(i) {
      activeLine = i;
      const { label, lines } = spectrumData[selection];
      [...bars.children].forEach((n, j) => n.setAttribute('aria-pressed', String(i === j)));
      [...figure.children].forEach((n, j) => n.classList.toggle('kv82-line-active', j === i));
      readings.textContent = label + ' · seçili dalga boyu: ' + fmt(lines[i][0]) + ' nm';
    }
    function render() {
      const { lines, url } = spectrumData[selection];
      source.href = url;
      buttons.forEach((n, i) => n.setAttribute('aria-pressed', String(i === selection)));
      figure.replaceChildren();
      bars.replaceChildren();
      for (const [i, [wavelength, color]] of lines.entries()) {
        const line = el('span', undefined, 'kv82-spectral-line');
        line.style.left = ((wavelength - 385) / 330 * 100) + '%';
        line.style.setProperty('--kv82-line-color', color);
        figure.append(line);
        bars.append(btn(fmt(wavelength) + ' nm', () => pick(i)));
      }
      pick(activeLine);
    }
    render();
  }

  window.KV82Lab = { create, spectrum };
})();
