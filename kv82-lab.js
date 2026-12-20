/* KV82 • virtual emission spectrum. */
(() => {
  'use strict';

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
  const fmt = (number, digits = 1) => number.toLocaleString('tr-TR', {
    minimumFractionDigits: digits, maximumFractionDigits: digits,
  });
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

  window.KV82Lab = { spectrum };
})();
