import {profileHandler} from '../server/profiles.js';
import desktop from '../server/desktop-store.js';

const profile=profileHandler();
export default function handler(req,res){
  // Vercel may expose the original path or the internal rewrite destination.
  if(!req.url)return profile(req,res);
  const url=new URL(req.url,'https://www.sonexo.app');
  const original=url.pathname.match(/^\/api\/desktop\/(config|authorize|token|orbit|revoke)$/)?.[1];
  const operation=original||url.searchParams.get('desktopOperation')||req.query?.desktopOperation;
  if(operation!==undefined){
    if(typeof operation!=='string'||!/^(config|authorize|token|orbit|revoke)$/.test(operation)){
      res.statusCode=404;
      return res.end();
    }
    url.searchParams.delete('desktopOperation');
    req.url='/api/desktop/'+operation+url.search;
    return desktop(req,res);
  }
  return profile(req,res);
}
