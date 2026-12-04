export async function onRequestPost({request}) {
 const headers={'Content-Type':'application/json','Cache-Control':'no-store'};
 try {
 const {lat,lon}=await request.json();
 if(typeof lat!=='number'||typeof lon!=='number'||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return new Response('{}',{status:400,headers});
 const u=new URL('https://geocoding.geo.census.gov/geocoder/geographies/coordinates');
 u.search=new URLSearchParams({x:String(lon),y:String(lat),benchmark:'Public_AR_Current',vintage:'Current_Current',format:'json'}).toString();
 const r=await fetch(u,{signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error('upstream');
 const g=(await r.json()).result.geographies;
 const place=(g['Incorporated Places']||[])[0]||(g['Census Designated Places']||[])[0];
 const county=(g['Counties']||[])[0],state=(g['States']||[])[0];
 const label=[place?.BASENAME||place?.NAME,county?.NAME,state?.NAME].filter(Boolean).join(', ');
 return new Response(JSON.stringify({label}),{headers});
 } catch {return new Response('{}',{status:502,headers});}
}
