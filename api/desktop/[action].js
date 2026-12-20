import {createHash} from 'node:crypto';
import {privateStore,readSession,validSession,throttle} from '../../server/profiles.js';
import {desktopHandler} from '../../server/desktop.js';

export default desktopHandler({
  readSession,validSession,throttle,load:id=>privateStore.load(id),
  async bucket(key){
    // Domain separate the 256 private grant documents from all user identifiers.
    const id=createHash('sha256').update('SonexoNative\0grant-v1\0'+key).digest('hex');
    const row=await privateStore.load(id);
    if(row&&!Array.isArray(row.data?.desktopGrants))throw Error();
    return {
      rows:row?.data.desktopGrants||[],
      save:desktopGrants=>privateStore.write(id,{desktopGrants},row?.etag)
    };
  }
});
