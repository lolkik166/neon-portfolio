import {cameraPose,replayAt} from '../src/motion.js'
// Projected center and virtual camera in the original 512×253 CSS pixel space.
function position(frame){
  const p=replayAt(frame)
  const pose=cameraPose(p.scroll,512,253,false,1,false)
  if(p.index===0){pose.x+=1.46*(1-pose.detail);pose.spin+=2.4}
  if(p.index>1)pose.x+=1.75*(1-pose.detail)
  pose.spin+=(p.index===2?3.2:.9)+p.drag
  pose.roll+=.15*Math.sin(frame*(1000/30)*.00125)
  return {...pose,index:p.index,scroll:p.scroll}
}
const result=[]
let previous
for(let f=0; f<1015; f++){
 const pose=position(f)
 if(f<45||(f>903&&f<954)||f>994||pose.alpha<.005){
   previous=null;result.push(null);continue
 }
 const speed=previous?Math.hypot(pose.x-previous.x,pose.y-previous.y)*30:null
 const delta=previous?pose.spin-previous.spin:0
 const omega=previous&&pose.index===previous.index?(((delta%360)+540)%360-180)*30:null
 result.push([pose.x,pose.y,pose.r,pose.roll,pose.pitch,pose.spin,pose.focal,pose.alpha,speed,omega])
 previous=pose
}
console.log(JSON.stringify(result))
