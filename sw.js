const root=self.registration.scope
self.oninstall=e=>e.waitUntil(self.skipWaiting())
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onmessage=e=>e.ports[0]?.postMessage(e.source.id)
function isolated(body,type){
 return new Response(body,{headers:{'Content-Type':type,'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp','Cache-Control':'no-store'}})
}
self.onfetch=e=>{
 const url=e.request.url
 if(!url.startsWith(root))return
 const path=url.slice(root.length)
 if(e.request.mode==='navigate'&&(!path||path==='index.html')){
 e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>r.ok?isolated(r.body,'text/html;charset=utf-8'):r));return
 }
 if(!path.startsWith('v/'))return
 e.respondWith((async()=>{
 const [,id,token,...rest]=path.split('/'),name=rest.join('/')
 const client=await clients.get(id)
 if(!client||!client.url.startsWith(root))return new Response(null,{status:403})
 const channel=new MessageChannel()
 const reply=new Promise(resolve=>{
 const timer=setTimeout(()=>resolve(null),180000)
 channel.port1.onmessage=m=>{clearTimeout(timer);resolve(m.data)}
 })
 client.postMessage({token,name},[channel.port2])
 const blob=await reply
 return blob?isolated(blob,blob.type):new Response(null,{status:403})
 })())
}
