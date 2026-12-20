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
  if(Array.isArray(window.KV87ToolData))tools.push(...window.KV87ToolData);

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
  function mesh(tool,high){
    const glassSegments=high?84:36;
    const faces=[], rims=[], guides=[];
    const highY=Math.max(...tool.profile.map(([y])=>y)),lowY=Math.min(...tool.profile.map(([y])=>y));
    const lip=tool.profile.findIndex(([y])=>y===highY);
    const baseRadius=Math.max(...tool.profile.filter(([y])=>y<=lowY+.06).map(([,r])=>r));
    function pt(r,y,a){
      // Shape the mouth, not the whole cylinder, into the pour spout.
      const nose = tool.spout && y>.55 ? Math.pow(Math.max(0,Math.cos(a)),15)*(tool.id==='beher'?.15:.12)*clamp((y-.55)*9,0,1) : 0;
      return arc(r+nose,y,a);
    }
    for(let i=1;i<tool.profile.length;i++){
      const [y1,r1]=tool.profile[i-1],[y2,r2]=tool.profile[i];
      for(let j=0;j<glassSegments;j++){
        const a=j*THREE/glassSegments,b=(j+1)*THREE/glassSegments;
        faces.push({p:[pt(r1,y1,a),pt(r1,y1,b),pt(r2,y2,b),pt(r2,y2,a)],normal:(a+b)/2,inner:i>lip,level:(y1+y2)/2});
      }
    }
    for(let i=0;i<tool.profile.length;i++){
      const [y,r]=tool.profile[i];
      if(r<.04)continue;
      const atMouth=y>=highY-.05;
      const atFoot=y<=lowY+.038&&r>=baseRadius*.87;
      if(!atMouth&&!atFoot)continue;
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
    section.setAttribute('aria-label','Laboratuvar Araçları');
    const grid=make('div',undefined,'grid2 kv87-tools-grid'),view=make('div',undefined,'modelview kv87-tools-view');
    const mode=make('div',undefined,'kv22-model-mode');
    const canvas=make('canvas');canvas.width=700;canvas.height=500;
    canvas.tabIndex=0;canvas.setAttribute('role','img');
    const help=make('div','Sürükle: döndür · Kaydır: yakınlaştır · Eğitimsel 3D model','modeloverlay');
    const inspector=make('div',undefined,'panel modelcontrols');
    const modelLabel=make('label','Model seç'),picker=make('select');picker.id='kv87ToolSelect';
    for(const tool of tools){const option=make('option',tool.name);option.value=tool.id;picker.append(option);}
    modelLabel.append(picker);
    const title=make('h2'), use=make('p'), note=make('div','3D eğitim modeli • Sürükleyerek döndür, kaydırarak yakınlaş. Cam şekilleri ve dereceler temsilîdir.','readout kv87-tools-note');
    const bar=make('div',undefined,'actionrow');
    const zoomLabel=make('label','Yakınlaştır'),range=make('input');range.type='range';range.min='65';range.max='250';range.value='142';zoomLabel.append(range);
    const qualityLabel=make('label','Görsel kalite'),quality=make('select');
    for(const [value,label] of [['high','Yüksek'],['low','Performans']]){const option=make('option',label);option.value=value;quality.append(option);}
    qualityLabel.append(quality);
    const facts=make('div',undefined,'readout kv87-tool-facts'),comparison=make('p'),partLabel=make('label','Parçayı incele'),parts=make('select'),description=make('p');
    partLabel.append(parts);description.setAttribute('role','status');facts.append(comparison,partLabel,description);
    const ctx=canvas.getContext('2d');
    if(!ctx)help.textContent='Bu tarayıcıda 3D görünüm açılamadı. Aletlerin kullanımını açıklamalardan okuyabilirsin.';
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let selected=0,markIndex=0,yaw=-.33,pitch=-.22,zoom=1,high=true,baked=mesh(tools[0],true),frame=0,spin=!reduced.matches&&!document.body.classList.contains('low-motion'),last=0,visible=true;
    const pointers=new Map();let pinch=null;
    function checkbox(text,checked,change){
      const label=make('label'),box=make('input');box.type='checkbox';box.checked=checked;
      box.addEventListener('change',change);label.append(box,document.createTextNode(text));mode.append(label);return box;
    }
    const academic=checkbox('Akademik Mod',false,()=>queue()),labels=checkbox('Etiketler',true,()=>queue());
    const spinButton=action('',()=>{spin=!spin;spinState();queue()},'btn small');
    function spinState(){spinButton.textContent=spin?'⏸ Dönüşü durdur':'▶ Döndür';spinButton.setAttribute('aria-pressed',String(spin));}
    const reset=()=>{yaw=-.33;pitch=-.22;zoom=1;range.value='142';queue()};
    const zoomBy=factor=>{zoom=clamp(zoom*factor,65/142,250/142);range.value=String(Math.round(zoom*142));queue()};
    bar.append(spinButton,action('↺ Sıfırla',reset,'btn alt small'));
    range.addEventListener('input',()=>{zoom=Number(range.value)/142;queue()});
    quality.addEventListener('change',()=>{high=quality.value==='high';baked=mesh(tools[selected],high);queue()});
    picker.addEventListener('change',()=>{const i=tools.findIndex(tool=>tool.id===picker.value);if(i>=0)select(i)});
    parts.addEventListener('change',()=>setMark(Number(parts.value)));
    view.append(mode,canvas,help);
    inspector.append(modelLabel,title,use,note,bar,zoomLabel,qualityLabel,facts);
    grid.append(view,inspector);section.append(grid);
    (root.querySelector('#kv79Gallery')||root.querySelector('.sectionhead'))?.after(section);
    if(!section.isConnected)root.prepend(section);
    function select(i){
      selected=i;markIndex=0;baked=mesh(tools[i],high);reset();
      const tool=tools[i];picker.value=tool.id;title.textContent=tool.name;use.textContent=tool.use;comparison.textContent=tool.compare;
      canvas.setAttribute('aria-label',tool.name+' döndürülebilir 3D modeli');
      parts.replaceChildren(...tool.marks.map(([name],j)=>{const option=make('option',name);option.value=j;return option}));
      setMark(0);
    }
    function setMark(i){
      const tool=tools[selected];markIndex=i;parts.value=String(i);description.textContent=tool.marks[i][2];queue();
    }
    function canDraw(){return !document.hidden&&visible&&root.classList.contains('active')&&view.clientWidth>0&&view.clientHeight>0}
    function queue(){
      if(!ctx||frame||!canDraw())return;
      frame=requestAnimationFrame(time=>{
        frame=0;
        if(!canDraw()){last=0;return}
        const turning=spin&&!pointers.size,elapsed=last?time-last:28;
        if(!turning||elapsed>=(high?26:48)){
          if(turning)yaw=(yaw+.0004*Math.min(65,elapsed))%THREE;
          last=time;draw();
        }
        if(spin)queue();
      });
    }
    spinState();
    function draw(){
      const width=canvas.clientWidth,height=canvas.clientHeight;
      if(!width||!height)return;
      const dpr=high?Math.min(devicePixelRatio||1,2):1;
      if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
        canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,width,height);
      const tool=tools[selected], s=Math.min(width*.34,height*.3)*tool.scale*zoom;
      const fx=width*.5, fy=height*.51, sy=Math.sin(yaw),cy=Math.cos(yaw), sp=Math.sin(pitch),cp=Math.cos(pitch);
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
      // Soft contact shadow and colored, seamless glass. No instrument-specific
      // grid or HUD: the backdrop is the shared KimyaVerse modelview.
      ctx.save();
      ctx.translate(fx,fy+Math.min(s*.91,height*.38));
      ctx.scale(1,.2);
      const reflection=ctx.createRadialGradient(0,0,1,0,0,s*1.23);
      reflection.addColorStop(0,'#070d26b0');reflection.addColorStop(1,'#070d2600');
      ctx.fillStyle=reflection;ctx.fillRect(-s*1.23,-s*1.23,s*2.46,s*2.46);
      ctx.restore();
      const faces=baked.faces.map(({p,normal,inner,level})=>({p:p.map(project),normal,inner,level}));
      const pale=academic.checked?212:249;
      const hue=Number.isFinite(tool.tone)?tool.tone:pale;
      function depth(f){return f.p.reduce((v,p)=>v+p.depth,0)/4}
      faces.sort((a,b)=>depth(a)-depth(b));
      for(const f of faces){
        const lighting=f.normal+yaw;
        const spec=Math.pow(Math.max(0,Math.sin(lighting+.64)),13);
        const back=Math.pow(Math.max(0,-Math.sin(lighting-.42)),7);
        const opacity=(f.inner?.026:.09)+spec*(f.inner?.12:.34)+back*(f.inner?.025:.12);
        const brightness=68+spec*30+back*11;
        line(f.p);ctx.closePath();
        const trim=tool.trims?.find(([bottom,top])=>f.level>=bottom&&f.level<=top);
        const material=trim?trim.slice(2):tool.glassTone;
        if(material){
          const ratio=Math.min(1,.25+spec*.64+back*.16);
          const rgb=material.map(color=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)));
          const mixed=rgb[0].map((v,i)=>Math.round(v*ratio+rgb[1][i]*(1-ratio))).join(' ');
          ctx.fillStyle='rgb('+mixed+' / '+(trim?Math.min(1,.65+spec*.35):opacity)+')';
          ctx.strokeStyle='rgb('+mixed+' / '+(trim ? .45 : Math.min(.12,opacity*.29))+')';
        }else{
          ctx.fillStyle='hsla('+hue+' 76% '+brightness+'% / '+opacity+')';
          ctx.strokeStyle='hsla('+hue+' 60% '+brightness+'% / '+Math.min(.12,opacity*.29)+')';
        }
        ctx.fill();
        // A matching stroke closes subpixel gaps without drawing a visible wire mesh.
        ctx.lineWidth=.65;ctx.stroke();
      }
      for(const r of baked.rims){
        line(r.map(project));ctx.strokeStyle=academic.checked?'#d4e9ff80':'#e3d8ff78';ctx.lineWidth=1.1;ctx.stroke();
      }
      if(tool.id==='buret'){
        line([project([-.3,-.77,0]),project([.28,-.77,0])]);
        ctx.lineWidth=Math.max(6,s*.115);ctx.lineCap='round';ctx.strokeStyle='#47a2e4';ctx.stroke();
        line([project([.23,-.88,0]),project([.23,-.66,0])]);
        ctx.lineWidth=Math.max(5,s*.072);ctx.strokeStyle='#b2eaff';ctx.stroke();ctx.lineCap='butt';
      }
      // Graduations occupy a small painted arc on the front of the glass, never a billboard.
      for(const {r,y,label} of (labels.checked?baked.guides:[])){
        const pts=Array.from({length:9},(_,i)=>project(arc(r+.007,y,-.35+i*.088)));
        if(!pts.some(p=>p.depth>project([0,y,0]).depth))continue;
        line(pts);ctx.lineWidth=1.4;ctx.strokeStyle='#e3f7f0d9';ctx.stroke();
        const end=project(arc(r+.015,y,.42));
        ctx.font='600 10px system-ui';ctx.textBaseline='middle';ctx.fillStyle='#d7eff1';
        ctx.fillText(label,end.x+6,end.y);
      }
      if(labels.checked&&tool.lines.length>=3&&['buret','mezur'].includes(tool.id)){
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
      if(labels.checked&&p.x>=radius&&p.x<=width-radius&&p.y>=radius&&p.y<=height-radius){
        ctx.beginPath();ctx.arc(p.x,p.y,radius+4,0,THREE);ctx.fillStyle='#c9adff37';ctx.fill();
        ctx.beginPath();ctx.arc(p.x,p.y,radius,0,THREE);ctx.fillStyle='#13283c';ctx.fill();ctx.strokeStyle='#ded4ff';ctx.lineWidth=1.6;ctx.stroke();
        ctx.beginPath();ctx.arc(p.x,p.y,2,0,THREE);ctx.fillStyle='#e9e2ff';ctx.fill();
      }
    }
    const separation=()=>{const [a,b]=[...pointers.values()];return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):null};
    canvas.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&e.button!==0)return;
      pointers.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture?.(e.pointerId);pinch=separation();queue();
    });
    canvas.addEventListener('pointermove',e=>{
      const old=pointers.get(e.pointerId);if(!old)return;
      pointers.set(e.pointerId,[e.clientX,e.clientY]);
      if(pointers.size===1){yaw+=(e.clientX-old[0])*.011;pitch=clamp(pitch+(e.clientY-old[1])*.009,-1.14,1.14);}
      else{const next=separation();if(next&&pinch)zoomBy(next/pinch);pinch=next;}
      queue();
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
      pointers.delete(e.pointerId);pinch=separation();queue();
    });
    canvas.addEventListener('wheel',event=>{event.preventDefault();zoomBy(Math.exp(clamp(-event.deltaY*.001,-.3,.3)));},{passive:false});
    canvas.addEventListener('keydown',e=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','+','=','-'].includes(e.key))return;
      e.preventDefault();
      if(e.key==='Home'){reset();return}
      if(e.key==='+'||e.key==='='){zoomBy(1.14);return}
      if(e.key==='-'){zoomBy(1/1.14);return}
      if(e.key==='ArrowUp')pitch=clamp(pitch-.12,-1.14,1.14);
      if(e.key==='ArrowDown')pitch=clamp(pitch+.12,-1.14,1.14);
      if(e.key==='ArrowLeft')yaw-=.14;
      if(e.key==='ArrowRight')yaw+=.14;
      queue();
    });
    if(window.ResizeObserver)new ResizeObserver(queue).observe(view);else window.addEventListener('resize',queue);
    if(window.IntersectionObserver)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)queue();else if(frame){cancelAnimationFrame(frame);frame=0;last=0;}},{threshold:0}).observe(view);
    new MutationObserver(queue).observe(root,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',queue);
    reduced.addEventListener?.('change',event=>{if(event.matches){spin=false;spinState();queue();}});
    select(0);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
