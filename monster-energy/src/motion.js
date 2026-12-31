import {changes,scrollTrack,turns} from './timeline.js'
export const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n))
export const mix=(a,b,t)=>a+(b-a)*t
export const S=x=>clamp(x)**2*(3-2*clamp(x))
export function lookup(track,key,index=1){
 let a=0,b=track.length-1
 if(key>=track[b][0])return track[b][index]
 if(key<=track[0][0])return track[0][index]
 while(b-a>1){let c=(a+b)>>1;if(key<track[c][0])b=c;else a=c}
 return mix(track[a][index],track[b][index],(key-track[a][0])/(track[b][0]-track[a][0]))
}
// Normed scroll, projected center, radius, bank, camera elevation, axial turn, focal length.
// The steep increase in size around mid-turn tracks the upper rim approaching the camera.
const key=[
 [0,255,121,32.4,11.4,12,0,550],
 [15,254,121,32.7,11.2,15,2,550],
 [40,249,121.8,34.2,9.5,19,15,553],
 [61,241,123.4,35.6,8.2,31,44,556],
 [74,234,124.5,36.8,6.6,35,67,560],
 [80,231,125,37.5,6.2,37,77,560],
 [104,217,126,39.2,2.6,46,118,562],
 [119,206,129.5,39.8,.2,48.5,153,565],
 [133,195,131.6,39.9,-1.7,48.2,181,567],
 [150,183.3,133.2,39.8,-4.75,47.2,221,568],
 [169,171,135,39.5,-7.7,46.5,255,570],
 [188,160.4,137.2,39,-9.9,44,292,569],
 [210,150.7,139.5,38,-12,38,327,550],
 [229,145,141,36.6,-13.6,30,347,530],
 [244,141,141.4,35.3,-14,24,356,508],
 [253,138,140.8,34.7,-14.4,23,360,470],
 [266,136.75,127.8,34.7,-14.4,23,360,470],
 [270,136.75,123.8,34.7,-14.4,23,360,470]
]
// Shape-preserving cubic interpolation prevents kinks on fast wheel reversals.
function curve(x,j) {
 const N=key.length-1
 if(x<=0)return key[0][j]
 if(x>=270)return key[N][j]
 let i=0
 while(i<N-1&&x>key[i+1][0])i++
 const a=key[i],b=key[i+1],h=b[0]-a[0],t=(x-a[0])/h
 function slope(k){
  if(k<=0||k>=N)return 0
  const p=key[k-1],q=key[k],r=key[k+1]
  const u=(q[j]-p[j])/(q[0]-p[0]),v=(r[j]-q[j])/(r[0]-q[0])
  return u*v<=0?0:2*u*v/(u+v)
 }
 return mix(a[j],b[j],S(t))+t*(1-t)*h*((1-t)*slope(i)-t*slope(i+1))
}
export function cameraPose(scroll,W,H,mobile,s,reduce){
 const a=H/253, t=clamp(scroll/H), p=scroll/a, tail=Math.max(0,p-270)
 const u=S(t)
 const v=mobile?Math.min(H/253,W/172):Math.min(a,W/416)
 const scale=reduce?mix(32.4,34.7,u):curve(p,3)
 const width=mobile?W*.5:W*curve(p,1)/512
 const center=mobile?mix((H-227*s)*.55,H*.5-145*s,u)-Math.max(0,scroll-H)*.79:(curve(p,2)-.61+4.38*u-1.3*Math.sin(t*Math.PI))*a-tail*.825*a
 const r=mobile?Math.min((H-260*s)*.116,W*.1725)*scale/32.4:scale*v*(.984-.026*Math.sin(Math.PI*t)-.036*u)
 return {x:width,y:center,r,roll:curve(p,4)+Math.min(3,tail*.038),pitch:reduce?mix(12,21,u):curve(p,5),
   spin:reduce?0:curve(p,6),focal:curve(p,7)*r/scale,detail:clamp((t-.63)*2.8),alpha:1-S((p-271)/156),
   floor:mobile?center+2.86*r:((210+24*S(p/91)+6*S((p-116)/131))-Math.max(0,p-253)*.98)*a}
}
const fractions=[0,.232,.42,.613,.699,.782,.878,.91,.956,.973,.995,1]
export function shade(t){
 const p=clamp(t/400)*12
 const n=Math.floor(p)
 return mix(fractions[Math.min(n,11)],fractions[Math.min(n+1,11)],p-n)
}
export function replayAt(f){
 let k=0
 while(k<changes.length-1&&changes[k+1][0]<=f)k++
 const wet=clamp((f-440)/4)
 const hover=(lo,hi)=>S((f-lo)/4)*S((hi-f)/5)
 return {index:changes[k][1],from:changes[Math.max(0,k-1)][1],age:k?(f-changes[k][0])*1000/30:5000,
   drag:lookup(turns,f),scroll:lookup(scrollTrack,f),wet,light:f>=599&&f<616?0:1,
   hover:[0,hover(768,788),hover(731,746),hover(296,317)+hover(741,757),hover(751,772)]}
}
