/* THOMAS site v3: shared script for the sub-pages (menu, reveal, lightbox, inquiry form) */
(function(){
  var d=document,root=d.documentElement,rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id){return d.getElementById(id)}
  function all(s,c){return [].slice.call((c||d).querySelectorAll(s))}
  if('IntersectionObserver' in window&&!rm){
    root.classList.add('js');
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -6% 0px'});
    all('.rv,.bars').forEach(function(el){io.observe(el)});
    window.addEventListener('load',function(){setTimeout(function(){all('.rv').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight*1.2)el.classList.add('in')})},400)});
    setTimeout(function(){all('.rv:not(.in),.bars:not(.in)').forEach(function(el){el.classList.add('in')})},9000);
  }
  var nav=$('nav'),mt=$('menuToggle');
  if(nav&&mt){mt.addEventListener('click',function(){var o=nav.classList.toggle('open');mt.setAttribute('aria-expanded',o?'true':'false')});
    all('#sheet a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');mt.setAttribute('aria-expanded','false')})})}
  all('.mq-track[data-double]').forEach(function(t){if(!rm)t.innerHTML+=t.innerHTML});
  /* lightbox: every [data-lb] container is one set of [data-full] buttons */
  var lb=$('lb');
  if(lb){var lbi=$('lbImg'),lbc=$('lbCap'),set=[],li=0;
    function lbShow(i){li=(i+set.length)%set.length;lbi.src=set[li].src;lbi.alt=set[li].cap;lbc.textContent=set[li].cap;var many=set.length>1;$('lbPrev').style.display=$('lbNext').style.display=many?'':'none'}
    function lbClose(){lb.classList.remove('open');d.body.style.overflow='';lbi.src=''}
    all('[data-lb]').forEach(function(box){var bs=all('[data-full]',box),s=bs.map(function(b){return{src:b.getAttribute('data-full'),cap:b.getAttribute('data-cap')||''}});
      bs.forEach(function(b,i){b.addEventListener('click',function(e){e.preventDefault();set=s;lbShow(i);lb.classList.add('open');d.body.style.overflow='hidden'})})});
    $('lbClose').addEventListener('click',lbClose);$('lbPrev').addEventListener('click',function(e){e.stopPropagation();lbShow(li-1)});$('lbNext').addEventListener('click',function(e){e.stopPropagation();lbShow(li+1)});
    lb.addEventListener('click',function(e){if(e.target===lb)lbClose()});
    d.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')lbClose();if(e.key==='ArrowRight')lbShow(li+1);if(e.key==='ArrowLeft')lbShow(li-1)});
  }
})();
