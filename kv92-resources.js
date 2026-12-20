/* Central references for content credits; external tools keep their launch buttons. */
(() => {
 'use strict';
 const make=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const link=(name,url)=>{const a=make('a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
 const sections=[
  ['3D Stüdyo · Atomlar, moleküller ve yapılar',[
   ['OpenStax · Atom kuramının gelişimi','https://openstax.org/books/chemistry-2e/pages/2-2-evolution-of-atomic-theory'],
   ['OpenStax · Kuantum kuramı ve Bohr modeli','https://openstax.org/books/chemistry-2e/pages/6-3-development-of-quantum-theory'],
   ['OpenStax · Molekül geometrisi ve polarite','https://openstax.org/books/chemistry-2e/pages/7-6-molecular-structure-and-polarity'],
   ['PubChem · Bileşikler ve özellikleri','https://pubchem.ncbi.nlm.nih.gov/'],
   ['OpenStax · Kristal örgüleri','https://openstax.org/books/chemistry-2e/pages/10-6-lattice-structures-in-crystalline-solids'],
   ['OpenStax · Karbonun farklı yapıları','https://openstax.org/books/chemistry-2e/pages/18-4-structure-and-general-properties-of-the-nonmetals'],
   ['NHGRI · DNA çift sarmalı ve baz eşleşmesi','https://www.genome.gov/genetics-glossary/Base-Pair']
  ]],
  ['Laboratuvar araçları',[
   ['University of York · Cam malzemeler','https://chemtl.york.ac.uk/lab/glassware/general'],
   ['University of York · Hacim ölçen cam malzemeler','https://chemtl.york.ac.uk/techniques/quantification/volumetrics'],
   ['Chemistry LibreTexts · Laboratuvar cam malzeme kataloğu','https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Organic_Chemistry_Lab_Techniques_%28Nichols%29/01%3A_General_Techniques/1.02%3A_Glassware_and_Equipment/1.2A%3A_Pictures_of_Glassware_and_Equipment']
  ]],
  ['Periyodik eğilimler ve atom verileri',[
   ['PubChem · Elektronegatiflik','https://pubchem.ncbi.nlm.nih.gov/periodic-table/electronegativity'],
   ['PubChem · İlk iyonlaşma enerjisi','https://pubchem.ncbi.nlm.nih.gov/periodic-table/ionization-energy/'],
   ['PubChem · Periyodik tablo ve elektron dizilimleri','https://pubchem.ncbi.nlm.nih.gov/periodic-table/'],
   ['NIST · İzotop bileşimi ve atom kütleleri','https://physics.nist.gov/PhysRefData/Compositions/index.html']
  ]],
  ['Sınav belgeleri',[
   ['ÖSYM · 2026 YKS kitapçıkları ve cevap anahtarları','https://www.osym.gov.tr/2026yks-tyt-ayt-ve-ydt-temel-soru-kitapciklari-ve-cevap-anahtarlari'],
   ['ÖSYM · 2025 YKS kitapçıkları ve cevap anahtarları','https://www.osym.gov.tr/2025yks-tyt-ayt-ve-ydt-temel-soru-kitapciklari-ve-cevap-anahtarlari'],
   ['MEB · 9. sınıf Etkileşim teması','https://tymm.meb.gov.tr/kimya-dersi/unite/92'],
   ['MEB · 3 Adım YKS soru bankası','https://ogmmateryal.eba.gov.tr/yks-uc-adim?d=1&k=0&s=0&u=0']
  ]]
 ];
 const group=(title)=>{
   const g=make('section');g.className='kv92-resource-group';g.append(make('h4',title));return g;
 };
 function render(back){
   const panel=back?.querySelector('.kv43-source-panel');if(!panel||panel.querySelector('.kv92-resource-group'))return;
   const region=make('div');region.className='kv92-resource-groups';
   const elementGroup=group('Elemente özel kaynaklar'),label=make('label','Element seç'),select=make('select');
   const gallery=document.getElementById('kv79Gallery');
   const elements=gallery?.kv86Elements||Array.from({length:118},(_,i)=>({z:i+1,name:'Element '+(i+1)}));
   for(const d of elements){
     const option=make('option',d.z+' · '+d.name+(d.symbol?' ('+d.symbol+')':''));
     option.value=String(d.z);select.append(option);
   }
   const choice=document.querySelector('#kv85Tab-orbitals[aria-selected=true]')?
     document.querySelector('.kv82-orbit-chooser select')?.value:document.getElementById('kv89ElementSelect')?.value;
   select.value=choice||'1';label.append(select);
   const items=make('div');
   const update=()=>{
     const d=elements[Number(select.value)-1];if(!d)return;
     const url=window.KV86ElementContext?.get(d.z)?.url||'https://periodic-table.rsc.org/element/'+d.z;
     items.replaceChildren(link('Royal Society of Chemistry · '+d.name,url),
       link('PubChem · '+d.name+' atom ve madde verileri','https://pubchem.ncbi.nlm.nih.gov/element/'+d.z));
   };
   select.addEventListener('change',update);update();elementGroup.append(label,items);region.append(elementGroup);
   for(const [heading,links] of sections){const g=group(heading);for(const [name,url] of links)g.append(link(name,url));region.append(g);}
   panel.append(region);
 }
 window.KV92Resources={render};
})();
