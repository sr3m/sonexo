// Served by npm run dev:account only. The opener is the approval page.
(()=>{
 const host='https://www.sonexo.app';
 const script=document.currentScript,instance=script.dataset.instance;
 const tr=(es,en)=>navigator.language.startsWith('es')?es:en;
 const channel=new MessageChannel(),port=channel.port1;
 let seq=0,closed=false,fail;
 const pending=new Map();
 const ready=new Promise(resolve=>{
  document.addEventListener('DOMContentLoaded',()=>{
   const dialog=document.createElement('dialog');
   dialog.style.cssText='color:white;background:#17181e;border:1px solid #414149;border-radius:22px;padding:28px;max-width:min(410px,88vw);line-height:1.6;margin:auto';
   dialog.oncancel=e=>e.preventDefault();
   document.body.append(dialog);
   function notice(message){
    const link=document.createElement('a');
    link.href=host+'/local-account';
    link.textContent=tr('Conectar en sonexo.app','Connect at sonexo.app');
    link.style.cssText='display:block;color:#ff879b;margin-top:16px';
    dialog.replaceChildren(message,link);
    if(!dialog.open)dialog.showModal();
   }
   const disconnect=()=>{
    if(closed)return;
    closed=true;
    port.close();
    for(const finish of pending.values())finish({status:401});
    location.replace('/?disconnected');
   };
   fail=()=>{
    port.postMessage({action:'disconnect'});
    notice(tr('No se pudo cargar tu biblioteca.','Could not load your library.'));
   };
   if(location.search==='?disconnected'){
    notice(tr('La conexión se cerró. Comprueba tus últimos cambios en Sonexo.','Disconnected. Check your latest changes in Sonexo.'));
    return;
   }
   if(!window.opener||location.origin!=='http://127.0.0.1:3219'){
    notice(tr('Inicia la conexión desde Sonexo.','Start the connection from Sonexo.'));
    return;
   }
   notice(tr('Vuelve a la pestaña de Sonexo para autorizar la sincronización. Código · ',
    'Return to the Sonexo tab to allow sync. Code · ')+instance.slice(0,6));
   port.onmessage=({data})=>{
    if(data?.closed)return disconnect();
    if(data?.ready){dialog.close();resolve();return}
    pending.get(data?.id)?.(data);
   };
   window.opener.postMessage({type:'sonexo-local',instance},host,[channel.port2]);
   const timer=setInterval(()=>{
    if(closed||!window.opener||window.opener.closed){clearInterval(timer);disconnect()}
   },1500);
  },{once:true});
 });
 script.connection={
  ready,
  failed(){fail()},
  request(action,params={}){
   if(closed)return Promise.reject({status:401});
   if(action==='logout'){port.postMessage({action:'disconnect'});return Promise.resolve({})}
   return new Promise((resolve,reject)=>{
    const id=++seq;
    const timer=setTimeout(()=>pending.get(id)?.({status:503}),12500);
    pending.set(id,({result,status})=>{
     clearTimeout(timer);pending.delete(id);
     if(status)reject({status});else resolve(result);
    });
    port.postMessage({id,action,...params});
   });
  }
 };
})();
