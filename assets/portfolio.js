(()=>{
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q)),mobile=matchMedia('(max-width:831px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const chapters=all('.chapter'),stage=$('.stage'),nav=all('.site-nav a[href^="#"]'),targets=nav.map(a=>$(a.hash))
let rising=false,lastY=scrollY;let previous=-1,frame,header
const progress=$('#progress'),dock=$('#dock'),up=$('#up')
const groups=[all('.layer'),all('.rail li'),chapters]
const railLinks=all('.rail a')
let lastSection,controls
function measure(){controls=all('main a,main button,main summary,main input,footer a');header=innerHeight<=500?0:$('.site-header').offsetHeight;document.documentElement.style.setProperty('--header',header+'px');update()}
function update(){
frame=0;let top=scrollY,total=document.documentElement.scrollHeight-innerHeight
if(Math.abs(top-lastY)>4){rising=top<lastY;lastY=top}
const narrow=mobile.matches
const showUp=top>innerHeight&&(!narrow||rising)
const blocked=narrow&&showUp&&controls.some(node=>{
 const r=node.getBoundingClientRect()
 return r.width&&r.bottom>innerHeight-76&&r.top<innerHeight&&r.right>innerWidth-64&&r.left<innerWidth
})
const line=Math.max(innerHeight*.46,header+135)
const active=els=>els.reduce((j,el,i)=>el&&el.getBoundingClientRect().top<=line?i:j,-1)
const n=stage?Math.max(0,active(chapters)):-1
const compact=stage&&narrow&&chapters[0].getBoundingClientRect().top<header+40
const current=active(targets)
// Finish layout reads before changing styles or navigation state.
progress.style.transform='scaleX('+Math.min(1,top/Math.max(1,total))+')'
const hide=(!showUp||blocked)&&document.activeElement!==up
if(up.hidden!==hide)up.hidden=hide
dock.classList.toggle('stowed',narrow&&top>30)
if(stage){
 if(n!==previous){previous=n;for(const group of groups)group.forEach((el,i)=>el.classList.toggle('on',i===n));railLinks.forEach((el,i)=>i===n?el.setAttribute('aria-current','step'):el.removeAttribute('aria-current'))}
 stage.classList.toggle('compact',compact)
}
if(current!==lastSection){
 lastSection=current
 nav.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
}
measure();addEventListener('resize',measure);addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(update)},{passive:true})
let timer
function note(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',4000)}
const base=document.querySelector('link[rel=canonical]').href
const fallback=$('#copyBox')
async function shareItem(hash,title){
 const slug=hash.slice(1).split(':')[0]
 const url=new URL(Object.hasOwn(guides,slug)?slug+'.html':hash,base).href
 try{if(navigator.share){await navigator.share({title,url});return}
 await navigator.clipboard.writeText(url);if($("#reader").open){$("#readerShare").textContent="Copied";setTimeout(()=>$("#readerShare").textContent="Share ↗",1700)}note('Link copied');return}
 catch(err){if(err.name==='AbortError')return}
 fallback.querySelector('input').value=url;fallback.showModal();fallback.querySelector('input').select()
}
all('[data-share]').forEach(el=>el.onclick=()=>shareItem(el.dataset.share,el.closest('article,.case')?.querySelector('h3')?.textContent||'Technology guide'))
all('[data-filter]').forEach(btn=>btn.onclick=()=>{
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
 all('[data-cat]').forEach(card=>card.hidden=btn.dataset.filter!=='all'&&card.dataset.cat!==btn.dataset.filter)
})
$('#print')?.addEventListener('click',()=>print())
const track=$('.track')
if(track){function move(n){track.scrollBy({left:n*(track.children[1].offsetLeft-track.children[0].offsetLeft),behavior:reduce?'instant':'smooth'})}
all('[data-dir]').forEach(b=>b.onclick=()=>move(+b.dataset.dir));track.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}}
if(!reduce && 'IntersectionObserver' in window){
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');reveal.unobserve(e.target)}}),{threshold:.06})
all('.case, .section>h2,.topic').forEach(el=>reveal.observe(el))
}
const titles={"aws-guide":"Inside AWS infrastructure","oci-guide":"Inside Oracle Cloud Infrastructure","aws-vs-oci":"AWS vs. OCI | An operator’s guide","leadership":"What impressed me at Amazon!","cooling":"What changes when cooling reaches the chip?","moonshot-reflection":"Are we rewarding our best employees with more work?","ai-rack":"What’s inside a modern AI rack?","privacy":"Privacy and independence","behind-cloud":"Behind the Cloud: The Heart of Data Center Operations","astrologers-openai":"What Are Astrologers Doing in the OpenAI Office?!","singularity":"Are You Ready for Singularity?!","ai-designs-infrastructure":"When AI Starts Designing Its Own Infrastructure","ai-on-your-laptop":"Is the Future of AI Running on Your Laptop?","datacenters-to-ai-factories":"From Datacenters to AI Factories"};const guides={"aws-guide":true,"oci-guide":true,"aws-vs-oci":true,"leadership":true,"cooling":true,"moonshot-reflection":true,"ai-rack":true,"privacy":true,"behind-cloud":true,"astrologers-openai":true,"singularity":true,"ai-designs-infrastructure":true,"ai-on-your-laptop":true,"datacenters-to-ai-factories":true};
{const strip=document.querySelector('#projects .project-grid'),cards=[...strip.children]
strip.tabIndex=0;strip.setAttribute('role','region');strip.setAttribute('aria-label','Selected projects');strip.setAttribute('aria-roledescription','carousel')
function step(){return cards[1].offsetLeft-cards[0].offsetLeft}
function current(){return Math.round(strip.scrollLeft/step())}
function last(){return Math.round((strip.scrollWidth-strip.clientWidth)/step())}
const slider=document.getElementById('slideBar');slider.oninput=()=>{strip.scrollTo({left:Number(slider.value)*step(),behavior:'instant'});status()}
function status(){let n=current();slider.max=last();slider.value=n;document.querySelector('#position').textContent=(n+1)+(last()===4?'–'+(n+2):'')+' of 6'}
function slide(dir){let n=current()+dir;strip.scrollTo({left:(n<0?last():n>last()?0:n)*step(),behavior:reduce?'instant':'smooth'});if(reduce)status()}
strip.onscroll=status;addEventListener('resize',status);status()
document.querySelector('#prev').onclick=()=>slide(-1);document.querySelector('#next').onclick=()=>slide(1)
strip.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();slide(e.key==='ArrowRight'?1:-1)}}
const reader=$('#reader'),pane=reader.querySelector('iframe'),label=reader.querySelector('span')
let backY=0,backHash='',section='',key='',opener
function dialogSafe(){return document.getElementById('intro')?.open}
let countedArticle=''
const articleKeys=new Set(all('#reflections a[data-reader]').map(a=>a.dataset.reader))
function recordOpen(doc){
 if(!window.spOptIn?.())return
 if(!reader.open || !articleKeys.has(key) || countedArticle===key || doc.URL!==new URL(key+'.html',location.href).href || !doc.querySelector('h1'))return
 const endpoint=document.querySelector('meta[name="view-endpoint"]')?.content
 if(!endpoint || location.origin!=='https://srikanthparameshwar.github.io')return
 countedArticle=key
 fetch(new URL('/opens/'+encodeURIComponent(key),endpoint),{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true}).catch(()=>{})
}
function route(){
 [key,section]=location.hash.slice(1).split(':')
 if(!reader.open || countedArticle!==key)countedArticle=''
 if(Object.hasOwn(guides,key)){
 if(dialogSafe())document.getElementById('intro').close();if(!reader.open){opener=document.activeElement;backY=scrollY;document.documentElement.style.overflow='hidden';reader.showModal()}
 label.textContent=pane.title=titles[key];reader.setAttribute("aria-label",titles[key])
 $('#readerShare').onclick=()=>shareItem('#'+key,titles[key])
 if(guides[key]===true)pane.src=key+'.html'
 else pane.srcdoc=guides[key]
 return}
 if(reader.open){reader.close();document.documentElement.style.overflow='';opener?.focus({preventScroll:true});if(location.hash===backHash){window.scrollTo({top:backY,behavior:"instant"});return}else document.getElementById(key)?.scrollIntoView()}
 backHash=location.hash
 const i=cards.findIndex(c=>c.id===key)
 if(i>=0){strip.scrollLeft=i*step();$('#projects').scrollIntoView({behavior:'instant'})}
}
function exitReader(target){let hash=target||backHash
 try{history.replaceState(null,'',location.href.split('#')[0]+hash);route()}catch{location.hash=hash;route()}}
reader.oncancel=e=>{e.preventDefault();exitReader()}
$('#return').onclick=()=>exitReader()
pane.onload=()=>{
 let d=pane.contentDocument;if(!d||!reader.open)return
 if(document.prerendering)document.addEventListener("prerenderingchange",()=>recordOpen(d),{once:true});else recordOpen(d)
 d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();exitReader()}})
 d.addEventListener('click',e=>{
 if(e.target.closest('#print')){pane.contentWindow.print();return}
 if(e.target.closest('[data-share]')){shareItem('#'+key,titles[key]);return}
 const a=e.target.closest('a'),href=a?.getAttribute('href');if(!href)return
 e.preventDefault()
 if(href.startsWith('#'))d.getElementById(href.slice(1))?.scrollIntoView()
 else if(href.startsWith('index.html'))exitReader(href.endsWith('#meet')?'#meet':'')
 else if(href.startsWith('https:'))window.open(href,'_blank','noopener,noreferrer')
 else if(Object.hasOwn(guides,href.split('.')[0]))location.hash=href.replace('.html#',':').replace('.html','')
 })
 if(section)d.getElementById(section)?.scrollIntoView()
}
all('a[data-reader]').forEach(a=>a.onclick=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();location.hash=a.dataset.reader}})
addEventListener('hashchange',route);route()}

let countedHome=false
const entryPage=location.hash.slice(1).split(':')[0]
window.addEventListener('sp-analytics-enabled',()=>{if(!document.prerendering)countHome()})
async function countHome(){
 if(!window.spOptIn?.()||countedHome||Object.hasOwn(guides,entryPage))return
 countedHome=true
 const badge=document.getElementById('viewTotal')
 const endpoint=document.querySelector('meta[name="view-endpoint"]')?.content
 if(!badge||!endpoint||!/^https?:$/.test(location.protocol))return
 const requested=location.hash.slice(1).split(':')[0]
 if(Object.hasOwn(guides,requested))return
 try{
 const url=new URL(endpoint,location.href)
 if(url.origin!==location.origin&&url.protocol!=='https:')return
 const res=await fetch(url,{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(5000)})
 if(!res.ok)return
 const n=await res.json()
 if(!Number.isSafeInteger(n)||n<1)return
 const value=badge.querySelector('b')
 badge.querySelector('span').textContent=n===1?'page view':'page views'
 value.textContent=n.toLocaleString('en-US')
 badge.hidden=false
 if(!reduce&&badge.animate)badge.animate([{opacity:1,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:380})
 }catch{}
}
if(document.prerendering)document.addEventListener('prerenderingchange',countHome,{once:true});else countHome()

const dialog=$('#intro')
if(!dialog)return
let show=!Object.hasOwn(guides,location.hash.slice(1).split(":")[0]),want=true

const button=document.querySelector('#sound'),AC=window.AudioContext||window.webkitAudioContext
if(!AC){button.hidden=true;document.querySelector('#introSound').hidden=true}
button.hidden=!AC
let ctx,master,chordTimer,bar=0
function score(bar,play){
const b=60/108, c=[[38,57,62,66,76],[33,57,61,64,71],[35,54,59,62,73],[31,55,59,62,69]][bar%4]
const hit=(n,t,d,a,k=0)=>play(440*2**((n-69)/12),t*b,d*b,a,k)
c.slice(1).forEach((n,i)=>hit(n,i*.06,4.4,.035,1))
;[0,1.5,2,3.5].forEach((t,i)=>hit(c[0]+(i===3?12:0),t,.74,.13))
;[1,3,2,4,3,2,1,3].forEach((i,j)=>hit(c[i]+(j===6?12:0),j/2,.84,j%2?.047:.08))
;[0,2,3.5].forEach(t=>hit(33,t,.35,.18,2))
;[1,3].forEach(t=>[740,1040,1510,2170,2830].forEach((n,i)=>play(n,t*b+i*.002,.092,.016,3)))
;[.5,1.5,2.5,3.5].forEach(t=>[5400,6620,7960].forEach(n=>play(n,t*b,.055,.009,3)))
}
function chord(){
const start=Math.max(ctx.currentTime+.025,chord.next||0)
chord.next=start+240/108
score(bar++,(f,at,d,a,k)=>{
const o=ctx.createOscillator(),g=ctx.createGain(),t=start+at
o.type=k===3?'triangle':'sine'
o.frequency.setValueAtTime(f,t)
if(k===2)o.frequency.exponentialRampToValueAtTime(49,t+.11)
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+(k===1?.23:.006));g.gain.exponentialRampToValueAtTime(.0001,t+d)
o.connect(g).connect(master);o.start(t);o.stop(t+d+.01)
})
}

function sync(){
let playing=!!(ctx&&ctx.state==='running'&&want&&!document.hidden)
for(let button of [document.querySelector('#sound'),document.querySelector('#introSound')]){button.setAttribute('aria-pressed',String(playing));button.textContent=playing?'♫ Sound on':want?'♫ Start sound':'♫ Sound off'}
if(playing&&document.querySelector('.hint'))document.querySelector('.hint').textContent='Prefer silence? Turn sound off ↑';if(playing&&!chordTimer){chord();chordTimer=setInterval(chord,240000/108)}
if(!playing){clearInterval(chordTimer);chordTimer=null}
}
function start(manual){
if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=.32;master.connect(ctx.destination);ctx.onstatechange=sync}
if(manual)ctx.resume().then(sync).catch(sync);sync()
}
button.onclick=()=>{want=button.getAttribute('aria-pressed')!=='true';
if(want)start(true);else{ctx?.suspend();sync()}}
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend();else if(want)ctx.resume();sync()})

document.addEventListener('click',e=>{if(e.detail>0)unlockClick(e)},true)
function unlockClick(e){if(AC&&want&&!document.hidden&&ctx?.state!=='running'&&!e.target.closest('#sound,#introSound,#analyticsPanel'))start(true)}
const btn=button;document.querySelector('#introSound').onclick=button.onclick;sync()
function welcome(){
measure()
if(want&&AC)setTimeout(()=>{if(!want)return;const h=document.createElement('div');h.className='hint';const r=btn.getBoundingClientRect();h.style.top=r.bottom+7+'px';h.style.right=Math.max(6,innerWidth-r.right)+'px';h.textContent=btn.getAttribute('aria-pressed')==='false'?'Click or tap for music ↑':'Prefer silence? Turn sound off ↑';document.querySelector("header").append(h);setTimeout(()=>h.remove(),5000)},350)
if(!reduce&&!location.hash)all('.metrics strong').forEach(el=>{let label=el.textContent,n=+label.replace(/\D/g,''),start=performance.now();el.parentElement.setAttribute('aria-label',el.parentElement.innerText);function tick(t){let k=Math.max(0,Math.min(1,(t-start)/950));el.textContent=label.replace(/[\d,]+/,Math.round(n*(1-(1-k)**3)).toLocaleString('en-US'));if(k<1)requestAnimationFrame(tick)}requestAnimationFrame(tick)})
}
function replay(){if(dialog.open)return;dialog.showModal();document.documentElement.style.overflow='hidden';const t=setTimeout(()=>dialog.close(),7000);$('#skipIntro').onclick=()=>dialog.close();dialog.onclose=()=>{clearTimeout(t);document.documentElement.style.overflow='';measure()}}
const detail=$('#detail')
detail.querySelector('button').onclick=()=>detail.close()
detail.onclose=()=>document.documentElement.style.overflow=''
all('#projects .case').forEach(c=>{
const cover=c.querySelector('.case-art'),photo=cover.querySelector('img'),more=c.querySelector('details')
function read(e){
e.preventDefault()
const copy=photo.cloneNode(true);copy.alt=photo.dataset.fullAlt;copy.removeAttribute('data-full-alt');copy.className='project-modal-image';copy.loading='eager'
detail.querySelector('h2').textContent=c.querySelector('h3').textContent
detail.querySelector('div').replaceChildren(copy,...Array.from(more.querySelectorAll('p'),p=>p.cloneNode(true)))
detail.showModal();detail.scrollTop=0;document.documentElement.style.overflow='hidden'
}
cover.addEventListener('click',read)
more.querySelector('summary').onclick=read
})
all('.rail a').forEach(a=>a.addEventListener('click',()=>setTimeout(measure,50)))
addEventListener('load',measure)
all('#guides details').forEach(el=>el.querySelector('summary').onclick=e=>{
 e.preventDefault()
 detail.querySelector('h2').textContent=el.querySelector('summary').lastChild.textContent.trim()
 detail.querySelector('div').replaceChildren(...Array.from(el.children).slice(1).map(n=>n.cloneNode(true)))
 detail.showModal();detail.scrollTop=0;document.documentElement.style.overflow='hidden'
})

let first=true
function openIntro(){replay();dialog.addEventListener('close',()=>{if(first){first=false;welcome()}},{once:true})}
$('#replay').onclick=openIntro
if(show&&dialog.showModal)openIntro();else{first=false;welcome()}
})()
