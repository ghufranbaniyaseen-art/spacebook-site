/* الفضاء على طول الصفحة: نجوم خفيفة وكواكب صغيرة بتتحرك ببطء مع السكرول (parallax)،
   عشان البطل الكحلي يكمّل بالصفحة الفاتحة بدل ما ينقسم الموقع لقسمين.
   كلها ورا المحتوى ومش قابلة للضغط. لو السكربت ما اشتغل، الموقع بيضل عادي. */
(function(){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root=document.documentElement;
  const head=document.querySelector('header.site');
  const setH=()=>root.style.setProperty('--hh',(head?head.offsetHeight:64)+'px');
  setH(); addEventListener('resize',setH);

  /* ---------- النجوم (canvas ثابت ورا كل شي) ---------- */
  const c=document.createElement('canvas'); c.className='cosmos'; c.setAttribute('aria-hidden','true');
  document.body.prepend(c);
  const x=c.getContext('2d');
  const COL=['29,30,78','29,30,78','75,63,114','6,182,212','245,158,11'];
  let W=0,H=0,d=1,stars=[];
  function size(){
    d=1; W=innerWidth; H=innerHeight;   // نقاط خفيفة، دقة 1 كافية وأسرع بكثير
    c.width=W*d; c.height=H*d;
    const n=Math.round(W*H/16000)+18;
    stars=Array.from({length:n},()=>{
      const big=Math.random()<.14;
      return {x:Math.random()*W,y:Math.random()*H*3,z:.12+Math.random()*.45,
        r:big?3.2+Math.random()*3.4:.7+Math.random()*1.1,big,
        c:COL[Math.floor(Math.random()*COL.length)],a:big?.22+Math.random()*.2:.14+Math.random()*.22,p:Math.random()*6.28};
    });
  }
  function sparkle(px,py,r){
    x.beginPath(); x.moveTo(px,py-r);
    x.quadraticCurveTo(px,py,px+r,py); x.quadraticCurveTo(px,py,px,py+r);
    x.quadraticCurveTo(px,py,px-r,py); x.quadraticCurveTo(px,py,px,py-r); x.fill();
  }
  let queued=false;
  const ask=()=>{ if(!queued){queued=true;requestAnimationFrame(draw)} };   // بنرسم بس لما تتحرك الصفحة
  function draw(){
    queued=false;
    x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,W,H);
    const sy=scrollY, span=H*3;
    for(const s of stars){
      let y=(s.y-sy*s.z)%span; if(y<0) y+=span;
      if(y>H+8) continue;
      x.fillStyle=`rgba(${s.c},${s.a})`;
      if(s.big) sparkle(s.x,y,s.r);
      else{x.beginPath();x.arc(s.x,y,s.r,0,6.283);x.fill()}
    }
  }
  size(); let lw=innerWidth; addEventListener('resize',()=>{ if(innerWidth!==lw||Math.abs(innerHeight-H)>150){lw=innerWidth;size()} ask(); });
  addEventListener('scroll',()=>{ask();place()},{passive:true});
  ask();

  /* ---------- الكواكب (بتتعلق بأقسام الصفحة وبتتحرك أبطأ من السكرول) ---------- */
  const NS='http://www.w3.org/2000/svg';
  const box=document.createElement('div'); box.className='orbs'; box.setAttribute('aria-hidden','true');
  box.innerHTML=`<svg width="0" height="0" style="position:absolute"><defs>
    <radialGradient id="obBody" cx="62%" cy="30%" r="80%"><stop offset="0" stop-color="#5a74b8"/><stop offset=".5" stop-color="#2f3778"/><stop offset="1" stop-color="#1d1e4e"/></radialGradient>
    <radialGradient id="obLav" cx="62%" cy="30%" r="80%"><stop offset="0" stop-color="#e6defa"/><stop offset=".55" stop-color="#a596d6"/><stop offset="1" stop-color="#4b3f72"/></radialGradient>
    <radialGradient id="obCyan" cx="62%" cy="30%" r="80%"><stop offset="0" stop-color="#d4f6fc"/><stop offset=".55" stop-color="#5cc9e0"/><stop offset="1" stop-color="#1f6f8f"/></radialGradient>
    <linearGradient id="obRing" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8b6fd6" stop-opacity=".15"/><stop offset=".5" stop-color="#06b6d4" stop-opacity=".8"/><stop offset="1" stop-color="#8b6fd6" stop-opacity=".15"/></linearGradient>
    <linearGradient id="obPg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d6e2fb"/></linearGradient>
  </defs></svg>`;
  const ringed=(fill)=>`<svg viewBox="0 0 200 200"><g transform="rotate(-16 100 100)"><path d="M18 100a82 19 0 0 1 164 0" fill="none" stroke="url(#obRing)" stroke-width="2.4" opacity=".7"/></g>
    <circle cx="100" cy="100" r="46" fill="url(#${fill})"/><g transform="rotate(-16 100 100)"><path d="M182 100a82 19 0 0 1-164 0" fill="none" stroke="url(#obRing)" stroke-width="2.4"/></g></svg>`;
  const moon=(fill)=>`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="url(#${fill})"/><circle cx="50" cy="50" r="39" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1"/></svg>`;
  const orbit=`<svg viewBox="0 0 300 160"><path id="obPath" d="M10 80a140 60 0 1 0 280 0a140 60 0 1 0-280 0" fill="none" stroke="#4b3f72" stroke-opacity=".22" stroke-dasharray="2 7"/>
    <g><g transform="translate(-15 -10) scale(.26)"><path d="M3 22 60 31v52L3 73Z M117 22 60 31v52l57-10Z" fill="#06b6d4"/><path d="M9 14q26-7 51 10v50Q35 60 9 65Z M111 14q-26-7-51 10v50q25-14 51-9Z" fill="url(#obPg)"/></g>
    ${reduce?'':'<animateMotion dur="30s" repeatCount="indefinite"><mpath href="#obPath"/></animateMotion>'}</g></svg>`;
  // anchor: القسم اللي بيتعلق فيه الكوكب، dy: بعده عن أول القسم، side: يمين/يسار، k: سرعة البارالاكس
  // f: نوع الطفو (حركة CSS خفيفة على كرت الشاشة، ما بتكلّف إشي)
  const ORBS=[
    {html:ringed('obBody'),anchor:'#books',dy:-40,side:'right',sideM:'left',off:-.32,w:200,k:.16,f:'a'},
    {html:moon('obCyan'),anchor:'#books',dy:640,side:'left',off:-.35,w:70,k:.1,f:'b'},
    {html:moon('obCyan'),anchor:'#books',dy:980,side:'right',off:.08,w:26,k:.3,f:'c'},
    {html:ringed('obLav'),anchor:'#books',dy:1500,side:'left',off:-.4,w:170,k:.2,f:'a'},
    {html:ringed('obCyan'),anchor:'#books',dy:1950,side:'right',off:-.25,w:120,k:.24,f:'b'},
    {html:moon('obLav'),anchor:'#books',dy:2400,side:'right',off:-.3,w:54,k:.12,f:'c'},
    {html:moon('obCyan'),anchor:'#books',dy:2900,side:'left',off:.1,w:22,k:.32,f:'b'},
    // الكوكب الأزرق الكبير عند «أدوات تساعدك» + قمرين صغار حواليه
    {html:ringed('obCyan'),anchor:'#tools',dy:-120,side:'right',off:-.3,w:340,k:.18,f:'a',big:1},
    {html:moon('obCyan'),anchor:'#tools',dy:-150,side:'right',off:.95,w:30,k:.34,f:'c'},
    {html:moon('obLav'),anchor:'#tools',dy:380,side:'left',off:-.2,w:60,k:.12,f:'b'},
    {html:ringed('obCyan'),anchor:'#tools',dy:820,side:'left',off:-.35,w:150,k:.2,f:'a'},
    {html:orbit,anchor:'footer.site',dy:-150,side:'left',off:-.12,w:300,k:.08},
  ];
  const els=ORBS.map(o=>{const e=document.createElement('div'); e.className='orb'+(o.f&&!reduce?' fl-'+o.f:''); e.innerHTML=o.html; box.appendChild(e); return e});
  document.body.prepend(box);

  let tops=[];
  function measure(){
    const bt=document.body.getBoundingClientRect().top;
    const small=innerWidth<760;
    tops=ORBS.map((o,i)=>{
      const a=document.querySelector(o.anchor); if(!a) return null;
      const w=small?o.w*(o.big?.72:.6):o.w, side=small&&o.sideM?o.sideM:o.side;
      const e=els[i]; e.style.width=w+'px';
      e.style.left=side==='left'?(w*o.off)+'px':'auto';
      e.style.right=side==='right'?(w*o.off)+'px':'auto';
      const top=a.getBoundingClientRect().top-bt+o.dy*(small?.8:1);
      e.style.top=top+'px';
      return top;
    });
    place();
  }
  function place(){
    if(reduce) return;
    const mid=scrollY+innerHeight/2;
    tops.forEach((t,i)=>{ if(t==null) return; els[i].style.transform=`translate3d(0,${((mid-t)*-ORBS[i].k).toFixed(1)}px,0)`; });
  }
  // الكتب بتتحمّل بعدين وبتغيّر طول الصفحة، فبنعيد القياس كل ما يتغيّر
  new ResizeObserver(()=>measure()).observe(document.body);
  addEventListener('load',measure);
  measure();
})();
