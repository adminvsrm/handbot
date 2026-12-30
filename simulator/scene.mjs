import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {sample,duration} from './motion.mjs'
import {hand,puck} from './hand.mjs'

const $=s=>document.querySelector(s)
const canvas=$('canvas')
const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
if(!gl){
  $('h1').textContent='Cần bật WebGL 2 để xem mô phỏng'
  throw Error('WebGL 2 unavailable')
}
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene()
const camera=new T.OrthographicCamera(-8,8,5,-5,.1,100)
const controls=new OrbitControls(camera,canvas)
controls.enablePan=false
controls.minZoom=.65
controls.maxZoom=4
controls.maxPolarAngle=Math.PI*.59
scene.add(new T.HemisphereLight(0xffffff,0xb9c6e0,1.2))
const key=new T.DirectionalLight(0xfffaf0,1.53)
key.position.set(-4,12,6)
key.castShadow=true
key.shadow.mapSize.set(1024,1024)
Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10})
key.shadow.normalBias=.018
key.shadow.bias=-.0002
scene.add(key)
const rim=new T.DirectionalLight(0xe0edff,1.18)
rim.position.set(2,4,-6)
scene.add(rim)
// Soft projected shadows under the moving hands.
const surface=document.createElement('canvas')
surface.width=surface.height=128
const ctx=surface.getContext('2d')
const fade=ctx.createRadialGradient(64,64,0,64,64,64)
fade.addColorStop(0,'rgba(25,55,95,.24)')
fade.addColorStop(1,'rgba(25,55,95,0)')
ctx.fillStyle=fade
ctx.fillRect(0,0,128,128)
const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(surface),transparent:true,depthWrite:false})
const shadows=[-1,1].map(()=>{
  const plane=new T.Mesh(new T.PlaneGeometry(9,5),shade)
  plane.rotation.x=-Math.PI/2
  scene.add(plane)
  return plane
})
const grid=new T.GridHelper(60,60,0xa6bcd6,0xa6bcd6)
grid.position.y=-3.51
grid.material.transparent=true
grid.material.opacity=.24
scene.add(grid)
const left=hand(scene,1),right=hand(scene,-1),object=puck(scene)
let mode=0,time=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
let dirty=true
function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))
  renderer.setSize(w,h,false)
  const height=Math.max(mode>=2?8:9,(mode>=2?7.4:15.6)*h/w)
  camera.top=height/2
  camera.bottom=-height/2
  camera.left=-height*w/h/2
  camera.right=-camera.left
  camera.updateProjectionMatrix()
  dirty=true
}
function home(){
  const x=mode===2?-3:mode===3?3:0
  controls.target.set(x,.7,0)
  camera.position.set(x+(mode===2?6:mode===3?-6:0),12,19)
  camera.zoom=1
  controls.update()
  resize()
}
controls.addEventListener('change',()=>dirty=true)
new ResizeObserver(resize).observe(canvas)
const tabs=[...document.querySelectorAll('nav button')]
tabs.forEach((btn,i)=>btn.onclick=()=>{
  mode=i
  tabs.forEach((el,k)=>el.setAttribute('aria-pressed',k===i))
  object.visible=i===0
  left.root.visible=i!==3
  right.root.visible=i!==2
  home()
})
$('#home').onclick=home
for(const id of ['plus','minus']) $('#'+id).onclick=()=>{
  camera.zoom=T.MathUtils.clamp(camera.zoom*(id==='plus'?1.25:.8),controls.minZoom,controls.maxZoom)
  camera.updateProjectionMatrix()
  dirty=true
}
function play(value){
  playing=value
  $('#play').textContent=value?'Tạm dừng':'Phát'
  dirty=true
}
$('#play').onclick=()=>play(!playing)
$('#reset').onclick=()=>{time=0;dirty=true}
$('input').oninput=e=>{time=+e.target.value;play(false)}
function draw(){
  const s=sample(time)
  if(mode){
    const grip=.5-.5*Math.cos(time*Math.PI/3)
    s.left=s.right={x:mode>=2?0:-1,y:0,grip}
    if(mode===1)s.right={...s.left,x:1}
    s.phase=time%6<3?'Khép ngón':'Mở ngón'
  }
  left.pose(s.left)
  right.pose(s.right)
  shadows[0].visible=left.root.visible
  shadows[1].visible=right.root.visible
  shadows[0].position.set(s.left.x-3,-3.5,0)
  shadows[1].position.set(s.right.x+3,-3.5,0)
  object.position.set(s.x,s.y,0)
  $('#direction').textContent=mode?tabs[mode].textContent.toUpperCase():s.direction===1?'TRÁI  →  PHẢI':'PHẢI  →  TRÁI'
  $('h1').textContent=s.phase
  $('#left').textContent=mode===3?'':'Tay trái · Khép '+Math.round(s.left.grip*100)+'%'
  $('#right').textContent=mode===2?'':'Tay phải · Khép '+Math.round(s.right.grip*100)+'%'
  $('input').value=time
  $('output').textContent=time.toFixed(1)+' / 12 s'
  renderer.render(scene,camera)
  dirty=false
}
home()
play(playing)
let last=performance.now()
document.addEventListener("visibilitychange",()=>last=performance.now())
function tick(now){
  if(playing && !document.hidden) time=(time+Math.max(0,(now-last)/1000)*parseFloat($('select').value))%duration
  last=now
  if(playing||dirty)draw()
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
