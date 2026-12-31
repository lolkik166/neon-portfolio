import * as T from 'three'
import {makeCan,makeCondensation} from './geometry.js'

const vertexShader=`
  attribute float part;
  varying vec2 printUV;
  varying vec3 norm, viewPos, local;
  varying float metal;
  void main(){
    metal=part;
    printUV=uv;
    local=position;
    norm=normalMatrix*normal;
    vec4 point=modelViewMatrix*vec4(position,1.);
    viewPos=point.xyz;
    gl_Position=projectionMatrix*point;
  }
`
const fragmentShader=`
  varying vec2 printUV;
  varying vec3 norm,viewPos,local;
  varying float metal;
  uniform sampler2D label;
  uniform sampler2D dew;
  uniform vec3 accent;
  uniform float power,wet,mode,alpha,blackCan,miniature;
  float sq(float x){return x*x;}
  float bell(float x, float r){return exp(-sq(x/r));}
  float noise(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  // Analytic reflections from the two vertical boxes, the roof and the strip light.
  vec3 studio(vec3 R){
    float h=R.y, side=atan(R.x,R.z);
    float a=bell(side+1.31,.31)*.72 + bell(side-1.11,.36)*.35;
    float b=bell(side-2.37,.17)*1.5 + bell(side+2.60,.13)*1.8;
    float c=bell(h-.71,.21)+bell(h+.72,.16)*.65;
    return vec3(.125+.10*R.y+a+b+c+.23*bell(side-.1,.46))+
           vec3(.23,.24,.25)*smoothstep(.2,.6,abs(h));
  }
  void main(){
    vec3 n=normalize(norm);
    vec3 V=normalize(-viewPos);
    vec3 r=reflect(-V,n);
    float facing=clamp(dot(n,V),0.,1.);
    float rim=pow(1.-facing,2.);
    vec3 col;
    if(metal<.5){
      vec2 uv=vec2(printUV.x,clamp(printUV.y,0.,1.));
      vec2 ink=uv;
      float spread=smoothstep(.02,.13,uv.y)*(1.-smoothstep(.88,.995,uv.y))*step(.6,accent.r)*step(.93,accent.b)*(1.-mode)*(1.-miniature);
      ink.y=.5+(ink.y-.5)*(1.-spread*.035);
      vec3 base=texture2D(label,ink).rgb;
      float white=step(.93,accent.b)*step(.6,accent.r);
      float curve=dot(n,normalize(vec3(-.25,.68,.94)));
      float v=dot(n,normalize(vec3(.976,.2,0.)));
      float l=clamp(.793+.142*curve+.046*facing,.57,1.08);
      float br=.057*bell(v+.49,.21)+.026*bell(v-.57,.30);
      float shade=1.-.108*mode-.033*white*(1.-mode)-.061*(1.-blackCan)*max(0.,-n.y);
      col=base*l*shade;
      col+=vec3(blackCan*(.011+.04*mode)+br*(1.-.5*mode));
      float side=pow(1.-facing,4.);
      float stripe=bell(facing-.28,.10);
      float strip=bell(facing-.12,.105);
      float ca=bell(local.y-2.35,.27)*(1.-facing);
      vec3 spec=vec3(.83,.88,1.)*.08*studio(r);
      spec+=vec3(.045)*bell(v+.12,.19)*facing;
      col+=spec*(.5+.45*blackCan)*(.76-.5*mode);
      col+=power*(1.-.54*blackCan)*(1.-.34*white)*(mix(vec3(1.),accent,.16)*(.25*stripe+.47*strip+.43*side)
             +accent*(.35*rim+ca*.5))*(1.-.35*mode);
      col+=power*accent*bell(v+.885,.066)*bell(local.y-1.96,.79)*.79*blackCan;
      float grain=noise(floor(uv*vec2(2190.,1730.)))-.5;
      col+=grain*(.018+.016*blackCan);
      if(wet>.001){
        vec4 droplet=texture2D(dew,uv);
        vec2 plane=droplet.xy*2.-1.;
        vec3 t=normalize(cross(vec3(.012,1.,.017),n));
        vec3 b=cross(n,t);
        vec3 cap=normalize(.64*n+plane.x*t+plane.y*b);
        float glint=pow(max(0.,dot(cap,normalize(vec3(-.35,.62,.75)))),20.);
        float dark=clamp(.48+.36*plane.y-.22*plane.x,0.,1.);
        vec3 drop=col*(.96-.70*dark)+(.16+.48*max(0.,-plane.y))*accent*.58+1.6*vec3(glint);
        col=mix(col,drop,wet*droplet.a*smoothstep(0.,.04,uv.y)*(1.-smoothstep(.96,1.,uv.y)));
      }
    }else{
      float w=noise(floor(local.xz*410.))-.5;
      vec3 paint=studio(r);
      float env=.18+.49*paint.r+.25*max(0.,n.y)+rim*.24;
      float radial=length(local.xz);
      float band=sin(radial*580.);
      float silver=env+.039*w+.011*band;
      if(abs(n.y)>.68) silver+=.18*bell(local.x+.21,.4)+.094*sin(local.z*12.);
      if(local.y>2.56&&radial<.76) silver+=.124-.3*mode;
      if(local.y<0.) silver*=.72;
      col=vec3(.979,.986,1.)*silver;
      if(metal>1.5&&metal<2.5)col*=.72;
      if(metal>2.5&&metal<3.5)col=accent*(.57+.60*env)+paint*.16;
      if(metal>3.5)col*=.24;
      if(metal<1.5)col+=power*accent*rim*.18;
    }
    gl_FragColor=vec4(clamp(col,0.,1.),alpha);
  }
`

export async function studio(canvas, sources, invalidate) {
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.autoClear=false
 renderer.setClearColor(0,0)
 const camera=new T.PerspectiveCamera()
 const loader=new T.TextureLoader()
 const labels=await Promise.all(sources.map(async src=>{
   const tex=await loader.loadAsync(src)
   tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
   tex.wrapS=T.RepeatWrapping
   return tex
 }))
 const wetMap=makeCondensation()
 const uniforms={miniature:{value:0},label:{value:null},dew:{value:wetMap},wet:{value:0},alpha:{value:1},blackCan:{value:0},
  accent:{value:new T.Vector3()},power:{value:1},mode:{value:0}}
 const paint = new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:false})
 const simple=makeCan(true), full=makeCan(false)
 const mesh=new T.Mesh(full,paint)
 const scene=new T.Scene()
 scene.add(mesh)
 mesh.frustumCulled=false
 const radians=Math.PI/180
 let W,H
 const accents=[[.71,1,.047],[.70,.924,1],[1,.59,.19],[1,.36,.55],[.17,1,.89]]
 function size(width,height){
   W=width;H=height
   const ratio=Math.min(devicePixelRatio||1,2.5,Math.sqrt(3340000/(W*H)))
   renderer.setPixelRatio(ratio)
   renderer.setSize(W,H,false)
 }
 // Off-axis frustum. Each visible model has an independent focal length and pose.
 function draw(index,pose,wet=0,light=1,opacity=1,mini=false){
   const {x,y,r,pitch=10,roll=0,spin=0,focal=520}=pose
   if(r<.1||y+3.2*r<0||y-3.2*r>H||x+3*r<0||x-3*r>W||opacity<.005)return
   const f=Math.max(focal,r*8)
   camera.position.z=f/r
   camera.projectionMatrix.makePerspective(-x/f,(W-x)/f,y/f,(y-H)/f,1,1000)
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   mesh.geometry=mini?simple:full
   mesh.rotation.set(pitch*radians, spin*radians, -roll*radians,'ZXY')
   uniforms.miniature.value=mini?1:0
   uniforms.label.value=labels[index]
   uniforms.accent.value.fromArray(accents[index])
   uniforms.power.value=mini?.1:light
   uniforms.mode.value=mini?.22:pose.detail||0
   uniforms.wet.value=mini?0:wet
   uniforms.blackCan.value=index===0?1:0
   uniforms.alpha.value=opacity
   paint.transparent=opacity<.999
   paint.uniformsNeedUpdate=true
   renderer.render(scene,camera)
 }
 canvas.addEventListener('webglcontextrestored',()=>{size(W,H);invalidate()})
 return {size,begin(){renderer.clear()},draw}
}
