/* البطل الثلاثي الأبعاد: صف كتب حقيقية من المكتبة، بتطلع لما يمرّ الماوس، والضغط بيفتح الكتاب.
   لو WebGL أو الكتب ما اشتغلت، النص والأزرار بيضلوا شغالين عادي. */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const hero=document.querySelector('.hero3d');
if(hero) init();

async function init(){
  const canvas=hero.querySelector('canvas.books');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse=matchMedia('(pointer: coarse)').matches;
  hero.classList.add('ready');
  stars(hero.querySelector('canvas.stars'),reduce);

  let renderer;
  try{ renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'}); }
  catch(e){ canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));   // دقة كاملة للأغلفة (الرسم بيوقف لما الكتب واقفة، فما بتثقّل)
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  renderer.outputColorSpace=THREE.SRGBColorSpace;

  const scene=new THREE.Scene();
  const pmrem=new THREE.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;
  scene.environmentIntensity=.55;
  const key=new THREE.DirectionalLight(0xfff3e4,2.4); key.position.set(-4,6,6); scene.add(key);
  const rim=new THREE.DirectionalLight(0x9fc4ff,1.3); rim.position.set(6,3,-4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff,.12));

  const camera=new THREE.PerspectiveCamera(26,1,.1,100);
  const arc=new THREE.Group(); scene.add(arc);
  const narrow=coarse||innerWidth<760;
  const SIDE=narrow?5.6:5.4;                       // كم كتاب بيبيّن على كل جهة
  const xAt=narrow?a=>.55*a-.03*a*a:a=>.62*a-.045*a*a;                      // بعد الكتاب عن النص (بيقرب أكثر كل ما نبعد)
  const SPAN=2*xAt(SIDE)+.4;
  function resize(){
    const w=hero.clientWidth,h=hero.clientHeight;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    // المساحة المتاحة: من تحت الأزرار لآخر البطل
    const hr=hero.getBoundingClientRect(), copy=hero.querySelector('.cta')||hero.querySelector('.copy');
    const top=copy?copy.getBoundingClientRect().bottom-hr.top+(w<760?14:44):h*.62;
    // آخر البطل أو آخر الشاشة (الأقرب)، عشان الكتاب اللي بالنص ما ينقص من تحت على التلفون
    const bottom=Math.min(h,Math.max(innerHeight,w<760?0:700)-(hr.top+scrollY)-6);
    const avail=Math.max(bottom-top,120);
    // كم بكسل لكل وحدة (الكتاب بالنص طوله 1.5 وحدة)، بحيث القوس يعبّي العرض والكتاب يوسع بالمساحة
    const ppu=Math.min(w*(w<760?1.1:.66)/SPAN, avail*(w<760?.84:.94)/1.5, w<760?1e9:300/1.5);   // على الشاشات الكبيرة الكتاب اللي بالنص ما بيزيد عن 300 بكسل
    const visH=h/ppu, D=visH/2/Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
    camera.position.set(0,0,D); camera.lookAt(0,0,0);
    camera.near=.1; camera.far=D+20; camera.updateProjectionMatrix();
    arc.position.set(0,(h/2-(top+avail*.5))/ppu,0);
  }
  resize(); addEventListener('resize',resize);
  // السكربت صار يبلش بدري، فبنعيد الحساب لما تخلص الخطوط والصفحة (مكان الأزرار ممكن يتغيّر)
  addEventListener('load',resize); document.fonts&&document.fonts.ready.then(resize);
  const cta=hero.querySelector('.cta'); if(cta&&window.ResizeObserver) new ResizeObserver(()=>resize()).observe(cta);

  function pageTex(horizontal){
    const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d');
    x.fillStyle='#efe7d6'; x.fillRect(0,0,256,256);
    for(let i=0;i<256;i+=2){x.fillStyle=`rgba(90,64,36,${.05+Math.random()*.12})`; horizontal?x.fillRect(0,i,256,1):x.fillRect(i,0,1,256)}
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
  }
  const pageH=new THREE.MeshStandardMaterial({map:pageTex(true),roughness:.9});
  const pageV=new THREE.MeshStandardMaterial({map:pageTex(false),roughness:.9});
  const geo=new THREE.BoxGeometry(1,1.5,.2);
  const N=narrow?22:22;
  const maxAniso=renderer.capabilities.getMaxAnisotropy();

  function loadCover(url){
    return new Promise(res=>{
      const im=new Image(); im.crossOrigin='anonymous';
      im.onload=()=>{
        let col=new THREE.Color(0x2a2550);
        try{
          const c=document.createElement('canvas'); c.width=c.height=6; const x=c.getContext('2d');
          x.drawImage(im,im.naturalWidth*.25,im.naturalHeight*.2,im.naturalWidth*.5,im.naturalHeight*.6,0,0,6,6);
          const d=x.getImageData(0,0,6,6).data; let r=0,g=0,b=0;
          for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}
          const n=d.length/4; col=new THREE.Color().setRGB(r/n/255,g/n/255,b/n/255,THREE.SRGBColorSpace);
        }catch(e){}
        const t=new THREE.Texture(im); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=maxAniso;
        const a=im.naturalWidth/im.naturalHeight, target=2/3;
        if(Math.abs(a-.8)<.02){t.repeat.set(.58,.704); t.offset.set(.21,.148)}   // أغلفة المكتبة: الكتاب بنص صورة 4:5
        else if(a>target){t.repeat.set(target/a,1); t.offset.set((1-target/a)/2,0)}
        else{t.repeat.set(1,a/target); t.offset.set(0,(1-a/target)/2)}
        t.needsUpdate=true; res({t,col});
      };
      im.onerror=()=>res(null);
      setTimeout(()=>res(null),5000);   // غلاف بطيء ما بيأخّر الصف كله
      im.src=url+(coarse?'=w480':'=w640');   // أغلفة أوضح (الكتاب بياخد بس نص الصورة)
    });
  }

  const books=[];
  function addBook(i,cover,id,start){
    const spine=cover.col.clone().multiplyScalar(.62);
    const mats=[
      pageH,
      new THREE.MeshStandardMaterial({color:spine,roughness:.5}),
      pageV,pageV,
      coarse?new THREE.MeshStandardMaterial({map:cover.t,roughness:.38}):new THREE.MeshPhysicalMaterial({map:cover.t,roughness:.42,clearcoat:.55,clearcoatRoughness:.35}),
      new THREE.MeshStandardMaterial({color:spine,roughness:.6})
    ];
    const mesh=new THREE.Mesh(geo,mats);
    const g=new THREE.Group();
    g.add(mesh); arc.add(g);
    const b={mesh,g,y:-3,v:0,i,id,start};
    mesh.position.y=-3; mesh.userData.book=b;
    books.push(b);
  }

  const ptr={x:-1e4,y:-1e4,in:false,last:0};
  addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(); ptr.x=e.clientX-r.left; ptr.y=e.clientY-r.top; ptr.in=ptr.y>=0&&ptr.y<=r.height; ptr.last=performance.now()},{passive:true});
  document.addEventListener('pointerleave',()=>ptr.in=false);
  addEventListener('blur',()=>ptr.in=false);

  let hov=null;
  const ray=new THREE.Raycaster(), ndc=new THREE.Vector2();
  function pick(cx,cy){
    const r=hero.getBoundingClientRect(); if(cy<r.top||cy>r.bottom) return null;
    ndc.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);
    ray.setFromCamera(ndc,camera);
    const hit=ray.intersectObjects(books.filter(b=>b.g.visible).map(b=>b.mesh),false)[0];
    return hit?hit.object.userData.book:null;
  }
  hero.addEventListener('click',e=>{
    if(e.target.closest('a,button,.banner')) return;
    const b=pick(e.clientX,e.clientY); if(!b) return;
    if(typeof window.openBook==='function') window.openBook(b.id);
    else location.href='index.html?book='+encodeURIComponent(b.id);
  });
  hero.addEventListener('pointermove',e=>{
    if(e.target.closest('a,button,.banner')) return;
    hov=pick(e.clientX,e.clientY); hero.style.cursor=hov?'pointer':'';
  },{passive:true});

  const K=70,C=12.5;
  let t0=performance.now(), last=t0, visible=true, drawn=-1;
  new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(hero);
  // الدوران: كل 3.4 ثانية القوس بيلف كتاب واحد بنعومة (0.9 ثانية)، وبين اللفات الرسم بيوقف
  let off=0, from=0, to=0, turnAt=-1;
  const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
  hero.addEventListener('pointerleave',()=>hov=null);

  function frame(now){
    requestAnimationFrame(frame);
    if(!visible||document.hidden){last=now;return}
    const dt=Math.min((now-last)/1000,.05); last=now;
    const t=(now-t0)/1000;
    let moving=false;
    if(!reduce&&t>2.6){
      if(turnAt<0||(t-turnAt>3.4&&!hov)){turnAt=t;from=off;to=Math.round(off)+1}
      const u=Math.min((t-turnAt)/.9,1); off=from+(to-from)*ease(u); if(u<1) moving=true;
    }
    for(const b of books){
      // قوس: الكتاب اللي بالنص أكبر ولقدّام، واللي حواليه بيصغروا وبيرجعوا لورا وبيلفوا شوي للنص
      let r=((b.i-off)%N+N)%N; if(r>N/2) r-=N;
      const a=Math.abs(r), sg=Math.sign(r), g=b.g;
      g.visible=a<SIDE+.5;
      const sc=Math.max(.12,1-(narrow?.1:.15)*a);   // على التلفون بيصغروا أبطأ عشان يعبّوا لآخر الشاشة
      g.scale.setScalar(sc);
      g.position.set(-sg*xAt(Math.min(a,SIDE+.5)),-.05*a*a*.2,-.4*a);
      g.rotation.y=sg*Math.min(a,1.2)*.3;
      const started=reduce||t>b.start;
      const target=started?(b===hov?.16:0):-3, h=dt/4;
      for(let k=0;k<4;k++){ b.v+=((target-b.y)*K-b.v*C)*h; b.y+=b.v*h; }
      if(reduce&&started){b.y=target;b.v=0}
      b.mesh.position.y=b.y; b.mesh.rotation.x=-b.v*.01;
      if(Math.abs(b.v)>.002||Math.abs(target-b.y)>.002) moving=true;
    }
    if(moving||books.length!==drawn){drawn=books.length;renderer.render(scene,camera)}   // ما في حركة؟ ما بنرسم
  }

  let list=[];
  try{ list=(await (await fetch('/api/books')).json()).books||[]; }catch(e){}
  list=list.filter(b=>b.cover&&b.status==='متوفر'&&b.cover.includes('lh3.googleusercontent.com'))
    .sort((a,b)=>(+b.ratings||0)-(+a.ratings||0)).slice(0,90);
  // كل مرة بتفتحي الموقع بيطلع خليط جديد من أحسن الكتب
  for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  list=list.slice(0,N+6);
  if(!list.length){canvas.remove();return}
  const order=list;
  // كل كتاب بيطلع أول ما يوصل غلافه (ما بنستنى الكل)، والغلاف اللي ما بيوصل بياخد مكانه كتاب احتياطي
  const slots=order.slice(0,N), spare=order.slice(N);
  t0=performance.now(); last=t0;
  requestAnimationFrame(frame);
  const fill=(i,b)=>{ if(!b) return; loadCover(b.cover).then(c=>{
    if(!c) return fill(i,spare.shift());
    const now=(performance.now()-t0)/1000;
    const d=Math.min(i,N-i);
    addBook(i,c,b.id,Math.max(now+.02,.1+d*.07));
  }); };
  slots.forEach((b,i)=>fill(i,b));
}

function stars(sc,reduce){
  // النجوم بتنرسم مرة وحدة بس، والوميض بالـ CSS (أخف بكثير من إعادة الرسم كل فريم)
  if(!sc) return;
  const sx=sc.getContext('2d');
  function draw(){
    const d=Math.min(devicePixelRatio,1.5); sc.width=sc.clientWidth*d; sc.height=sc.clientHeight*d;
    const n=Math.round(sc.width*sc.height/9000/d);
    sx.fillStyle='#fff';
    for(let i=0;i<n;i++){sx.globalAlpha=Math.random()*.6+.15;sx.beginPath();sx.arc(Math.random()*sc.width,Math.random()*sc.height*.8,(Math.random()*1.1+.2)*d,0,6.283);sx.fill()}
  }
  draw(); let w=innerWidth; addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;draw()}});
}
