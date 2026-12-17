// Start the read during download, unless session.js already took over.
(()=>{
 const script=document.currentScript;
 if(!script||script.claimed||location.pathname==='/tv'||location.hash==='#signin=deleted')return;
 try{
  if(location.hash!=='#signin=ok'&&!localStorage.getItem('sonexo.session'))return;
  script.pending=fetch('/api/profile',{
   method:'POST',credentials:'same-origin',redirect:'error',referrerPolicy:'strict-origin',
   headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'read'}),
   signal:AbortSignal.timeout(12000)
  }).catch(error=>({error}));
 }catch{}
})();
