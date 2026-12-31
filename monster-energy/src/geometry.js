import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Y is the can axis. The widest part of the shell has unit radius.
// Material numbers are stored per vertex so the entire can draws in one call.
function part(geometry, kind) {
  const g=geometry.index ? geometry.toNonIndexed() : geometry
  g.setAttribute('part',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(kind),1))
  return g
}
function lathe(profile,sides,kind) {
  const g = new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),sides,-Math.PI,Math.PI*2)
  const {uv,position}=g.attributes
  for(let k=0;k<uv.count;k++) uv.setY(k, (position.getY(k)+2.53)/5.10)
  return part(g,kind)
}
function loop(rx,ry,y,z,tube,kind,segments=80) {
  const ring=new T.TorusGeometry(rx,tube,8,segments)
  ring.scale(1,ry/rx,1)
  ring.rotateX(-Math.PI/2)
  ring.translate(0,y,z)
  return part(ring,kind)
}
function disc(xRadius,zRadius,y,z,kind) {
  const face=new T.CylinderGeometry(xRadius,xRadius,.008,54)
  face.scale(1,1,zRadius/xRadius)
  face.translate(0,y,z)
  return part(face,kind)
}
export function makeCan(simple=false){
 const n=simple?48:144
 const parts=[
  lathe([[.879,-2.55],[.926,-2.508],[.975,-2.432],[.997,-2.365],[1,-2.29],[1,2.246],[.998,2.285],[.982,2.345],[.959,2.386],[.905,2.452],[.888,2.498],[.887,2.582]],n,0),
  lathe([[0,-2.55],[.34,-2.56],[.68,-2.59],[.742,-2.66],[.769,-2.688],[.806,-2.689],[.833,-2.677],[.868,-2.624],[.893,-2.583],[.933,-2.52],[.943,-2.481]],n,1),
  lathe([[.882,2.545],[.895,2.562],[.922,2.573],[.937,2.599],[.937,2.651],[.927,2.673],[.907,2.685],[.879,2.685],[.859,2.675],[.845,2.646],[.83,2.568],[.814,2.55],[.795,2.546],[.775,2.564],[.769,2.598],[.753,2.611],[.734,2.616],[0,2.616]],n,1)
 ]
 if(!simple) {
   parts.push(loop(.867,.867,2.675,0,.009,1,128),loop(.795,.795,2.556,0,.011,4,128))
   parts.push(loop(.736,.736,2.618,0,.008,1),loop(.397,.301,2.623,.324,.014,4))
   parts.push(disc(.395,.294,2.622,.324,2),loop(.372,.273,2.629,.328,.013,1))
   parts.push(disc(.413,.363,2.62,-.272,2))
   // Folded pull tab with grip opening and rivet.
   const tab=new T.Shape()
   tab.moveTo(-.214,-.036)
   tab.bezierCurveTo(-.266,-.128,-.235,-.338,-.113,-.388)
   tab.quadraticCurveTo(0,-.415,.113,-.388)
   tab.bezierCurveTo(.235,-.338,.266,-.128,.214,-.036)
   tab.bezierCurveTo(.168,.079,.236,.153,.245,.324)
   tab.bezierCurveTo(.274,.628,-.274,.628,-.245,.324)
   tab.bezierCurveTo(-.236,.153,-.168,.079,-.214,-.036)
   for(const [yy,w,h] of [[.31,.153,.126],[-.195,.132,.069]]){
    const hole=new T.Path()
    hole.absellipse(0,yy,w,h,0,Math.PI*2,true)
    tab.holes.push(hole)
   }
   const geo=new T.ExtrudeGeometry(tab,{depth:.021,bevelEnabled:true,bevelSegments:3,bevelSize:.014,bevelThickness:.012,curveSegments:18})
   geo.rotateX(-Math.PI/2)
   geo.translate(0,2.649,-.033)
   parts.push(part(geo,3),loop(.166,.136,2.687,-.343,.009,3),disc(.078,.078,2.69,-.03,1),loop(.071,.071,2.697,-.03,.01,1))
   parts.push(loop(.76,.76,-2.678,0,.016,1),loop(.69,.69,-2.59,0,.015,2))
 }
 const merged=mergeGeometries(parts)
 for(const p of parts)p.dispose()
 return merged
}

// A tile of spherical caps stores both the contact line and local perturbation.
// It is sampled in print UV space, so condensation rotates with the metal.
export function makeCondensation(){
 const w=1024,h=1024, pixels=new Uint8Array(w*h*4)
 let seed=4882
 function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296 }
 for(let k=0;k<7200;k++) {
  const cx=rand()*w, cy=rand()*h, r=.58+rand()**5*3.1+(k%33===0?rand()*5:0), ry=r*(1.12+rand()*.36)
  for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){
   const u=(x-cx)/r, v=(y-cy)/ry, d=u*u+v*v
   if(d>=1)continue
   const j=4*((x+w)%w+(y+h)%h*w)
   pixels[j]=128+u*125; pixels[j+1]=128+v*125; pixels[j+2]=Math.sqrt(1-d)*255;pixels[j+3]=255*Math.min(1,(1-d)*5)
  }
 }
 const tex=new T.DataTexture(pixels,w,h)
 tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipMapLinearFilter
 tex.generateMipmaps=true
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.needsUpdate=true
 return tex
}
