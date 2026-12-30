import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const material=(color,metalness=.15,roughness=.34)=>new T.MeshStandardMaterial({color,metalness,roughness})
const ivory=material(0xf6f8ff), pearl=material(0xb9c6d8), steel=material(0x8794aa,.65)
const black=material(0x202d41,.35), rubber=material(0x101928,.05,.7)
const blue=material(0x1250df,.3), led=material(0x3aabff)
led.emissive.set(0x117dff)
const half=Math.PI/2
const cache=new Map()
function add(parent,obj,x,y,z){
  parent.add(obj)
  obj.position.set(x,y,z)
  return obj
}
function part(parent,key,create,m,x,y,z){
  if(!cache.has(key)) cache.set(key,create())
  const mesh=new T.Mesh(cache.get(key),m)
  mesh.castShadow=mesh.receiveShadow=true
  return add(parent,mesh,x,y,z)
}
function box(p,m,x,y,z,w,h,d,r){
  return part(p,[w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z)
}
function disc(p,m,x,y,z,r,h,axis='y',n=36){
  const obj=part(p,[r,h,n].join(),()=>new T.CylinderGeometry(r,r,h,n),m,x,y,z)
  if(axis==='x') obj.rotation.z=half
  if(axis==='z') obj.rotation.x=half
  return obj
}
function hinge(p,r,w){
  disc(p,black,0,0,0,r,w,'z')
  for(const side of [-1,1]){
    disc(p,steel,0,0,side*w*.49,r*.82,.05,'z')
    disc(p,pearl,0,0,side*w*.54,r*.59,.035,'z')
    disc(p,black,0,0,side*w*.58,r*.24,.018,'z',6)
  }
}
function chain(parent,lengths,width){
  const joints=[]
  let x=0
  for(const [i,l] of lengths.entries()){
    const pivot=add(parent,new T.Group(),x,0,0)
    joints.push(pivot)
    const w=width*(1-i*.08)
    hinge(pivot,w*.44,w*.82)
    box(pivot,steel,l*.5,0,0,l,.49*w,.58*w,.09)
    box(pivot,ivory,l*.52,.035,0,l*.87,w*.83,w,w*.32)
    box(pivot,rubber,l*.56,-w*.33,0,l*.66,w*.29,w*.77,.08)
    for(const sign of [-1,1])
      disc(pivot,steel,l*.56,.04,sign*w*.5,.044,.012,'z',8)
    if(i===2) box(pivot,rubber,l*.86,-.035,0,.31,w*.67,w*.78,.14)
    parent=pivot
    x=l
  }
  return joints
}
export function hand(scene,side){
  const root=add(scene,new T.Group(),0,0,0)
  root.scale.x=side
  const palm=add(root,new T.Group(),-3.52,1.57,0)
  for(const [x,r,h,m] of [[-1.65,.86,.56,black],[-1.93,.79,.13,steel],[-1.42,.92,.09,blue],[-1.19,1,.38,ivory],[-.96,.9,.1,steel]])
    disc(palm,m,x,0,0,r,h,'x',56)
  box(palm,black,0,-.04,0,2.34,.97,2.47,.42)
  box(palm,pearl,0,-.22,0,2.41,.91,2.56,.42)
  box(palm,ivory,0,.24,0,2.53,1.04,2.68,.46)
  box(palm,black,-.12,.76,0,1.61,.18,1.73,.09)
  box(palm,ivory,-.12,.86,0,1.65,.23,1.8,.115)
  for(let i=-1;i<=1;i++) box(palm,i===0?led:steel,-.12+i*.16,.98,0,.075,.025,.52,.012)
  for(const s of [-1,1]){
    for(const x of [-.74,.74]) disc(palm,steel,x,.22,s*1.34,.074,.025,'z',8)
    for(let j=0;j<4;j++) box(palm,black,-.27+j*.18,.21,s*1.34,.069,.29,.018,.009).rotation.z=-.32
  }
  const fingers=[.9,1.02,1,.98].map((scale,i)=>{
    const base=add(root,new T.Group(),-2.36,1.65,(i-1.5)*.65)
    return chain(base,[.96*scale,.73,.57],.56)
  })
  const base=add(root,new T.Group(),-3.37,.82,1.04)
  base.rotation.y=.22
  const thumb=chain(base,[1.21,1.12,.9],.78)
  return {root,pose({x,y,grip}){
    root.position.set(x,y,0)
    fingers.forEach((j,i)=>{
      const f=Math.min(1,Math.max(0,grip-.05*(3-i)*Math.sin(Math.PI*grip)))
      j[0].rotation.z=.35-.437*f
      j[1].rotation.z=-.24-.44*f
      j[2].rotation.z=-.21-.49*f
    })
    thumb[0].rotation.z=-1.43+.35*grip
    thumb[1].rotation.z=.36+.3*grip
    thumb[2].rotation.z=.33+.25*grip
  }}
}
export function puck(scene){
  const obj=add(scene,new T.Group(),0,0,0)
  disc(obj,blue,0,0,0,1.48,.6,'y',96)
  disc(obj,led,0,0,0,1.49,.044,'y',96)
  for(const s of [-1,1]){
    disc(obj,black,0,s*.295,0,1.41,.03,'y',96)
    disc(obj,blue,0,s*.317,0,1.36,.03,'y',96)
    disc(obj,pearl,0,s*.335,0,.37,.015)
    disc(obj,blue,0,s*.346,0,.29,.012)
  }
  return obj
}
