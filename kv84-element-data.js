/* KV84 • Element verileri — PubChem Periodic Table CSV snapshot.
 * https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/CSV
 * Order: symbol, density (g/cm³), electronegativity (Pauling),
 * oxidation states, melting point (K), boiling point (K), configuration. null is missing.
 * Rows follow atomic number 1–118; numeric strings preserve source precision.
 */
(() => {
'use strict';
const rows = [
 ["H","0.00008988","2.2","+1, -1","13.81","20.28","1s1"],
 ["He","0.0001785",null,"0","0.95","4.22","1s2"],
 ["Li","0.534","0.98","+1","453.65","1615","[He]2s1"],
 ["Be","1.85","1.57","+2","1560","2744","[He]2s2"],
 ["B","2.37","2.04","+3","2348","4273","[He]2s2 2p1"],
 ["C","2.2670","2.55","+4, +2, -4","3823","4098","[He]2s2 2p2"],
 ["N","0.0012506","3.04","+5, +4, +3, +2, +1, -1, -2, -3","63.15","77.36","[He] 2s2 2p3"],
 ["O","0.001429","3.44","-2","54.36","90.2","[He]2s2 2p4"],
 ["F","0.001696","3.98","-1","53.53","85.03","[He]2s2 2p5"],
 ["Ne","0.0008999",null,"0","24.56","27.07","[He]2s2 2p6"],
 ["Na","0.97","0.93","+1","370.95","1156","[Ne]3s1"],
 ["Mg","1.74","1.31","+2","923","1363","[Ne]3s2"],
 ["Al","2.70","1.61","+3","933.437","2792","[Ne]3s2 3p1"],
 ["Si","2.3296","1.9","+4, +2, -4","1687","3538","[Ne]3s2 3p2"],
 ["P","1.82","2.19","+5, +3, -3","317.3","553.65","[Ne]3s2 3p3"],
 ["S","2.067","2.58","+6, +4, -2","388.36","717.75","[Ne]3s2 3p4"],
 ["Cl","0.003214","3.16","+7, +5, +1, -1","171.65","239.11","[Ne]3s2 3p5"],
 ["Ar","0.0017837",null,"0","83.8","87.3","[Ne]3s2 3p6"],
 ["K","0.89","0.82","+1","336.53","1032","[Ar]4s1"],
 ["Ca","1.54","1","+2","1115","1757","[Ar]4s2"],
 ["Sc","2.99","1.36","+3","1814","3109","[Ar]4s2 3d1"],
 ["Ti","4.5","1.54","+4, +3, +2","1941","3560","[Ar]4s2 3d2"],
 ["V","6.0","1.63","+5, +4, +3, +2","2183","3680","[Ar]4s2 3d3"],
 ["Cr","7.15","1.66","+6, +3, +2","2180","2944","[Ar]3d5 4s1"],
 ["Mn","7.3","1.55","+7, +4, +3, +2","1519","2334","[Ar]4s2 3d5"],
 ["Fe","7.874","1.83","+3, +2","1811","3134","[Ar]4s2 3d6"],
 ["Co","8.86","1.88","+3, +2","1768","3200","[Ar]4s2 3d7"],
 ["Ni","8.912","1.91","+3, +2","1728","3186","[Ar]4s2 3d8"],
 ["Cu","8.933","1.9","+2, +1","1357.77","2835","[Ar]4s1 3d10"],
 ["Zn","7.134","1.65","+2","692.68","1180","[Ar]4s2 3d10"],
 ["Ga","5.91","1.81","+3","302.91","2477","[Ar]4s2 3d10 4p1"],
 ["Ge","5.323","2.01","+4, +2","1211.4","3106","[Ar]4s2 3d10 4p2"],
 ["As","5.776","2.18","+5, +3, -3","1090","887","[Ar]4s2 3d10 4p3"],
 ["Se","4.809","2.55","+6, +4, -2","493.65","958","[Ar]4s2 3d10 4p4"],
 ["Br","3.11","2.96","+5, +1, -1","265.95","331.95","[Ar]4s2 3d10 4p5"],
 ["Kr","0.003733","3","0","115.79","119.93","[Ar]4s2 3d10 4p6"],
 ["Rb","1.53","0.82","+1","312.46","961","[Kr]5s1"],
 ["Sr","2.64","0.95","+2","1050","1655","[Kr]5s2"],
 ["Y","4.47","1.22","+3","1795","3618","[Kr]5s2 4d1"],
 ["Zr","6.52","1.33","+4","2128","4682","[Kr]5s2 4d2"],
 ["Nb","8.57","1.6","+5, +3","2750","5017","[Kr]5s1 4d4"],
 ["Mo","10.2","2.16","+6","2896","4912","[Kr]5s1 4d5"],
 ["Tc","11","1.9","+7, +6, +4","2430","4538","[Kr]5s2 4d5"],
 ["Ru","12.1","2.2","+3","2607","4423","[Kr]5s1 4d7"],
 ["Rh","12.4","2.28","+3","2237","3968","[Kr]5s1 4d8"],
 ["Pd","12.0","2.2","+3, +2","1828.05","3236","[Kr]4d10"],
 ["Ag","10.501","1.93","+1","1234.93","2435","[Kr]5s1 4d10"],
 ["Cd","8.69","1.69","+2","594.22","1040","[Kr]5s2 4d10"],
 ["In","7.31","1.78","+3","429.75","2345","[Kr]5s2 4d10 5p1"],
 ["Sn","7.287","1.96","+4, +2","505.08","2875","[Kr]5s2 4d10 5p2"],
 ["Sb","6.685","2.05","+5, +3, -3","903.78","1860","[Kr]5s2 4d10 5p3"],
 ["Te","6.232","2.1","+6, +4, -2","722.66","1261","[Kr]5s2 4d10 5p4"],
 ["I","4.93","2.66","+7, +5, +1, -1","386.85","457.55","[Kr]5s2 4d10 5p5"],
 ["Xe","0.005887","2.6","0","161.36","165.03","[Kr]5s2 4d10 5p6"],
 ["Cs","1.93","0.79","+1","301.59","944","[Xe]6s1"],
 ["Ba","3.62","0.89","+2","1000","2170","[Xe]6s2"],
 ["La","6.15","1.1","+3","1191","3737","[Xe]6s2 5d1"],
 ["Ce","6.770","1.12","+4, +3","1071","3697","[Xe]6s2 4f1 5d1"],
 ["Pr","6.77","1.13","+3","1204","3793","[Xe]6s2 4f3"],
 ["Nd","7.01","1.14","+3","1294","3347","[Xe]6s2 4f4"],
 ["Pm","7.26",null,"+3","1315","3273","[Xe]6s2 4f5"],
 ["Sm","7.52","1.17","+3, +2","1347","2067","[Xe]6s2 4f6"],
 ["Eu","5.24",null,"+3, +2","1095","1802","[Xe]6s2 4f7"],
 ["Gd","7.90","1.2","+3","1586","3546","[Xe]6s2 4f7 5d1"],
 ["Tb","8.23",null,"+3","1629","3503","[Xe]6s2 4f9"],
 ["Dy","8.55","1.22","+3","1685","2840","[Xe]6s2 4f10"],
 ["Ho","8.80","1.23","+3","1747","2973","[Xe]6s2 4f11"],
 ["Er","9.07","1.24","+3","1802","3141","[Xe]6s2 4f12"],
 ["Tm","9.32","1.25","+3","1818","2223","[Xe]6s2 4f13"],
 ["Yb","6.90",null,"+3, +2","1092","1469","[Xe]6s2 4f14"],
 ["Lu","9.84","1.27","+3","1936","3675","[Xe]6s2 4f14 5d1"],
 ["Hf","13.3","1.3","+4","2506","4876","[Xe]6s2 4f14 5d2"],
 ["Ta","16.4","1.5","+5","3290","5731","[Xe]6s2 4f14 5d3"],
 ["W","19.3","2.36","+6","3695","5828","[Xe]6s2 4f14 5d4"],
 ["Re","20.8","1.9","+7, +6, +4","3459","5869","[Xe]6s2 4f14 5d5"],
 ["Os","22.57","2.2","+4, +3","3306","5285","[Xe]6s2 4f14 5d6"],
 ["Ir","22.42","2.2","+4, +3","2719","4701","[Xe]6s2 4f14 5d7"],
 ["Pt","21.46","2.28","+4, +2","2041.55","4098","[Xe]6s1 4f14 5d9"],
 ["Au","19.282","2.54","+3, +1","1337.33","3129","[Xe]6s1 4f14 5d10"],
 ["Hg","13.5336","2","+2, +1","234.32","629.88","[Xe]6s2 4f14 5d10"],
 ["Tl","11.8","1.62","+3, +1","577","1746","[Xe]6s2 4f14 5d10 6p1"],
 ["Pb","11.342","2.33","+4, +2","600.61","2022","[Xe]6s2 4f14 5d10 6p2"],
 ["Bi","9.807","2.02","+5, +3","544.55","1837","[Xe]6s2 4f14 5d10 6p3"],
 ["Po","9.32","2","+4, +2","527","1235","[Xe]6s2 4f14 5d10 6p4"],
 ["At","7","2.2","7, 5, 3, 1, -1","575",null,"[Xe]6s2 4f14 5d10 6p5"],
 ["Rn","0.00973",null,"0","202","211.45","[Xe]6s2 4f14 5d10 6p6"],
 ["Fr",null,"0.7","+1","300",null,"[Rn]7s1"],
 ["Ra","5","0.9","+2","973","1413","[Rn]7s2"],
 ["Ac","10.07","1.1","+3","1324","3471","[Rn]7s2 6d1"],
 ["Th","11.72","1.3","+4","2023","5061","[Rn]7s2 6d2"],
 ["Pa","15.37","1.5","+5, +4","1845",null,"[Rn]7s2 5f2 6d1"],
 ["U","18.95","1.38","+6, +5, +4, +3","1408","4404","[Rn]7s2 5f3 6d1"],
 ["Np","20.25","1.36","+6, +5, +4, +3","917","4175","[Rn]7s2 5f4 6d1"],
 ["Pu","19.84","1.28","+6, +5, +4, +3","913","3501","[Rn]7s2 5f6"],
 ["Am","13.69","1.3","+6, +5, +4, +3","1449","2284","[Rn]7s2 5f7"],
 ["Cm","13.51","1.3","+3","1618","3400","[Rn]7s2 5f7 6d1"],
 ["Bk","14","1.3","+4, +3","1323",null,"[Rn]7s2 5f9"],
 ["Cf",null,"1.3","+3","1173",null,"[Rn]7s2 5f10"],
 ["Es",null,"1.3","+3","1133",null,"[Rn]7s2 5f11"],
 ["Fm",null,"1.3","+3","1800",null,"[Rn] 5f12 7s2"],
 ["Md",null,"1.3","+3, +2","1100",null,"[Rn]7s2 5f13"],
 ["No",null,"1.3","+3, +2","1100",null,"[Rn]7s2 5f14"],
 ["Lr",null,"1.3","+3","1900",null,"[Rn]7s2 5f14 6d1"],
 ["Rf",null,null,"+4",null,null,"[Rn]7s2 5f14 6d2"],
 ["Db",null,null,"5, 4, 3",null,null,"[Rn]7s2 5f14 6d3"],
 ["Sg",null,null,"6, 5, 4, 3, 0",null,null,"[Rn]7s2 5f14 6d4"],
 ["Bh",null,null,"7, 5, 4, 3",null,null,"[Rn]7s2 5f14 6d5"],
 ["Hs",null,null,"8, 6, 5, 4, 3, 2",null,null,"[Rn]7s2 5f14 6d6"],
 ["Mt",null,null,"9, 8, 6, 4, 3, 1",null,null,"[Rn]7s2 5f14 6d7 (calculated)"],
 ["Ds",null,null,"8, 6, 4, 2, 0",null,null,"[Rn]7s2 5f14 6d8 (predicted)"],
 ["Rg",null,null,"5, 3, 1, -1",null,null,"[Rn]7s2 5f14 6d9 (predicted)"],
 ["Cn",null,null,"2, 1, 0",null,null,"[Rn]7s2 5f14 6d10 (predicted)"],
 ["Nh",null,null,null,null,null,"[Rn]5f14 6d10 7s2 7p1 (predicted)"],
 ["Fl",null,null,"6, 4,2, 1, 0",null,null,"[Rn]7s2 7p2 5f14 6d10 (predicted)"],
 ["Mc",null,null,"3, 1",null,null,"[Rn]7s2 7p3 5f14 6d10 (predicted)"],
 ["Lv",null,null,"+4, +2, -2",null,null,"[Rn]7s2 7p4 5f14 6d10 (predicted)"],
 ["Ts",null,null,"+5, +3, +1, -1",null,null,"[Rn]7s2 7p5 5f14 6d10 (predicted)"],
 ["Og",null,null,"+6, +4, +2, +1, 0, -1",null,null,"[Rn]7s2 7p6 5f14 6d10 (predicted)"]
];
// Selected isotope examples, not an abundance ranking. NIST isotopic compositions:
// https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ascii=ascii&ele=
const examples = {
 1:[1,2,3],2:[4,3],3:[7,6],4:[9],5:[11,10],6:[12,13,14],7:[14,15],8:[16,17,18],9:[19],10:[20,21,22],
 11:[23],12:[24,25,26],13:[27],14:[28,29,30],15:[31],16:[32,33,34,36],17:[35,37],18:[40,36,38],19:[39,40,41],20:[40,44],
 26:[56,54,57,58],29:[63,65],35:[79,81],47:[107,109],53:[127],79:[197],80:[202,196,198,199,200,201,204],82:[208,206,207,204]
};
const palettes = {s:'#83b8ff', p:'#e4a0da', d:'#9c9df8', f:'#81dcc8'};
const opened = new WeakMap();
let identity=0;
const N = (tag, text, cls) => {const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;};
const decimal = value => value.replace('.',',');
const there = group => Number.isInteger(group) && group >= 1 && group <= 18;

function position(z) {
 if(z===1)return [1,1];if(z===2)return [1,18];
 if(z<=10)return [2,z<=4?z-2:z+8];
 if(z<=18)return [3,z<=12?z-10:z];
 if(z<=36)return [4,z-18];if(z<=54)return [5,z-36];
 if(z<=56)return [6,z-54];if(z<=71)return [8,z-54];
 if(z<=86)return [6,z-68];if(z<=88)return [7,z-86];
 if(z<=103)return [9,z-86];return [7,z-100];
}
function block(z, group) {
 return z===2?'s':!there(group)?'f':group<=2?'s':group<=12?'d':'p';
}
function map(d, b) {
 const box=N('section',undefined,'kv84-element-space');
 const title=N('h4','Tablodaki yeri');
 const groupText=there(d.group)?'Grup '+d.group:'Ana tabloda grup belirtilmiyor';
 const rowText='Periyot '+d.period;
 const blockText=b+' bloğu';
 box.append(title,N('p',rowText+' · '+groupText+' · '+blockText,'kv84-place-text'));
 const grid=N('div',undefined,'kv84-element-map');
 grid.setAttribute('role','img');
 grid.setAttribute('aria-label',d.name+' vurgulanmış. '+rowText+', '+groupText+', '+blockText+'.');
 for(let z=1;z<=118;z++) {
  const [r,c]=position(z), b0=block(z,r>7?null:c);
  const cell=N('span',undefined,'kv84-map-cell');
  cell.style.gridRow=r;cell.style.gridColumn=c;
  cell.style.setProperty('--kv84-block',palettes[b0]);
  cell.dataset.z=z;cell.dataset.selected=String(z===d.z);
  cell.title=rows[z-1][0];cell.setAttribute('aria-hidden','true');
  grid.append(cell);
 }
 const key=N('div',undefined,'kv84-block-key');
 for(const [k,color] of Object.entries(palettes)){
  const item=N('span',k+' bloğu'+(k===b?' ✓':''));
  item.style.setProperty('--kv84-block',color);key.append(item);
 }
 box.append(grid,key);
 if(d.z===2) box.append(N('small','Helyum 18. grupta, ama 1s² diziliminden dolayı s bloğunda.'));
 else if(b==='f') box.append(N('small','Bu şemada lantanitler ve aktinitler f bloğunda ayrı sıralara yerleştirilmiştir.'));
 return box;
}

function atoms(d) {
 const box=N('section',undefined,'kv84-element-atom');
 box.append(N('h4','Nötr atom'));
 const cards=N('div',undefined,'kv84-atom-cards');
 const id='kv84-isotope-'+ ++identity;
 const stat=(name,key,text)=>{
  const card=N('div',undefined,'kv84-atom-card');
  const value=key==='neutrons'?N('output',text):N('strong',text);
  value.dataset.readout=key;
  if(key==='neutrons'){value.setAttribute('for',id);value.setAttribute('aria-live','polite')}
  card.append(N('span',name),value);cards.append(card);return value;
 };
 stat('Proton','protons',d.z);stat('Elektron','electrons',d.z);
 const isotopes=examples[d.z];
 const neutron=stat('Nötron','neutrons',isotopes?isotopes[0]-d.z:'—');
 const control=N('div',undefined,'kv84-isotope-control');
 const label=N('label',isotopes?'İzotop örneği':'Varsayımsal kütle numarası (A)');
 label.htmlFor=id;
 let input;
 const note=N('small',isotopes?'Nötron = kütle numarası (A) − atom numarası (Z).':'Nötron = A − Z. Girilen sayı bir izotopun gerçekten var olduğunu doğrulamaz.');
 if(isotopes){
  input=N('select');
  for(const a of isotopes){
   const o=N('option',d.symbol+'-'+a);o.value=String(a);input.append(o);
  }
  input.addEventListener('change',()=>{neutron.textContent=Number(input.value)-d.z});
 } else {
  input=N('input');input.type='number';input.inputMode='numeric';input.min=String(d.z);input.max='350';input.step='1';input.placeholder='Tam sayı';
  input.addEventListener('input',()=>{
   const a=input.valueAsNumber, valid=Number.isInteger(a)&&a>=d.z&&a<=350;
   neutron.textContent=valid?String(a-d.z):'—';
   if(input.value!==''&&!valid){
    input.setAttribute('aria-invalid','true');
    note.textContent='A, atom numarasından küçük olmamalı. '+d.z+'–350 arasında bir tam sayı gir.';
   }else{
    input.removeAttribute('aria-invalid');
    note.textContent='Nötron = A − Z. Girilen sayı bir izotopun gerçekten var olduğunu doğrulamaz.';
   }
  });
 }
 input.id=id;note.id=id+'-note';input.setAttribute('aria-describedby',note.id);
 control.append(label,input,note);
 box.append(cards,control);
 return box;
}

function properties(d) {
 const record=rows[d.z-1];
 const section=N('section',undefined,'kv84-material-data');
 section.append(N('h4','Fiziksel ve kimyasal özellikler'));
 const list=N('dl',undefined,'kv84-material-grid');
 for(const [label,key,column,unit] of [
  ['Yoğunluk','density',1,'g/cm³'],['Elektronegatiflik','electronegativity',2,'Pauling'],
  ['Yükseltgenme basamakları','oxidation',3,''],['Erime noktası','melting',4,'K'],['Kaynama noktası','boiling',5,'K']
 ]){
  const group=N('div'), data=record[column];
  const value=N('dd',data?decimal(data)+ (unit?' '+unit:''):'Veri yok');
  value.dataset.property=key;
  if(!data)value.dataset.missing='true';
  group.append(N('dt',label),value);list.append(group);
 }
 const note=N('p','Boş değerler kaynakta yoktur. Yoğunluk ve geçiş sıcaklıkları ölçüm koşullarına bağlıdır.','kv84-data-note');
 const reference=N('a','PubChem’de '+d.name+' verilerini aç');
 reference.href='https://pubchem.ncbi.nlm.nih.gov/element/'+d.z;
 reference.target='_blank';reference.rel='noopener noreferrer';
 section.append(list,note,reference);
 return section;
}

function mount(root,d,{toggler}={}) {
 if(!root||!Number.isInteger(d?.z)||!rows[d.z-1])return;
 root.querySelector('.kv84-element-data')?.remove();
 const panel=N(toggler?'section':'details',undefined,'kv84-element-data');
 const interior=N('div',undefined,'kv84-element-interior');
 const build=()=>{
  if(interior.childElementCount)return;
  const top=N('div',undefined,'kv84-element-top');
  top.append(atoms(d),map(d,block(d.z,d.group)));
  interior.append(top,properties(d));
 };
 if(toggler){
  panel.id='kv86AtomicData';panel.setAttribute('aria-label','Atom ve madde verileri');
  panel.append(interior);root.append(panel);
  function update(show){
   panel.hidden=!show;toggler.setAttribute('aria-expanded',String(show));
   opened.set(root,show);if(show)build();
  }
  toggler.type='button';toggler.setAttribute('aria-controls',panel.id);toggler.hidden=false;
  update(Boolean(opened.get(root)));
  toggler.onclick=()=>{
   const show=panel.hidden;
   update(show);if(show)panel.scrollIntoView({block:'start',behavior:'auto'});
  };
 }else{
  panel.append(N('summary','Atom ve madde verileri'),interior);root.append(panel);
  if(opened.get(root)){panel.open=true;build()}
  panel.addEventListener('toggle',()=>{
   if(!panel.isConnected)return;
   opened.set(root,panel.open);if(panel.open)build();
  });
 }
}
window.KV84ElementData={mount,config:z=>Number.isInteger(z)?rows[z-1]?.[6]??null:null};
})();
