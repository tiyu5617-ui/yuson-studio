import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { projects } from '@/lib/projects';
import { ProjectDialModel, type ProjectDialHandle } from './project-dial-model';
import './kobo-study.css';

// Behavioral reconstruction. Both edges of every card use the same track function.
const cardAspect = 1.48;
const cardGap = (width:number) => Math.max(12, width * .012);

const vertexShader = `
uniform float offset, width, height, viewport;
varying vec2 tex;
void main() {
  tex = uv;
  float x = position.x * width + offset;
  float edge = min(abs(x) / (viewport * 0.55), 1.4);
  float depth = exp(-0.35 * edge * edge);
  float y = position.y * height * depth + 0.17 * height * edge * edge;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, 0., 1.);
}`;
const fragmentShader = `
uniform sampler2D cover;
uniform vec2 fit;
uniform float aspect;
varying vec2 tex;
void main(){
  vec2 p = (tex - 0.5) * vec2(1.,aspect);
  vec2 d = abs(p) - vec2(0.5,0.5*aspect) + 0.023;
  float sdf = min(max(d.x,d.y),0.) + length(max(d,0.)) - 0.023;
  vec4 color = texture2D(cover,(tex-0.5)*fit+0.5);
  gl_FragColor = vec4(color.rgb,1.-smoothstep(-fwidth(sdf),fwidth(sdf),sdf));
  #include <colorspace_fragment>
}`;

export default function KoboStudy() {
  const stage = useRef<HTMLDivElement>(null);
  const dial = useRef<ProjectDialHandle>(null);
  const offset = useRef(0);
  const stride = useRef(200);
  const gesture = useRef<{x:number;y:number;start:number;model:boolean;moved:boolean}|null>(null);
  const [expanded,setExpanded] = useState(true);
  const [fallback,setFallback] = useState(false);
  const picked = useRef(0);
  const [selected,setSelected] = useState(0);
  const current = projects[selected];
  useEffect(()=>{
    const host = stage.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({alpha:true,antialias:true}); }
    catch {setFallback(true);return;}
    host.prepend(renderer.domElement);
    const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera();
    const geometry = new THREE.PlaneGeometry(1,1,30,2);
    const loader = new THREE.TextureLoader();
    const textures = projects.map(p => {
      const t=loader.load(p.cardImage ?? p.cover); t.colorSpace=THREE.SRGBColorSpace;return t;
    });
    let width=1,height=1,cardWidth=1,cardHeight=1,position=0,frame=0,last=0;
    const cards: THREE.Mesh<THREE.PlaneGeometry,THREE.ShaderMaterial>[]=[];
    const resize=()=>{
      width=host.clientWidth;height=host.clientHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(width,height);
      camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;
      camera.position.z=2;camera.updateProjectionMatrix();
      cardWidth=Math.min(width*(width<650?.79:.41),height*1.05);
      cardHeight=cardWidth/cardAspect;
      host.style.setProperty('--card-height',cardHeight+'px');
      stride.current=cardWidth+cardGap(width);
      const count=2*Math.ceil(width/(2*stride.current))+5;
      while(cards.length<count){
        const mat=new THREE.ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthTest:false,
          uniforms:{offset:{value:0},width:{value:0},height:{value:0},viewport:{value:0},cover:{value:null},fit:{value:new THREE.Vector2(1,1)},aspect:{value:1/cardAspect}}});
        const mesh=new THREE.Mesh(geometry,mat);mesh.frustumCulled=false;scene.add(mesh);cards.push(mesh);
      }
    };
    const observer=new ResizeObserver(resize);observer.observe(host);resize();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const draw=(now:number)=>{
      const dt=Math.min(.05,(now-last)/1000 || .016);last=now;
      position+=(offset.current-position)*(reduced.matches?1:-Math.expm1(-dt*21));
      const middle=Math.round(position);
      cards.forEach((mesh,i)=>{
        const index=middle+i-Math.floor(cards.length/2);
        const texture=textures[((index%projects.length)+projects.length)%projects.length];
        const u=mesh.material.uniforms;
        u.offset.value=(index-position)*stride.current;u.width.value=cardWidth;u.height.value=cardHeight;u.viewport.value=width;
        u.cover.value=texture;const image=texture.image;
        if(image){const ratio=cardWidth/cardHeight/(image.width/image.height);u.fit.value.set(Math.min(1,ratio),Math.min(1,1/ratio));}
      });
      if (middle !== Math.round(picked.current)) setSelected(((middle%projects.length)+projects.length)%projects.length);
      picked.current=position;
      dial.current?.setPosition(position*48);
      renderer.render(scene,camera);frame=requestAnimationFrame(draw);
    };
    frame=requestAnimationFrame(draw);
    const root=host.parentElement!;
    const wheel=(e:WheelEvent)=>{
      if(e.ctrlKey)return;
      e.preventDefault();const unit=e.deltaMode===1?16:e.deltaMode===2?width:1;
      const delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*unit/stride.current;
      if(Math.sign(delta)!==Math.sign(offset.current-position))offset.current=position;
      offset.current=position+THREE.MathUtils.clamp(offset.current-position+delta,-2,2);
    };
    root.addEventListener('wheel',wheel,{passive:false});
    return ()=>{root.removeEventListener('wheel',wheel);cancelAnimationFrame(frame);observer.disconnect();geometry.dispose();
      cards.forEach(m=>m.material.dispose());textures.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove();};
  },[]);
  return <main className="kobo-study" onPointerDown={e=>{
    const el=e.target as HTMLElement;const model=!!el.closest('button');if(!model && el.tagName!=='CANVAS')return;
    e.currentTarget.setPointerCapture(e.pointerId);gesture.current={x:e.clientX,y:e.clientY,start:e.clientX,model,moved:false};
  }} onPointerMove={e=>{const g=gesture.current;if(!g)return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;g.moved ||= Math.abs(e.clientX-g.start)>4||Math.abs(dy)>4;
    if(g.model)dial.current?.rotateBy(dx,dy);
    offset.current-=dx/stride.current;g.x=e.clientX;g.y=e.clientY;
  }} onPointerCancel={()=>{gesture.current=null}} onPointerUp={e=>{
    const g=gesture.current;gesture.current=null;if(!g||g.moved)return;
    if(g.model)setExpanded(v=>!v);
    else if(stage.current){const r=stage.current.getBoundingClientRect();const x=e.clientX-r.left-r.width/2;
      const index=Math.round(picked.current+x/stride.current);const p=projects[(index%projects.length+projects.length)%projects.length];
      const h=(stride.current-cardGap(r.width))/cardAspect,edge=Math.min(Math.abs(x)/(r.width*.55),1.4);
      if(Math.abs((index-picked.current)*stride.current-x)<(h*cardAspect)/2 && Math.abs(e.clientY-r.top-r.height/2+.17*h*edge*edge)<h*Math.exp(-.35*edge*edge)/2)location.assign('/project/'+p.id);}
  }}>
    <header className="kobo-header">
      <a className="reference-mark" href="/" aria-label="Yuson 首页">Yuson.</a>
      <a className="kobo-return" href="/">返回首页 ↗</a>
    </header>
    <div ref={stage} className="kobo-stage" data-open={expanded} aria-hidden={!expanded}>
      <div className="kobo-caption"><span>{String(selected+1).padStart(2,'0')} / {String(projects.length).padStart(2,'0')}</span><a href={'/project/'+current.id}>{current.title}</a></div>
    </div>
    <nav className={fallback?'kobo-links visible':'kobo-links'} aria-label="项目" hidden={!expanded}>{projects.map(p=><a key={p.id} href={'/project/'+p.id}>{p.title}</a>)}</nav>
    <button className="kobo-control" type="button" aria-label="展开或收起作品，左右方向键浏览" aria-expanded={expanded}
      onClick={e=>{if(e.detail===0)setExpanded(v=>!v)}} onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();offset.current+=e.key==='ArrowRight'?1:-1;}}}><ProjectDialModel ref={dial}/></button>
  </main>;
}
