// A public orbit carries only ranked recordings, album bookmarks and the initial tab.
const orbitShareLimit=500;
function validSharedOrbit(data,validItem){
 if(!data||Object.keys(data).length!==3||!Array.isArray(data.orbit)||!Array.isArray(data.albums)||
    !['songs','albums','artists','genres'].includes(data.view))return false;
 const count=data.orbit.length+data.albums.length;
 return count>0&&count<=orbitShareLimit&&(data.orbit.length>0||data.view==='albums')&&
  data.orbit.every(t=>validItem(t,false))&&data.albums.every(t=>validItem(t,true));
}
export {validSharedOrbit};
