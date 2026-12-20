/* KimyaVerse • interactive periodic trend comparison. */
(() => {
  'use strict';
  // PubChem periodic-table dataset. First ionization energy converted from eV/atom to rounded kJ/mol.
  const PAULING = [null,2.2,null,0.98,1.57,2.04,2.55,3.04,3.44,3.98,null,0.93,1.31,1.61,1.9,2.19,2.58,3.16,null,0.82,1.0,1.36,1.54,1.63,1.66,1.55,1.83,1.88,1.91,1.9,1.65,1.81,2.01,2.18,2.55,2.96,3.0,0.82,0.95,1.22,1.33,1.6,2.16,1.9,2.2,2.28,2.2,1.93,1.69,1.78,1.96,2.05,2.1,2.66,2.6,0.79,0.89,1.1,1.12,1.13,1.14,null,1.17,null,1.2,null,1.22,1.23,1.24,1.25,null,1.27,1.3,1.5,2.36,1.9,2.2,2.2,2.28,2.54,2.0,1.62,2.33,2.02,2.0,2.2,null,0.7,0.9,1.1,1.3,1.5,1.38,1.36,1.28,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.3,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null];
  const IONIZATION = [null,1312,2372,520,900,801,1086,1402,1314,1681,2081,496,738,578,787,1012,1000,1251,1521,419,590,633,659,651,653,717,762,760,737,745,906,579,762,947,941,1140,1351,403,549,600,640,652,684,702,710,720,804,731,868,558,709,834,869,1008,1170,376,503,538,534,527,533,535,545,547,593,566,573,581,589,597,603,524,659,761,770,760,839,878,868,890,1007,589,716,703,812,917,1037,376,509,499,587,568,598,605,585,578,581,601,608,619,627,635,642,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null];
  const metrics = {
    en: {label:'Elektronegatiflik', data:PAULING, max:4, unit:'', scale:'Pauling ölçeği · 0–4', hint:'Bir bağdaki elektronları çekme eğilimidir. Genelde sağa ve yukarıya doğru artar. Bu ölçekte He, Ne ve Ar için değer gösterilmez.', source:'PubChem', url:'https://pubchem.ncbi.nlm.nih.gov/periodic-table/electronegativity', defaults:[17,9]},
    ie: {label:'İlk iyonlaşma enerjisi', data:IONIZATION, max:2500, unit:' kJ/mol', scale:'0–2.500 kJ/mol', hint:'Gaz hâlindeki nötr atomdan ilk elektronu koparmak için gereken enerjidir. Genelde sağa ve yukarıya doğru artar. İstisnayı bul: Be ile B’yi veya N ile O’yu karşılaştır.', source:'PubChem', url:'https://pubchem.ncbi.nlm.nih.gov/periodic-table/ionization-energy/', defaults:[4,5]}
  };
  const classes = {alkali:'#9c75ec',earth:'#568aef',metalloid:'#36b9c7',post:'#4c9db8',nonmetal:'#38c8a5',halogen:'#d1ed70',noble:'#bd83dc'};
  const mainColumns = [1,2,13,14,15,16,17,18];
  const fmt = new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2});
  const el = (tag, cls, words) => {const n=document.createElement(tag);if(cls)n.className=cls;if(words)n.textContent=words;return n;};
  const svgEl = (tag, attrs={}, words='') => {const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(words)n.textContent=words;return n;};
  const polygon = (points, cls, style={}) => svgEl('polygon',{points:points.map(p=>p.join(',')).join(' '),class:cls,...style});
  const tile = (x,y) => [[x,y],[x+38,y],[x+49,y-12],[x+11,y-12]];
  function mount(host,elements) {
    let key='en',selected=[...metrics.en.defaults],slot=1,full=false;
    const block=el('section','kv82-trends');
    const header=el('header','kv82-trends-header');header.append(el('small','','KİMYAVERSE / PERİYODİK EĞİLİMLER'),el('h3','','Elementler neden aynı davranmıyor?'),el('p','','Sütunlar yükseldikçe değer artar. Dilersen ilk 20 elementle başla, sonra tüm tabloya geç.'));
    const showAll=el('button','','118 elementi göster');showAll.type='button';showAll.onclick=()=>{full=!full;syncOptions();redraw();};
    const modes=el('div','kv82-trends-modes'),hint=el('p','kv82-trends-hint'),scale=el('span','kv82-trends-scale');
    const view=el('div','kv82-chart-viewport');view.setAttribute('role','region');view.setAttribute('aria-label','Periyodik karşılaştırma grafiği');view.tabIndex=0;
    const plot=svgEl('svg',{viewBox:'0 0 518 265',role:'group','aria-label':'Element sütunları; seçme kutuları ile de kullanılabilir'});view.append(plot);
    const report=el('div','kv82-trends-report');report.setAttribute('role','status');
    const compare=el('div','kv82-trends-compare');
    const selectors=['Birinci element','İkinci element'].map((name,i)=>{
      const label=el('label','',name),select=el('select');
      select.onchange=()=>{selected[i]=Number(select.value);slot=1-i;redraw();};label.append(select);compare.append(label);return select;
    });
    const source=el('a','kv82-trends-source');source.target='_blank';source.rel='noopener noreferrer';
    const note=el('p','kv82-trends-note');
    block.append(header,modes,hint,scale,view,note,compare,report,source);host.prepend(block);
    for(const [id,m] of Object.entries(metrics)){const b=el('button','',m.label);b.type='button';b.dataset.metric=id;b.onclick=()=>{if(key===id)return;key=id;selected=[...m.defaults];slot=1;redraw();};modes.append(b);}
    modes.append(showAll);
    function syncOptions(){
      if(!full&&selected.some(z=>z>20))selected=[...metrics[key].defaults];
      for(const select of selectors){
        select.replaceChildren(...(full?elements:elements.slice(0,20)).map(item=>{const o=el('option','',item.sym+' · '+item.name);o.value=item.z;return o;}));
      }
    }
    function redraw() {
      const metric=metrics[key], active=plot.contains(document.activeElement)?document.activeElement?.getAttribute('data-z'):null;
      for(const b of modes.querySelectorAll('[data-metric]'))b.setAttribute('aria-pressed',String(b.dataset.metric===key));
      showAll.setAttribute('aria-pressed',String(full));showAll.textContent=full?'İlk 20’ye dön':'118 elementi göster';
      view.classList.toggle('kv82-chart-full',full);
      note.textContent=full?'Tabloyu yana kaydır veya iki kutudan element seç. Kesik çizgili kutular için bu veri setinde değer yok.':'Tabloyu yana kaydır, bir sütuna dokun veya iki kutudan element seç. İlk 20 görünümünde geçiş grupları gösterilmez.';
      hint.textContent=metric.hint;scale.textContent=metric.scale;source.textContent='Veri: '+metric.source;source.href=metric.url;
      selectors.forEach((select,i)=>{select.value=selected[i];});
      const [a,b]=selected.map(z=>elements[z-1]);const v1=metric.data[a.z],v2=metric.data[b.z];
      const cards=selected.map(z=>el('span','',elements[z-1].sym+' · '+(metric.data[z]==null?'Veri yok':fmt.format(metric.data[z])+metric.unit)));
      report.replaceChildren(...cards,el('strong','',v1==null||v2==null?'Bu iki element sayısal olarak karşılaştırılamıyor.':v1===v2?'İki değer eşit.':((v1>v2?a:b).name+' daha yüksek · fark '+fmt.format(Math.abs(v1-v2))+metric.unit)));
      plot.replaceChildren();
      const columns=full?Array.from({length:18},(_,i)=>i+1):mainColumns;
      const lastRow=full?9:4, rowY=p=>138+p*21+(p>7?12:0);
      const labelY=rowY(lastRow)+26;
      plot.setAttribute('viewBox','0 0 '+(full?1040:518)+' '+(labelY+16));
      for(let row=1;row<=lastRow;row++){
        const y=rowY(row);
        plot.append(svgEl('text',{x:5,y:y-4,class:'kv82-chart-grid-label'},row===8?'Lantanitler':row===9?'Aktinitler':row+'. periyot'));
        for(let c=0;c<columns.length;c++){
          if(row>7&&(c===0||c>=15))continue;
          plot.append(polygon(tile(65+52*c-(Math.min(row,7)-1)*4,y),'kv82-chart-floor'));
        }
      }
      columns.forEach((group,c)=>plot.append(svgEl('text',{x:72+52*c,y:labelY,class:'kv82-chart-grid-label'},String(group))));
      plot.append(svgEl('text',{x:5,y:labelY,class:'kv82-chart-grid-label'},'Grup'));
      // Back to front (period), so near prisms correctly overlay far ones.
      const visible=full?[...elements].sort((a,b)=>a.period-b.period):elements.slice(0,20);
      const focusZ=visible.some(d=>String(d.z)===active)?Number(active):selected[slot];
      for(const [index,d] of visible.entries()){
        const value=metric.data[d.z], y=rowY(d.period),x=65+52*columns.indexOf(d.group)-(Math.min(d.period,7)-1)*4;
        const base=tile(x,y),height=value==null?0:Math.round(118*value/metric.max),roof=base.map(([a,b])=>[a,b-height]);
        const g=svgEl('g',{'data-z':d.z,tabindex:d.z===focusZ?0:-1,role:'button','aria-pressed':selected.includes(d.z),'aria-label':d.name+'; '+(value==null?'veri yok':fmt.format(value)+metric.unit)});
        const color=classes[d.cat]||'#67b7dd';
        g.append(svgEl('title',{},d.name+' · '+(value==null?'Veri yok':fmt.format(value)+metric.unit)));
        if(value!=null){
          g.append(polygon([base[0],base[1],roof[1],roof[0]],'kv82-column-front',{fill:color}),polygon([base[1],base[2],roof[2],roof[1]],'kv82-column-side',{fill:color}));
        }
        g.append(polygon(roof,value==null?'kv82-column-none':'kv82-column-top',{fill:color}));
        g.append(svgEl('text',{x:x+25,y:y-height-3.5,'text-anchor':'middle',class:value==null?'kv82-column-name missing':'kv82-column-name'},d.sym));
        const choose=()=>{if(selected[1-slot]!==d.z){selected[slot]=d.z;slot=1-slot;}redraw();};
        g.onclick=choose;g.onkeydown=e=>{
          if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();return;}
          if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
            e.preventDefault();const dest=e.key==='Home'?0:e.key==='End'?visible.length-1:(index+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+visible.length)%visible.length;
            const current=plot.querySelector('[tabindex="0"]'),next=plot.querySelector('[data-z="'+visible[dest].z+'"]');
            current?.setAttribute('tabindex','-1');next?.setAttribute('tabindex','0');next?.focus();
          }
        };
        plot.append(g);
      }
      if(active)plot.querySelector('[data-z="'+active+'"]')?.focus({preventScroll:true});
    }
    syncOptions();redraw();
  }
  window.KV82Trends={mount};
})();
