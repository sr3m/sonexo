// Start the read during download, unless session.js already took over.
(()=>{
 const script=document.currentScript;
 if(!script||script.claimed||location.pathname==='/tv'||location.hash==='#signin=deleted')return;
 try{
  if(location.hash!=='#signin=ok'&&!localStorage.getItem('sonexo.session')){
   // Only the first, unambiguous guest visit. Don't predict a personal
   // selection, a saved chart, a reload or a link destination.
   if(location.pathname!=='/'||location.search||location.hash||
      navigator.onLine===false||navigator.connection?.saveData||
      performance.getEntriesByType('navigation')[0]?.type!=='navigate'||
      localStorage.getItem('sonexo.v1.chart')||localStorage.getItem('sonexo.v1.chartRotation'))return;
   const index=Math.floor(Math.random()*chartCovers.length);
   if(!chartCovers[index])return;
   const hint=document.createElement('link');
   hint.rel='preload';hint.as='image';hint.fetchPriority='high';
   hint.referrerPolicy='no-referrer';hint.href=chartCovers[index];
   script.chartIndex=index;
   document.head.append(hint);
   return;
  }
  script.pending=fetch('/api/profile',{
   method:'POST',credentials:'same-origin',redirect:'error',referrerPolicy:'strict-origin',
   headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'read'}),
   signal:AbortSignal.timeout(12000)
  }).then(async response=>{
   if(!response.ok)throw Object.assign(Error(),{status:response.status});
   return {profile:await response.json()};
  }).catch(error=>({error}));
 }catch{}
})();
