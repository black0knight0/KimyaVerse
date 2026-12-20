/* KimyaVerse — original procedural 3D glassware, with no network or WebGL dependency. */
(() => {
  'use strict';
  const THREE = 2*Math.PI;
  const tools = [
    {
      id:'beher', name:'Beher', symbol:'▥', subtitle:'Karıştırma kabı', accent:'#7de8e4', scale:1.14, spout:true,
      profile:[[-.78,.05],[-.78,.7],[-.72,.77],[.6,.83],[.69,.86],[.69,.81],[.63,.79],[-.66,.72],[-.68,.08]],
      lines:[[-.42,.78,'25'],[-.12,.8,'50'],[.18,.82,'75']],
      use:'Sıvıları karıştırmak ve başka bir kaba aktarmak için kullanılır. Üzerindeki hacim çizgileri yaklaşık değer verir.',
      compare:'Belirli bir hacimde çözelti hazırlamak için beher yerine balon joje kullan.',
      marks:[['Dökme ağzı',[0,.68,.97],'Sıvıyı tek taraftan daha kontrollü dökmeyi sağlar.'],['Yaklaşık hacim çizgileri',[0,-.12,.81],'Bu çizgiler yaklaşık hacmi gösterir; hassas ölçüm için tasarlanmamıştır.']]
    },
    {
      id:'joje', name:'Balon joje',symbol:'♧',subtitle:'Tek hedef hacim',accent:'#adbdff',scale:1.06,
      profile:[[-.94,.08],[-.94,.45],[-.88,.59],[-.71,.67],[-.52,.67],[-.31,.58],[-.16,.4],[-.03,.17],[.06,.123],[.92,.123],[.99,.145],[.99,.11],[.92,.096],[.07,.096],[-.08,.155],[-.23,.41],[-.4,.53],[-.68,.61],[-.83,.54],[-.88,.12]],
      lines:[[.61,.127,'100 mL']],
      use:'Belirli bir son hacimde çözelti hazırlamak için kullanılır. Her balon joje tek nominal hacme göre işaretlenir.',
      compare:'Burada 100 mL örneği var; ara hacimleri ölçmek için mezür tercih edilir.',
      marks:[['Kalibrasyon çizgisi',[0,.61,.137],'Saydam sulu çözeltide menisküsün alt noktası bu çizgiyle göz hizasında eşleştirilir.'],['Balon gövdesi',[.47,-.54,.46],'Karıştırma için geniş hacim sağlar. Ölçüm çizgisi gövdede değil, dar boyundadır.']]
    },
    {
      id:'erlen', name:'Erlenmayer',symbol:'△',subtitle:'Döndürerek karıştırma',accent:'#e4bcff',scale:1.16,
      profile:[[-.79,.07],[-.79,.72],[-.72,.79],[.19,.43],[.46,.22],[.75,.22],[.81,.25],[.81,.21],[.75,.185],[.46,.185],[.19,.4],[-.69,.75],[-.73,.07]],
      lines:[[-.51,.7,'50'],[-.3,.61,'100']],
      use:'Dar boyun sıçramayı azaltır; çalkalayarak karıştırma ve titrasyonda alıcı kap olarak kullanılır.',
      compare:'Geniş taban ve dar boynu sayesinde karıştırmaya uygundur, fakat çizgileri hassas ölçüm vermez.',
      marks:[['Dar boyun',[0,.59,.23],'Sıvı döndürülerek karıştırıldığında kabın dışına sıçrama riskini azaltır.'],['Geniş taban',[.45,-.74,.61],'Kabın tezgahta dengeli durmasını sağlar.']]
    },
    {
      id:'mezur', name:'Mezür',symbol:'▤',subtitle:'Dereceli hacim ölçümü',accent:'#80d3ff',scale:1.12, spout:true,
      profile:[[-.99,.05],[-.99,.46],[-.88,.46],[-.84,.24],[.85,.24],[.93,.28],[.93,.23],[.85,.203],[-.81,.203],[-.84,.05]],
      lines:[[-.58,.245,'10'],[-.37,.245,'25'],[-.02,.245,'50'],[.33,.245,'75'],[.68,.245,'100']],
      use:'Farklı hacimlerdeki sıvıları dereceli ölçekle ölçer. Sıvı çizgisi göz hizasından okunur.',
      compare:'Mezür, beherden daha iyi bir hacim okuması verir; sabit ve daha hassas hacim için joje veya uygun pipet seç.',
      marks:[['Dereceli ölçek',[0,.35,.25],'Birden çok hacmi okumak için üst üste yerleştirilmiş işaretler.'],['Destek tabanı',[0,-.91,.458],'Uzun ve dar mezürün dik durmasına yardım eder.']]
    },
    {
      id:'buret', name:'Büret',symbol:'↧',subtitle:'Kontrollü hacim verme',accent:'#ffd198',scale:1.07,
      profile:[[-1.05,.025],[-.94,.035],[-.78,.104],[-.63,.111],[.96,.111],[1.03,.139],[1.03,.105],[.97,.085],[-.63,.085],[-.79,.069],[-.93,.022]],
      lines:[[.84,.116,'0'],[.53,.116,'10'],[.23,.116,'20'],[-.07,.116,'30'],[-.37,.116,'40'],[-.63,.116,'50']],
      use:'Titrasyonda aktarılan sıvının hacmini okumaya yarar. Ölçek yukarıdan aşağıya büyür.',
      compare:'Verilen hacim, büretteki son ve ilk okumaların farkıdır.',
      marks:[['Musluk',[.37,-.77,.04],'Akışı açıp kapatan parça. Modelde mavi renkle gösterilir.'],['Hacim çizgileri',[0,.53,.119],'Ölçeğin sıfırı yukarıdadır; aşağı doğru değer artar.']]
    },
    {
      id:'pipet', name:'Hacimsel pipet',symbol:'↕',subtitle:'Ölçülü sıvı aktarma',accent:'#ffb7bc',scale:1.13,
      profile:[[-1.03,.02],[-.94,.039],[-.47,.062],[-.31,.084],[-.22,.21],[-.05,.25],[.15,.224],[.31,.08],[.96,.061],[.98,.055],[.95,.043],[.32,.059],[.16,.198],[-.05,.219],[-.23,.18],[-.35,.058],[-.98,.021]],
      lines:[[.61,.066,'10 mL']],
      use:'Kalibrasyon çizgisine karşılık gelen tek sıvı hacmini bir kaptan diğerine aktarmak için kullanılır.',
      compare:'Çizgi tek bir hacmi belirtir; büret ise farklı miktarlarda verilen hacmi okumaya yarar.',
      marks:[['Tek hacim çizgisi',[0,.61,.072],'Bu şemada pipet 10 mL’ye kalibre edilmiş olarak gösterilir.'],['Geniş hazne',[0,-.01,.25],'Pipetin ölçülü aktarım için gereken hacmini barındırır.']]
    }
  ];

  function make(tag,text,cls) {
    const node=document.createElement(tag);
    if(text!==undefined) node.textContent=text;
    if(cls) node.className=cls;
    return node;
  }
  function action(text,fn,cls='kv83-tools-btn'){
    const b=make('button',text,cls);
    b.type='button';b.addEventListener('click',fn);return b;
  }
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const arc=(r,y,a)=>[Math.sin(a)*r,y,Math.cos(a)*r];
  const glassSegments=56;

  function mesh(tool){
    const faces=[], rims=[], guides=[];
    const lip=tool.profile.findIndex(([y])=>y===Math.max(...tool.profile.map(([yy])=>yy)));
    function pt(r,y,a){
      // Shape the mouth, not the whole cylinder, into the pour spout.
      const nose = tool.spout && y>.55 ? Math.pow(Math.max(0,Math.cos(a)),15)*(tool.id==='beher'?.15:.12)*clamp((y-.55)*9,0,1) : 0;
      return arc(r+nose,y,a);
    }
    for(let i=1;i<tool.profile.length;i++){
      const [y1,r1]=tool.profile[i-1],[y2,r2]=tool.profile[i];
      for(let j=0;j<glassSegments;j++){
        const a=j*THREE/glassSegments,b=(j+1)*THREE/glassSegments;
        faces.push({p:[pt(r1,y1,a),pt(r1,y1,b),pt(r2,y2,b),pt(r2,y2,a)],normal:(a+b)/2,inner:i>lip});
      }
    }
    for(let i=0;i<tool.profile.length;i++){
      const [y,r]=tool.profile[i];
      if(r<.04)continue;
      if(i>0&&i<tool.profile.length-1&&Math.abs(y-tool.profile[i-1][0])>.1&&Math.abs(y-tool.profile[i+1][0])>.1&&i!==2)continue;
      rims.push(Array.from({length:glassSegments+1},(_,j)=>pt(r,y,j*THREE/glassSegments)));
    }
    for(const [y,r,label] of tool.lines) guides.push({y,r,label});
    return {faces,rims,guides};
  }

  function mount(){
    const root=document.getElementById('models');
    if(!root||document.getElementById('kv83Tools'))return;
    const section=make('section',undefined,'kv83-tools');
    section.id='kv83Tools';
    const header=make('header',undefined,'kv83-tools-head');
    const intro=make('div');
    intro.append(make('small','KİMYAVERSE / CAM MALZEME RAFLARI'),make('h2','Laboratuvar Aletleri · 3D'),make('p','Aleti döndür, ayrıntı noktalarını keşfet ve hangi işte kullanıldığını karşılaştır.'));
    const badge=make('span','06 / ETKİLEŞİMLİ MODEL','kv83-tools-id');header.append(intro,badge);
    const list=make('div',undefined,'kv83-tools-list');
    list.setAttribute('role','group');list.setAttribute('aria-label','3D laboratuvar aleti seç');
    const grid=make('div',undefined,'kv83-tools-grid'), view=make('div',undefined,'kv83-tools-view');
    const readout=make('span','3D MODEL · TEMSİLİ ÖLÇEK','kv83-tools-readout');
    const canvas=make('canvas');canvas.width=700;canvas.height=500;
    canvas.tabIndex=0;canvas.setAttribute('role','img');
    const help=make('span','Sürükle veya ok tuşlarını kullan · + / − ile yakınlaştır','kv83-tools-help');
    view.append(readout,canvas,help);
    const inspector=make('aside',undefined,'kv83-tools-info');
    const toolbar=make('div',undefined,'kv83-tools-bar');
    grid.append(view,inspector);
    section.append(header,list,grid,toolbar);
    (root.querySelector('#kv79Gallery')||root.querySelector('.sectionhead'))?.after(section);
    if(!section.isConnected)root.prepend(section);

    const ctx=canvas.getContext('2d');
    if(!ctx){help.textContent='Bu tarayıcıda 3D görünüm açılamadı. Aletlerin kullanımını açıklamalardan okuyabilirsin.';}
    let selected=0,markIndex=0,yaw=-.32,pitch=-.21,zoom=1,baked=mesh(tools[0]),mouse=null,frame=0;
    const title=make('h3'), use=make('p'), compare=make('p',undefined,'kv83-tools-compare');
    const markGroup=make('div',undefined,'kv83-tools-marks');
    markGroup.setAttribute('role','group');markGroup.setAttribute('aria-label','İncelenecek parça');
    const detail=make('p',undefined,'kv83-tools-detail');detail.setAttribute('role','status');
    inspector.append(make('small','ALET KARTI'),title,use,compare,make('h4','Ayrıntı noktaları'),markGroup,detail);
    const tiles=tools.map((tool,i)=>{
      const b=action('',()=>select(i),'kv83-tools-tile');
      b.dataset.tool=tool.id;b.style.setProperty('--tool-accent',tool.accent);
      const icon=make('span',tool.symbol,'kv83-tools-symbol');icon.setAttribute('aria-hidden','true');
      b.append(icon,make('strong',tool.name),make('small',tool.subtitle));list.append(b);
      return b;
    });
    const reset=()=>{yaw=-.32;pitch=-.21;zoom=1;queue()};
    const zoomBy=v=>{zoom=clamp(zoom*v,.76,1.58);zoomOut.disabled=zoom<=.76;zoomIn.disabled=zoom>=1.58;queue()};
    const zoomOut=action('−',()=>zoomBy(1/1.14));
    zoomOut.setAttribute('aria-label','Uzaklaştır');
    const zoomIn=action('+',()=>zoomBy(1.14));
    zoomIn.setAttribute('aria-label','Yakınlaştır');
    toolbar.append(zoomOut,zoomIn,action('Görünümü sıfırla',()=>{reset();zoomOut.disabled=zoomIn.disabled=false}));
    function select(i){
      selected=i;markIndex=0;baked=mesh(tools[i]);
      zoomOut.disabled=zoomIn.disabled=false;
      reset();
      const tool=tools[i];
      section.style.setProperty('--tool-active',tool.accent);
      tiles.forEach((tile,j)=>tile.setAttribute('aria-pressed',String(i===j)));
      title.textContent=tool.name;use.textContent=tool.use;compare.textContent=tool.compare;
      canvas.setAttribute('aria-label',tool.name+' döndürülebilir 3D modeli');
      markGroup.replaceChildren(...tool.marks.map(([name],j)=>action(name,()=>setMark(j),'kv83-tools-mark')));
      setMark(0);
    }
    function setMark(i){
      const tool=tools[selected];
      markIndex=i;
      detail.textContent=tool.marks[i][2];
      for(const [j,b] of [...markGroup.children].entries())b.setAttribute('aria-pressed',String(i===j));
      queue();
    }
    function queue(){
      if(!ctx||frame)return;
      frame=requestAnimationFrame(()=>{frame=0;draw()});
    }
    function draw(){
      const width=canvas.clientWidth,height=canvas.clientHeight;
      if(!width||!height)return;
      const dpr=Math.min(devicePixelRatio||1,2);
      if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
        canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,width,height);
      const tool=tools[selected], s=Math.min(width*.33,height*.33)*tool.scale*zoom;
      const fx=width*.46, fy=height*.49, sy=Math.sin(yaw),cy=Math.cos(yaw), sp=Math.sin(pitch),cp=Math.cos(pitch);
      function project([x,y,z]){
        const dx=x*cy+z*sy, dz=z*cy-x*sy;
        const dy=y*cp-dz*sp, depth=y*sp+dz*cp;
        const f=4.9/(4.9-depth);
        return {x:fx+dx*s*f,y:fy-dy*s*f,depth};
      }
      function line(points){
        ctx.beginPath();
        points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
      }
      // Ghosted workbench rings and reflection help the reader distinguish depth.
      ctx.save();
      const floor=fy+Math.min(s*.92,height*.38);
      ctx.translate(fx,floor);
      ctx.scale(1,.26);
      const reflection=ctx.createRadialGradient(0,0,1,0,0,s*1.45);
      reflection.addColorStop(0,tool.accent+'4a');reflection.addColorStop(1,tool.accent+'00');
      ctx.fillStyle=reflection;ctx.fillRect(-s*1.45,-s*1.45,s*2.9,s*2.9);
      ctx.strokeStyle=tool.accent+'24';
      for(const r of [.82,1.22]){ctx.beginPath();ctx.arc(0,0,s*r,0,THREE);ctx.stroke();}
      ctx.restore();

      // Painter ordering, also for the hollow shell's inner surface.
      const faces=baked.faces.map(({p,normal,inner})=>({p:p.map(project),normal,inner}));
      const hue=tool.id==='buret'?205:188;
      function depth(f){return f.p.reduce((v,p)=>v+p.depth,0)/4}
      faces.sort((a,b)=>depth(a)-depth(b));
      for(const f of faces){
        const glint=Math.pow(Math.max(0,Math.sin(f.normal+yaw+.67)),12);
        const soft=Math.abs(Math.sin(f.normal+yaw))*.042;
        const rimBase=f.inner?.016:.069;
        const opacity=rimBase+soft+glint*(f.inner?.09:.28);
        line(f.p);ctx.closePath();
        ctx.fillStyle='hsla('+hue+' 78% '+(66+glint*29)+'% / '+opacity+')';ctx.fill();
        ctx.strokeStyle='hsla('+hue+' 70% 78% / '+(f.inner?.015:.035)+')';ctx.lineWidth=.45;ctx.stroke();
      }
      for(const r of baked.rims){
        line(r.map(project));ctx.strokeStyle=tool.accent+'68';ctx.lineWidth=1.1;ctx.stroke();
      }
      if(tool.id==='buret'){
        line([project([-.3,-.77,0]),project([.28,-.77,0])]);
        ctx.lineWidth=Math.max(6,s*.115);ctx.lineCap='round';ctx.strokeStyle='#47a2e4';ctx.stroke();
        line([project([.23,-.88,0]),project([.23,-.66,0])]);
        ctx.lineWidth=Math.max(5,s*.072);ctx.strokeStyle='#b2eaff';ctx.stroke();ctx.lineCap='butt';
      }
      // Graduations occupy a small painted arc on the front of the glass, never a billboard.
      for(const {r,y,label} of baked.guides){
        const pts=Array.from({length:9},(_,i)=>project(arc(r+.007,y,-.35+i*.088)));
        if(!pts.some(p=>p.depth>project([0,y,0]).depth))continue;
        line(pts);ctx.lineWidth=1.4;ctx.strokeStyle='#e3f7f0d9';ctx.stroke();
        const end=project(arc(r+.015,y,.42));
        ctx.font='600 10px system-ui';ctx.textBaseline='middle';ctx.fillStyle='#d7eff1';
        ctx.fillText(label,end.x+6,end.y);
      }
      if(tool.lines.length>=3&&['buret','mezur'].includes(tool.id)){
        for(let i=1;i<tool.lines.length;i++)for(let j=1,n=tool.id==='mezur'?(i===1?3:5):5;j<n;j++){
          const [y0,r]=tool.lines[i-1],[y1]=tool.lines[i];
          const y=y0+(y1-y0)*j/n;
          const p0=project(arc(r+.008,y,-.15)),p1=project(arc(r+.008,y,.2));
          if(p1.depth<=project([0,y,0]).depth)continue;
          line([p0,p1]);ctx.lineWidth=.7;ctx.strokeStyle='#e3f7f099';ctx.stroke();
        }
      }
      const p=project(tool.marks[markIndex][1]);
      const radius=6;
      if(p.x>=radius&&p.x<=width-radius&&p.y>=radius&&p.y<=height-radius){
        ctx.beginPath();ctx.arc(p.x,p.y,radius+4,0,THREE);ctx.fillStyle=tool.accent+'42';ctx.fill();
        ctx.beginPath();ctx.arc(p.x,p.y,radius,0,THREE);ctx.fillStyle='#13283c';ctx.fill();ctx.strokeStyle=tool.accent;ctx.lineWidth=1.6;ctx.stroke();
        ctx.beginPath();ctx.arc(p.x,p.y,2,0,THREE);ctx.fillStyle=tool.accent;ctx.fill();
      }
    }
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      mouse=[e.clientX,e.clientY];canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{
      if(!mouse||!e.isPrimary)return;
      yaw+=(e.clientX-mouse[0])*.011;pitch=clamp(pitch+(e.clientY-mouse[1])*.009,-1.14,1.14);
      mouse=[e.clientX,e.clientY];queue();
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>mouse=null);
    canvas.addEventListener('keydown',e=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','+','=','-'].includes(e.key))return;
      e.preventDefault();
      if(e.key==='Home'){reset();zoomOut.disabled=zoomIn.disabled=false;return}
      if(e.key==='+'||e.key==='='){zoomBy(1.14);return}
      if(e.key==='-'){zoomBy(1/1.14);return}
      if(e.key==='ArrowUp')pitch=clamp(pitch-.12,-1.14,1.14);
      if(e.key==='ArrowDown')pitch=clamp(pitch+.12,-1.14,1.14);
      if(e.key==='ArrowLeft')yaw-=.14;
      if(e.key==='ArrowRight')yaw+=.14;
      queue();
    });
    if(window.ResizeObserver)new ResizeObserver(queue).observe(view);else window.addEventListener('resize',queue);
    select(0);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
