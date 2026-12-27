const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const read=f=>fs.readFileSync(f,'utf8')
for(const name of fs.readdirSync('.').filter(n=>n.endsWith('.html'))){
 const html=read(name)
 assert(/<html lang="en"/.test(html)&&/<title>/.test(html),name)
 const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size,name)
 for(let [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
 if(/^(https?:|mailto:|data:|\/)/.test(url))continue
 const [resource,hash]=url.split('#')
 const file=resource.split('?')[0]
 if(file)assert(fs.existsSync(file),file)
 if(hash)assert((file?read(file):html).includes('id="'+hash+'"'),url)
 }
}
for(const f of ['assets/comparison.js','assets/portfolio.js'])new Function(read(f))
const png=fs.readFileSync('assets/preview.png')
assert(png.readUInt32BE(16)===1200&&png.readUInt32BE(20)===630)
console.log('Static checks passed')
if(process.argv.includes('--browser'))(async()=>{
const {chromium}=require('playwright')
const server=http.createServer((req,res)=>{
 let file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(!/^[\w.-]+$|^assets\/[\w.-]+$/.test(file)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'})[path.extname(file)]||'text/plain')
 res.end(fs.readFileSync(file))
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
let b
try{
 b=await chromium.launch()
 for(const width of [360,390,768,1024,1440]){
 const p=await b.newPage({viewport:{width,height:840},reducedMotion:width===768?'reduce':'no-preference'})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 const root='http://127.0.0.1:'+server.address().port+'/'
 await p.goto(root)
 if(await p.locator('#intro').isVisible())await p.click('#skipIntro')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width)
 await p.click('#next')
 await p.locator('.track').press('ArrowRight')
 await p.click('[data-filter="tech"]')
 assert.equal(await p.locator('[data-cat]:visible').count(),8)
 await p.click('[data-filter="all"]')
 for(const link of await p.locator('[data-reader]').all()){
 await link.click()
 await p.frameLocator('#reader iframe').locator('body').waitFor({state:'visible',timeout:5000})
 await p.click('#return')
 }
 await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
 const issues=await p.evaluate(async()=>(await axe.run()).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id))
 console.log({width,issues,errors})
 if(errors.length||issues.length)process.exitCode=1
 await p.close()
 }
}finally{if(b)await b.close();server.close()}
})()