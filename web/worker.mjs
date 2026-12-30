// Serve only the static browser build. No weather requests or personal data pass through here.
const origin='https://raw.githubusercontent.com/Legitti/Weather-by-Legitti/refs/heads/weather-web/';
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',ttf:'font/ttf',wasm:'application/wasm',png:'image/png',webp:'image/webp',webmanifest:'application/manifest+json',json:'application/json',txt:'text/plain'};
async function get(path,ttl){
 const res=await fetch(origin+path,{cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':ttl,'400-599':0}}});
 if(!res.ok)throw Error('Origin '+res.status);
 return res;
}
export default {
 async fetch(request){
  const {pathname}=new URL(request.url);
  if(!['GET','HEAD'].includes(request.method))return new Response('Read only',{status:405});
  const match=pathname.match(/^\/(?:build\/([a-f0-9]{16})\/)?([\w.-]+)?$/);
  const name=match?.[2]||'index.html';
  const type=name.split('.').pop();
  if(!match||!Object.hasOwn(types,type)||!name.includes('.'))return new Response('Not found',{status:404});
  try{
   const revision=match[1]||(await (await get('current.txt',90)).text()).trim();
   if(!/^[a-f0-9]{16}$/.test(revision))throw Error('Revision missing');
   const res=await get('build/'+revision+'/'+name,86400);
   const headers={'Content-Type':types[type],'Cache-Control':match[1]?'public,max-age=31536000,immutable':'no-cache','X-Content-Type-Options':'nosniff','X-Weather-Build':revision,'Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'geolocation=(self), camera=(), microphone=()'};
   let body=res.body;
   if(type==='html'){
    headers['Content-Security-Policy']="default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://tile.openstreetmap.org; connect-src 'self' https://api.open-meteo.com https://geocoding-api.open-meteo.com; frame-ancestors 'none'; base-uri 'none'; object-src 'none'";
    body=(await res.text()).replace(/(src|href)="([\w.-]+)"/g,(_,attr,file)=>attr+'="/build/'+revision+'/'+file+'"');
   }
   if(type==='webmanifest')body=JSON.stringify({...await res.json(),start_url:'/',scope:'/',id:'/'});
   return new Response(request.method==='HEAD'?null:body,{headers});
  }catch(e){
   return new Response('Weather is temporarily unavailable. Please reload in a moment.',{status:503,headers:{'Cache-Control':'no-store','Retry-After':'15'}});
  }
 }
};
