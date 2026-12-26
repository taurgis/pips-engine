const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];
const T={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain'};
const asked=[];
const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(root,p),(e,b)=>{if(e){asked.push('404 '+p);r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(b)})}).listen(0,async()=>{
 const base='http://localhost:'+s.address().port;const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const games=fs.readdirSync(root).filter(d=>d.startsWith('pips'));
 await Promise.all([games.slice(0,2),games.slice(2,4),games.slice(4)].map(async(list)=>{
  const c=await b.newContext({viewport:{width:375,height:667},serviceWorkers:'block'});
  for(const g of list){const p=await c.newPage();const ext=[];p.on('request',r=>{if(!/^(http:\/\/localhost|data:|blob:)/.test(r.url()))ext.push(r.url())});
   await p.exposeFunction('report',t=>console.log(t));await p.addInitScript(fs.readFileSync(path.join(__dirname,'probe.js'),'utf8'));
   await p.goto(base+'/'+g+'/index.html');await p.waitForTimeout(14000);await p.screenshot({path:path.join(out,g+'.png')});if(ext.length)console.log(g,'outside:',ext);await p.close();}
 }));
 console.log('missing',asked);await b.close();s.close();});
