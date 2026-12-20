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
  // The first six instrument profiles use explicit inner and outer walls. The
  // extra instruments retain their authored profiles and share this optical model.
  // These silhouettes are illustrative, not workshop or calibration dimensions.
  const silhouettes = {
    beher:[[-.79,0],[-.79,.65],[-.785,.707],[-.767,.741],[-.74,.761],[-.69,.77],[.60,.834],[.658,.84],[.682,.859],[.703,.858],[.715,.841],[.716,.821],[.704,.801],[.687,.792],[.66,.794],[-.657,.724],[-.682,.703],[-.698,.653],[-.701,0]],
    joje:[[-.937,0],[-.938,.37],[-.924,.473],[-.889,.548],[-.826,.605],[-.747,.651],[-.657,.674],[-.547,.665],[-.443,.629],[-.35,.568],[-.257,.484],[-.178,.383],[-.099,.28],[-.038,.19],[.011,.14],[.067,.125],[.88,.125],[.936,.135],[.962,.153],[.982,.151],[.995,.137],[.993,.115],[.975,.099],[.946,.099],[.897,.093],[.072,.093],[-.012,.109],[-.071,.15],[-.133,.225],[-.216,.328],[-.307,.428],[-.398,.513],[-.496,.575],[-.597,.613],[-.694,.617],[-.789,.573],[-.845,.499],[-.875,.388],[-.882,0]],
    erlen:[[-.784,0],[-.784,.675],[-.78,.725],[-.759,.761],[-.729,.776],[-.696,.778],[.147,.435],[.234,.377],[.315,.303],[.381,.246],[.462,.221],[.715,.221],[.758,.231],[.785,.249],[.813,.246],[.825,.23],[.824,.209],[.807,.191],[.774,.184],[.466,.185],[.396,.207],[.333,.252],[.244,.331],[.151,.391],[-.682,.733],[-.711,.721],[-.733,.67],[-.734,0]],
    mezur:[[-.99,0],[-.99,.475],[-.976,.49],[-.93,.49],[-.901,.478],[-.884,.434],[-.878,.292],[-.855,.249],[-.809,.238],[.807,.238],[.87,.242],[.899,.264],[.924,.281],[.948,.27],[.952,.248],[.944,.226],[.919,.211],[.868,.203],[-.807,.203],[-.824,.182],[-.83,0]],
    buret:[[-1.047,.021],[-1.035,.03],[-.99,.043],[-.878,.065],[-.8,.087],[-.746,.11],[-.652,.109],[.904,.109],[.964,.116],[.998,.133],[1.026,.134],[1.04,.119],[1.039,.099],[1.015,.085],[.968,.083],[-.649,.083],[-.741,.08],[-.822,.056],[-.983,.022],[-1.047,.012]],
    pipet:[[-1.014,.019],[-.989,.028],[-.91,.04],[-.514,.057],[-.396,.063],[-.308,.083],[-.259,.125],[-.215,.18],[-.158,.226],[-.09,.244],[-.009,.249],[.078,.24],[.15,.218],[.218,.178],[.271,.125],[.327,.077],[.403,.062],[.902,.062],[.946,.067],[.973,.065],[.984,.054],[.984,.045],[.971,.041],[.936,.043],[.405,.044],[.331,.053],[.269,.097],[.216,.15],[.146,.188],[.072,.208],[-.009,.217],[-.091,.212],[-.155,.194],[-.214,.145],[-.264,.099],[-.311,.058],[-.407,.045],[-.908,.024],[-1.014,.009]]
  };
  function mesh(tool,high){
    const profile=silhouettes[tool.id]||tool.profile;
    const segments=high?76:40,faces=[],rims=[];
    const highY=Math.max(...profile.map(([y])=>y)),lowY=Math.min(...profile.map(([y])=>y));
    const crown=profile.findIndex(([y])=>y===highY);
    const baseRadius=Math.max(...profile.filter(([y])=>y<=lowY+.06).map(([,r])=>r));
    const maxRadius=Math.max(...profile.map(([,r])=>r));
    const bore=tool.id==='cam-huni'||tool.id==='buret'||tool.id==='pipet'||tool.id==='dereceli-pipet';
    function pt(r,y,a){
      let radius=r;
      if(tool.spout){
        const rise=tool.id==='beher'?clamp((y-.56)/.13,0,1):clamp((y-.79)/.16,0,1);
        radius+=Math.pow(Math.max(0,Math.cos(a)),16)*(tool.id==='beher'?.17:.105)*rise;
      }
      if(tool.id==='mezur'&&y<-.86){
        const angle=((a+Math.PI/6)%(Math.PI/3))-Math.PI/6;
        const hex=Math.cos(Math.PI/6)/Math.cos(angle);
        radius*=1-(1-hex)*clamp((-.86-y)/.06,0,1);
      }
      return arc(radius,y,a);
    }
    const rings=profile.map(([y,r])=>Array.from({length:segments+1},(_,j)=>pt(r,y,j*THREE/segments)));
    for(let i=1;i<rings.length;i++){
      const [y1,r1]=profile[i-1],[y2,r2]=profile[i];
      const dy=y2-y1,dr=r2-r1,len=Math.hypot(dy,dr)||1,level=(y1+y2)/2;
      const trim=tool.trims?.find(([bottom,top])=>level>=bottom&&level<=top);
      for(let j=0;j<segments;j++){
        const a=(j+.5)*THREE/segments;
        faces.push({p:[rings[i-1][j],rings[i-1][j+1],rings[i][j+1],rings[i][j]],a,radial:dy/len,ny:-dr/len,inner:i>crown,level,trim,r:(r1+r2)/2});
      }
    }
    // Select the widest and innermost mouth rings rather than drawing every bevel.
    function rim(pick,kind){
      if(pick<0||rims.some(x=>x.i===pick))return;
      rims.push({i:pick,kind,points:rings[pick]});
    }
    const mouth=profile.map(([y,r],i)=>({y,r,i})).filter(({y,r})=>y>=highY-.07&&r>.017);
    if(mouth.length&&!tool.trims?.some(([lo,hi])=>highY>=lo&&highY<=hi)){
      rim(mouth.reduce((best,x)=>x.r>best.r?x:best).i,'mouth');
      const inside=mouth.filter(({i})=>i>crown);
      if(inside.length)rim(inside.reduce((best,x)=>x.r<best.r?x:best).i,'inner');
    }
    if(baseRadius>.25&&tool.id!=='saat-cami'){
      const foot=profile.findIndex(([y,r])=>y<=lowY+.06&&r>=baseRadius*.96);
      rim(foot,'foot');
    }
    if(bore){
      const port=profile.findIndex(([y,r])=>y<=lowY+.035&&r>.015);
      rim(port,'inner');
    }
    return {faces,rims,guides:tool.lines.map(([y,r,label])=>({y,r,label})),highY,lowY,maxRadius};
  }
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const hueWrap=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
  const lightBar=(x,center,width)=>Math.exp(-((x-center)*(x-center))/(width*width));
  const glassColor=(amber,blue,glint)=>{
    const base=amber?[171,101,40]:blue?[132,203,234]:[140,194,224];
    const bright=amber?[255,226,178]:[237,251,255];
    return base.map((n,i)=>Math.round(n+(bright[i]-n)*glint)).join(' ');
  };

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
      // Ground the model without painting over the shared dark studio background.
      const floating=['buret','pipet','dereceli-pipet','damlalik','cam-huni'].includes(tool.id);
      const foot=project([0,baked.lowY,0]);
      const shadowY=clamp(foot.y+(floating?s*.075:4),height*.56,height-12);
      const spread=s*(baked.maxRadius*.96+.2);
      ctx.save();ctx.translate(foot.x,shadowY);ctx.scale(1,.22);
      const contact=ctx.createRadialGradient(0,0,2,0,0,spread);
      contact.addColorStop(0,'rgba(3,10,28,'+(floating?.24:.57)+')');
      contact.addColorStop(.55,'rgba(4,11,29,'+(floating?.15:.27)+')');
      contact.addColorStop(1,'#070d2600');ctx.fillStyle=contact;
      ctx.fillRect(-spread,-spread,spread*2,spread*2);ctx.restore();

      const amber=Boolean(tool.glassTone),matte=academic.checked;
      const surface=baked.faces.map(face=>{
        const p=face.p.map(project);
        const depth=(p[0].depth+p[1].depth+p[2].depth+p[3].depth)/4;
        return {face,p,depth};
      });
      surface.sort((a,b)=>a.depth-b.depth);
      const paintRims=near=>{
        for(const rim of baked.rims){
          const path=rim.points.map(project);
          const center=rim.points[0][1]*sp;
          const strength=rim.kind==='mouth'?.9:rim.kind==='foot'?.62:.54;
          ctx.lineJoin='round';ctx.lineCap='round';
          for(let i=1;i<path.length;i++){
            const p0=path[i-1],p1=path[i];
            if(((p0.depth+p1.depth)*.5>=center)!==near)continue;
            const t=hueWrap((i-.5)*THREE/(path.length-1)+yaw);
            const flare=lightBar(t,-.75,.42)*.28+lightBar(t,1,.32)*.18;
            const tone=glassColor(amber,matte,near?.88:.48);
            ctx.strokeStyle='rgb('+tone+' / '+Math.min(.95,(near?.63:.27)*strength+flare)+')';
            ctx.lineWidth=(rim.kind==='mouth'?2.0:1.21)*clamp(s/128,.65,1.08);
            line([p0,p1]);ctx.stroke();
          }
        }
        ctx.lineCap='butt';ctx.lineJoin='miter';
      };
      function stopcock(){
        const center=[0,-.77,0];
        const joint=(x0,x1,thickness,palette)=>{
          const p0=project([x0,center[1],0]),p1=project([x1,center[1],0]);
          const ux=p1.x-p0.x,uy=p1.y-p0.y,length=Math.hypot(ux,uy)||1,px=-uy/length,py=ux/length;
          const x=(p0.x+p1.x)/2,y=(p0.y+p1.y)/2,t=thickness/2;
          const shade=ctx.createLinearGradient(x-px*t,y-py*t,x+px*t,y+py*t);
          shade.addColorStop(0,palette[0]);shade.addColorStop(.38,palette[1]);shade.addColorStop(1,palette[2]);
          ctx.lineWidth=thickness;ctx.strokeStyle=shade;ctx.lineCap='round';line([p0,p1]);ctx.stroke();
        };
        joint(-.27,.31,Math.max(6,s*.115),['#3c80b1','#b5e2f6','#235779']);
        joint(.28,.34,Math.max(8,s*.151),['#18567c','#82cdf8','#143555']);
        const a=project([.34,-.87,0]),b=project([.34,-.67,0]);
        const g=ctx.createLinearGradient(a.x-5,a.y,a.x+5,a.y);
        g.addColorStop(0,'#2870aa');g.addColorStop(.45,'#8bc9e6');g.addColorStop(1,'#2a5888');
        ctx.strokeStyle=g;ctx.lineWidth=Math.max(5,s*.066);line([a,b]);ctx.stroke();ctx.lineCap='butt';
      }
      if(tool.id==='buret'&&sy>0)stopcock();
      paintRims(false);
      function shade(f,t) {
        const c=Math.cos(t);
        const viewing=Math.abs(f.radial*c*cp+f.ny*sp);
        const fresnel=(1-clamp(viewing,0,1))**2.4;
        // Large bright cards reflect as strips; the far side remains visible through the wall.
        const near=c*cp+(f.level/(Math.max(.25,baked.highY-baked.lowY)))*sp>-.05;
        const hard=near?lightBar(t,-.80,.115):lightBar(t,2.31,.20)*.37;
        const broad=near?lightBar(t,-.69,.34):lightBar(t,-2.47,.47)*.55;
        const second=near?lightBar(t,.89,.17):lightBar(t,-2.10,.20)*.36;
        const body=Math.min(1,Math.abs(f.radial)*.84+.16);
        const inner=f.inner?.62:1;
        const glint=clamp(.14+hard*.64+broad*.32+second*.49+fresnel*.39,0,1);
        let opacity=inner*(.031+.103*fresnel+body*(hard*.22+broad*.14+second*.108));
        if(amber)opacity=clamp(opacity*1.13+.047*body,0,.55);
        if(Math.abs(f.radial)<.38&&f.level<baked.lowY+.13)opacity+=inner*.055;
        if(!near)opacity*=.81;
        let tone=glassColor(amber,matte,glint);
        if(f.trim){
          const [bright,dark]=f.trim.slice(2).map(rgb);
          const blend=clamp(.18+broad*.52+fresnel*.19+second*.11,0,1);
          tone=bright.map((n,i)=>Math.round(dark[i]+(n-dark[i])*blend)).join(' ');
          opacity=f.inner?.45:.96;
        }
        return {tone,opacity,reflection:hard+broad+second+fresnel*.23};
      }
      const cssColor=({tone,opacity})=>'rgb('+tone+' / '+opacity+')';
      for(const {p,face:f} of surface){
        const t=hueWrap(f.a+yaw),color=shade(f,t);
        let fill=cssColor(color);
        // Interpolate the strong reflections across a projected facet to keep
        // the contact highlights smooth without raising the mesh count on phones.
        if(high&&!f.trim&&color.reflection>.17){
          const ax=(p[0].x+p[3].x)/2,ay=(p[0].y+p[3].y)/2;
          const bx=(p[1].x+p[2].x)/2,by=(p[1].y+p[2].y)/2;
          if(Math.abs(ax-bx)+Math.abs(ay-by)>.65){
            const da=Math.PI/76;
            const smooth=ctx.createLinearGradient(ax,ay,bx,by);
            smooth.addColorStop(0,cssColor(shade(f,hueWrap(t-da))));
            smooth.addColorStop(.5,fill);
            smooth.addColorStop(1,cssColor(shade(f,hueWrap(t+da))));
            fill=smooth;
          }
        }
        line(p);ctx.closePath();
        ctx.fillStyle=fill;ctx.fill();
        ctx.strokeStyle='rgb('+color.tone+' / '+Math.min(f.trim?.7:.067,color.opacity*.22)+')';
        ctx.lineWidth=.54;ctx.stroke();
      }
      paintRims(true);
      if(tool.id==='buret'&&sy<=0)stopcock();
      // Graduations occupy a small painted arc on the front of the glass, never a billboard.
      for(const {r,y,label} of (labels.checked?baked.guides:[])){
        const pts=Array.from({length:9},(_,i)=>project(arc(r+.007,y,-.35+i*.088)));
        if(!pts.some(p=>p.depth>project([0,y,0]).depth))continue;
        line(pts);ctx.lineWidth=1.25;ctx.strokeStyle=amber?'#f9dfb7eb':'#e8fbffdc';ctx.stroke();
        const end=project(arc(r+.015,y,.42));
        ctx.font='650 '+Math.round(clamp(s*.076,9,12))+'px system-ui';ctx.textBaseline='middle';ctx.fillStyle=amber?'#f8e2c1':'#dff6ff';
        ctx.fillText(label,end.x+6,end.y);
      }
      if(labels.checked&&tool.lines.length>=3&&['buret','mezur','dereceli-pipet'].includes(tool.id)){
        for(let i=1;i<tool.lines.length;i++)for(let j=1,n=tool.id==='mezur'?(i===1?3:5):5;j<n;j++){
          const [y0,r]=tool.lines[i-1],[y1]=tool.lines[i];
          const y=y0+(y1-y0)*j/n;
          const p0=project(arc(r+.008,y,-.15)),p1=project(arc(r+.008,y,.2));
          if(p1.depth<=project([0,y,0]).depth)continue;
          line([p0,p1]);ctx.lineWidth=.7;ctx.strokeStyle='#e1f5ff9c';ctx.stroke();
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
