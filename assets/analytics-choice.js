(()=>{
if(window.top!==window.self)return
const key='sp.analytics.v1',get=()=>{try{return sessionStorage.getItem(key)}catch{return null}}
let choice=get(),started=false
const region=document.createElement('aside')
region.id='analyticsPanel'
region.setAttribute('aria-label','Optional analytics')
region.innerHTML='<button id="preferences" hidden>Analytics settings</button><div id="choices"><strong>Allow optional analytics?</strong><p>Cloudflare measures speed, referrals, page loads and article opens. Change anytime in this tab. <a href="privacy.html" aria-label="Privacy details (opens in a new tab)" target="_blank" rel="noopener noreferrer">Privacy details ↗</a></p><div><button id="decline">Decline</button><button id="accept">Accept</button></div></div>'
const css=document.createElement('style')
css.textContent='#analyticsPanel{position:fixed;z-index:200;left:12px;bottom:12px;color:#102942;font:15px/1.45 system-ui;text-align:left;max-width:min(390px,calc(100vw - 24px))}#analyticsPanel [hidden]{display:none!important}#analyticsPanel #choices{padding:18px;background:white;border:1px solid #a5baca;box-shadow:0 5px 28px #071e3333;border-radius:16px;max-height:65vh;overflow:auto}#choices strong{font-size:18px;color:#102942}#analyticsPanel p{margin:8px 0 14px;color:#31475a;font:inherit}#analyticsPanel a{color:#0b5081;text-decoration:underline}#choices>div{display:flex;gap:12px}#analyticsPanel button{cursor:pointer;flex:1;border-radius:10px;background:#102942;color:#fff;padding:11px;font:600 15px system-ui;border:1px solid #a5baca}#analyticsPanel #preferences{font-size:12px;padding:7px}#analyticsPanel button:focus-visible{outline:3px solid #df6100;outline-offset:2px}@media(max-width:480px){#analyticsPanel #choices{padding:12px}#analyticsPanel p{margin:5px 0 10px;line-height:1.35}#choices strong{font-size:16px}#analyticsPanel button{min-height:44px}}@media print{#analyticsPanel{display:none}}'
document.head.append(css);document.body.append(region)
const q=s=>region.querySelector(s),panel=q('#choices'),prefs=q('#preferences')
function display(open){panel.hidden=!open;prefs.hidden=open}
window.spOptIn=()=>choice==='yes'
function start(){
 if(started||!window.spOptIn()||location.origin!=='https://srikanthparameshwar.github.io')return
 started=true
 const s=document.createElement('script')
 s.type='module';s.src='https://static.cloudflareinsights.com/beacon.min.js'
 s.dataset.cfBeacon='{"token":"7edd54cd4c5544558f0b85dd654b58fd"}'
 document.head.append(s)
 window.dispatchEvent(new Event('sp-analytics-enabled'))
}
function choose(next){
 choice=next
 try{sessionStorage.setItem(key,choice)}catch{try{sessionStorage.removeItem(key)}catch{}}
 display(false);prefs.focus()
 if(started&&choice==='no'){location.reload();return}
 start()
}
q('#accept').onclick=()=>choose('yes')
q('#decline').onclick=()=>choose('no')
prefs.onclick=()=>{display(true);q('#decline').focus()}
display(!['yes','no'].includes(choice))
window.addEventListener('pageshow',e=>{if(e.persisted&&get()!==choice)location.reload()})
start()
})()