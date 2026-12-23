import {tracker} from './tracker.js'
const next=tracker()
self.onmessage=({data:{pixels,width,height,seed}})=>{
 try{postMessage({point:next(pixels,width,height,seed)})}
 catch(e){postMessage({error:e.message})}
}
