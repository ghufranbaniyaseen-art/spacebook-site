/* حركة ناعمة: الأقسام بتطلع بهدوء وإنت نازل. لو السكربت ما اشتغل، كل شي بيضل ظاهر عادي. */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const SEL='#books .section-title,#books .section-sub,#books .search-bar,#books .books-toolbar,#books .lang-tabs,.tools-head,.tool-ico,footer.site h3,footer.site .socials,footer.site .foot-brand';
  const pending=new Set();
  let queued=false;
  const check=()=>{
    queued=false;
    const lim=innerHeight*1.02;   // بيبلش يطلع قبل ما يوصل بشوي
    for(const el of pending){
      const r=el.getBoundingClientRect();
      if(r.top<lim&&r.bottom>0){el.classList.add('in');pending.delete(el)}
    }
  };
  const ask=()=>{if(!queued){queued=true;requestAnimationFrame(check)}};
  document.querySelectorAll(SEL).forEach((el,i)=>{
    // اللي ظاهر أصلاً على الشاشة ما بنخبّيه
    if(el.getBoundingClientRect().top<innerHeight) return;
    el.classList.add('rv');
    if(el.classList.contains('tool-ico')) el.style.transitionDelay=(([...el.parentNode.children].indexOf(el))*35)+'ms';
    pending.add(el);
  });
  addEventListener('scroll',ask,{passive:true});
  addEventListener('resize',ask);
  ask();
})();
