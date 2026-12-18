const $=s=>document.querySelector(s), main=$('main'), pages=[...main.children],mobile=matchMedia('(max-width:767px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let index=0;
function update(){
 index=mobile.matches?Math.round(main.scrollLeft/main.clientWidth):pages.filter(x=>x.getBoundingClientRect().top<=1).length-1;
 document.querySelectorAll('nav a').forEach((a,i)=>a.classList.toggle('on',i===index));
 $('.float').hidden=index!==1&&index!==2
}
main.onscroll=window.onscroll=window.onresize=update;update();
function go(n){if(!pages[n])return;pages[n].scrollTop=0;pages[n].scrollIntoView({block:'start',inline:'start'})}
document.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();go(pages.indexOf($(a.hash)))})
onkeydown=e=>{if(mobile.matches&&e.key.startsWith('Arrow')&&['Left','Right'].includes(e.key.slice(5))){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1))}}
if(!reduce){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.animate([{opacity:0,transform:'translateY(32px)'},{opacity:1,transform:'none'}],{duration:800,easing:'ease'});io.unobserve(e.target)}}));document.querySelectorAll('article,header div').forEach(el=>io.observe(el))}
const img=new Image();img.onload=()=>{
 const c=$('canvas'),n=960,ctx=c.getContext('2d'),map=document.createElement('canvas'),m=map.getContext('2d');
 map.width=4096;map.height=2048;m.drawImage(img,0,0);const tex=new Uint32Array(m.getImageData(0,0,4096,2048).data.buffer);
 c.width=c.height=n;const frame=ctx.createImageData(n,n),pixels=new Uint32Array(frame.data.buffer),uv=new Int32Array(n*n);
 // Perspective ray intersections for a camera over 70° S, 20° E.
 let a=-70*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),d=2.9;
 for(let k=0;k<n*n;k++){
 let x=(k%n+.5)*2/n-1,y=1-(Math.floor(k/n)+.5)*2/n,r=x*x+y*y;
 if(r>1){uv[k]=-1;continue}
 let t=(d-Math.sqrt(1-r))/(1+r/(d*d-1)),z=d-t,f=t/Math.sqrt(d*d-1);
 let lat=Math.asin(y*f*ca+z*sa),lon=Math.atan2(x*f,z*ca-y*f*sa);
 uv[k]=Math.min(2047,Math.floor(1024-2048*lat/Math.PI))*4096+((Math.floor(2048+4096*(lon/Math.PI/2+20/360)))&4095)
 }
 function draw(shift){for(let k=0;k<uv.length;k++){let v=uv[k];if(v>=0)pixels[k]=tex[(v&~4095)|((v+shift)&4095)]}
 ctx.putImageData(frame,0,0);ctx.beginPath();ctx.arc(n/2,n*.657,3,0,7);ctx.fillStyle='white';ctx.fill()}
 draw(0);c.className='ready';map.width=112;map.height=112;m.drawImage(c,0,0,112,112);$('i').style.backgroundImage='url('+map.toDataURL()+')';
 if(!reduce){let start=performance.now(),timer;new IntersectionObserver(([e])=>{clearInterval(timer);if(e.isIntersecting)timer=setInterval(()=>draw(Math.round((performance.now()-start)*.04096)),50)}).observe(c)}
};img.src='/en/earth.jpg'
