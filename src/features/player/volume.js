// The slider is the listener's master. Only deliberate track trims train the
// local calibration. SDK echoes, autoplay, mute and loop fades never train it.
const uniformVolume=(()=>{
 const modes={quiet:-18,normal:-14,loud:-11,off:null};
 const saved=read('volumeMode','normal');
 let mode=typeof saved==='string'&&Object.hasOwn(modes,saved)?saved:'normal';
 const history=read('volumeTrims',[]);
 const trims=new Map((Array.isArray(history)?history:[]).slice(-160).filter(row=>
  Array.isArray(row)&&typeof row[0]==='string'&&row[0].length<400&&Number.isInteger(row[1])&&Math.abs(row[1])<=6));
 const levels=new WeakMap();
 let active,master;
 // Keep one listening level across sources. Never raise a new player's own ceiling automatically.
 function baseLevel(value){
  if(mode==='off'||!value)return value;
  master??=value;
  return Math.min(value,master);
 }
 function record(source,id){
  return source+'|'+String(id).slice(0,350);
 }
 function settings(key){
  const target=modes[mode];
  let trim=trims.get(key);
  if(trim==null){
   const prefix=key.split('|')[0]+'|';
   const recent=[];
   for(const [id,value] of trims)if(id.startsWith(prefix))recent.push(value);
   // Reduce the influence of an unusually quiet or loud recording.
   const sample=recent.slice(-9).sort((a,b)=>a-b);
   const mid=sample.length>>1;
   trim=sample.length<3?0:Math.round((sample[mid]+sample[(sample.length-1)>>1])/2);
  }
  // Without samples the only reference is the listener's level. Normal
  // leaves it unchanged unless the listener has calibrated the source.
  return {target,trim,factor:target==null?1:10**(Math.min(6,target-modes.normal+trim)/20)};
 }
 function end(){
  if(!active)return;
  clearTimeout(active.timer);
  active=null;
  refresh();
 }
 function stopAdjusting(run){
  clearTimeout(run.timer);
  run.rev++;
 }
 function unavailable(run){
  if(run!==active)return;
  stopAdjusting(run);
  run.locked=true;
  refresh();
 }
 function display(output,value){
  const run=active;
  if(!run||output!==run.output||run.preview||!Number.isFinite(value)||run.locked)return value;
  if(!Number.isFinite(run.base))return value;
  if(run.pending||Math.abs(value-run.last)<.011)return run.base;
  // A manual change in the provider's own player always takes priority.
  run.base=run.last=value;
  if(value&&mode!=='off')master=value;
  levels.delete(output);
  return value;
 }
 function remember(run,raw){
  run.last=raw;
  levels.set(run.output,{base:run.base,last:raw});
 }
 async function apply(run,instant=false,manual=false){
  stopAdjusting(run);
  const rev=run.rev;
  const valid=()=>active===run&&run.rev===rev;
  const output=run.output;
  const factor=settings(run.key).factor;
  const to=run.base===0?0:Math.max(.01,Math.min(1,run.base*factor));
  const start=run.last;
  const steps=instant?1:8;
  run.pending=true;
  async function write(i){
   if(!valid())return false;
   const t=i/steps;
   const raw=i===steps?to:start+(to-start)*t*t*(3-2*t);
   try{
    if(Math.abs(raw-run.last)>.0001||manual){
     const result=output.setVolume(raw,!manual&&raw>0);
     const ok=result?.then?await result:result;
     if(!valid())return false;
     if(ok===false){unavailable(run);return false}
     remember(run,raw);
    }
    if(i<steps){run.timer=setTimeout(()=>write(i+1),40);return true}
    run.timer=setTimeout(async()=>{
     if(!valid())return;
     try{
      const actual=await output.getVolume();
      if(!valid())return;
      run.pending=false;
      if(!Number.isFinite(actual)||Math.abs(actual-to)>.025){
       levels.delete(output);
       unavailable(run);
      }
     }catch{if(valid())unavailable(run)}
    },380);
    return true;
   }catch{if(valid())unavailable(run);return false}
  }
  return write(1);
 }
 function ready(output,source,id){
  const key=record(source,id);
  if(active?.output===output&&active.key===key)return;
  end();
  const run=active={key,output,rev:0};
  function start(value){
   if(run!==active||run.rev)return;
   if(!Number.isFinite(value))return unavailable(run);
   const prior=levels.get(output);
   const reused=prior&&Math.abs(prior.last-value)<.011;
   run.last=value;
   run.base=baseLevel(reused?prior.base:value);
   if(value>0&&(mode!=='off'||reused))apply(run,true);
   refresh();
  }
  try{
   if(!output.setVolume||!output.getVolume)return unavailable(run);
   const value=output.getVolume();
   if(value?.then)value.then(start,()=>unavailable(run));
   else start(value);
  }catch{unavailable(run)}
 }
 function preview(el,key,output){
  end();
  active={preview:el,key,output,rev:0};
  if(mode!=='off')try{
   const value=output.getVolume();
   if(Number.isFinite(value)&&baseLevel(value)!==value)output.setVolume(master);
  }catch{}
  refresh();
 }
 async function adjust(output,value){
  const run=active;
  if(!run||run.output!==output||run.preview||run.locked||mode==='off'){
   if(run){stopAdjusting(run);run.pending=false}
   const rev=run?.rev;
   const ok=await output.setVolume(value);
   if(ok!==false&&active===run&&rev===run?.rev){
    levels.delete(output);
    if(run){run.last=run.base=value}
    master=mode==='off'?undefined:value;
   }
   return ok;
  }
  run.base=value;
  if(!Number.isFinite(run.last))run.last=value;
  const ok=await apply(run,true,true);
  if(ok&&active===run){master=value;refresh()}
  return ok;
 }
 function update(){
  if(typeof previewMeter!=='undefined')previewMeter.update();
  if(active&&!active.preview&&!active.locked&&Number.isFinite(active.base))apply(active);
  refresh();
 }
 function setMode(value){
  if(!Object.hasOwn(modes,value)||mode===value)return;
  mode=value;
  save('volumeMode',mode);
  if(mode==='off')master=undefined;
  update();
 }
 function calibrate(change){
  if(!active||mode==='off'||active.locked||!Number.isFinite(change))return;
  const {key}=active;
  const trim=settings(key).trim;
  trims.delete(key);
  trims.set(key,Math.min(6,Math.max(-6,trim+change)));
  if(trims.size>160)trims.delete(trims.keys().next().value);
  save('volumeTrims',[...trims]);
  update();
 }
 function markup(){
  const labels={quiet:tr('Bajo','Quiet'),normal:'Normal',loud:tr('Alto','Loud'),off:tr('Desactivado','Off')};
  return '<div class="volumeSettings"><label for="volumeMode"><b>'+tr('Normalizar volumen','Normalize volume')+'</b>'+
   '<select id="volumeMode" aria-describedby="volumeState">'+Object.keys(labels).map(key=>
    '<option value="'+key+'"'+(mode===key?' selected':'')+'>'+labels[key]+'</option>').join('')+'</select></label>'+
   '<small id="volumeState"></small><div id="volumeTrim" hidden><span>'+tr('Esta canción','This track')+'</span>'+
   '<button id="volumeDown" type="button" aria-label="'+tr('Bajar un decibelio','Lower by one decibel')+'">−</button>'+
   '<output id="trackDb" aria-live="polite"></output>'+
   '<button id="volumeUp" type="button" aria-label="'+tr('Subir un decibelio','Raise by one decibel')+'">+</button></div>'+
   '<button type="button" class="smallLink" id="clearVolume" hidden>'+tr('Borrar ajustes aprendidos','Clear learned levels')+'</button></div>';
 }
 function refresh(){
  const state=$('volumeState');
  if(!state||!$('volumeMode'))return;
  const on=mode!=='off',info=active?.preview&&previewMeter.info(active.preview);
  const locked=active?.locked||info?.locked;
  const enabled=on&&active&&!locked;
  const {trim=0,factor}=enabled?settings(active.key):{};
  const source=active?.key.split('|')[0];
  const name=source==='preview'?tr('Fragmento','Preview'):names[source];
  state.textContent=!on?tr('Se conserva el volumen original.','Original volume is preserved.'):
   !active?tr('Equilibra las canciones y recuerda tus ajustes en este dispositivo.','Balance songs and remember adjustments on this device.'):
   locked?tr('El dispositivo o el servicio controla el volumen.','Volume is controlled by your device or service.'):
   info?.measuring?(Number.isFinite(info.lufs)?tr('Media ','Average ')+info.lufs.toFixed(1).replace('.',tr(',','.'))+' LUFS':tr('Midiendo…','Measuring…'))+
    tr(' · Objetivo ',' · Target ')+(modes[mode]+trim)+' LUFS':
   name+' · '+tr('Sin medición de audio. Se aplican tus ajustes de volumen.','Audio measurement unavailable. Your volume settings apply.');
  $('volumeTrim').hidden=!enabled;
  $('trackDb').textContent=(trim>0?'+':'')+trim+' dB';
  $('volumeDown').disabled=trim<=-6;
  const capped=enabled&&!info?.measuring&&modes[mode]-modes.normal+trim>=6;
  $('volumeUp').disabled=trim>=6||!!capped||!!(enabled&&!active.preview&&active.base*factor>=1);
  $('clearVolume').hidden=!trims.size;
 }
 function bind(){
  $('volumeMode').onchange=e=>setMode(e.target.value);
  $('volumeDown').onclick=()=>calibrate(-1);
  $('volumeUp').onclick=()=>calibrate(1);
  $('clearVolume').onclick=()=>{trims.clear();save('volumeTrims',[]);update()};
  refresh();
 }
 return {ready,preview,display,adjust,end,record,settings,markup,refresh,bind};
})();
