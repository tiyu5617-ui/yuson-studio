import {useEffect,type RefObject} from 'react';
import {clampFabric,createFabricEdges,fabricOutline,stepFabric} from '@/lib/panel-fabric';
import {createFabricFolds} from './panel-fabric-folds';

/** Soft movement belongs to the outer glass skin, never to an image or text layer. */
export function usePanelFabric(reference:RefObject<HTMLDivElement|null>){
 useEffect(()=>{
  const panel=reference.current;if(!panel)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),desktop=window.matchMedia('(min-width:1001px) and (hover:hover) and (pointer:fine)');
  const edges=createFabricEdges(),targets=[0,0,0,0];
  const folds=createFabricFolds(panel);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS('http://www.w3.org/2000/svg','path');
  svg.classList.add('panel-fabric-edge');svg.setAttribute('aria-hidden','true');path.setAttribute('fill','none');svg.appendChild(path);
  let width=panel.clientWidth,height=panel.clientHeight,frame=0,previous=0,lastInput=0,dragging=false,pointerId=-1,startX=0,startY=0,grabX=.2,grabY=.5,lastX=0,lastY=0,hasPointer=false,disposed=false;
  let foldX=.24,foldY=.5,foldTargetX=.24,foldTargetY=.5,foldAngle=.55,angleTarget=.55;
  const enabled=()=>!reduced.matches&&desktop.matches;
  const paint=(now:number,inputStrength:number)=>{
   const outline=fabricOutline(width,height,edges.map(edge=>edge.position));
   panel.style.setProperty('--panel-fabric-outline',`path('${outline}')`);
   const energy=Math.min(1,edges.reduce((sum,edge)=>sum+Math.abs(edge.position),0)/22);
   panel.style.setProperty('--fabric-light',String(energy*.035));
   panel.style.setProperty('--fabric-shade',String(energy*.018));
   foldX+=(foldTargetX-foldX)*.12;foldY+=(foldTargetY-foldY)*.12;
   foldAngle+=Math.atan2(Math.sin(angleTarget-foldAngle),Math.cos(angleTarget-foldAngle))*.1;
   const clothActive=folds.paint(width,height,foldX,foldY,foldAngle,Math.max(energy,inputStrength),0,now);
   path.setAttribute('d',outline);
   return clothActive;
  };
  const restore=()=>{
   cancelAnimationFrame(frame);frame=0;previous=0;dragging=false;hasPointer=false;
   const captured=pointerId;pointerId=-1;if(captured>=0&&panel.hasPointerCapture(captured))panel.releasePointerCapture(captured);
   edges.forEach(edge=>{edge.position=0;edge.velocity=0;});targets.fill(0);
   for(const name of ['--panel-fabric-outline','--fabric-light','--fabric-shade'])panel.style.removeProperty(name);
   path.setAttribute('d',fabricOutline(width,height,[0,0,0,0]));
   folds.hide();
   delete panel.dataset.fabricActive;delete panel.dataset.fabricDragging;
  };
  const animate=(now:number)=>{
   frame=0;if(!enabled()||document.hidden||document.querySelector('dialog[open]')){restore();return;}
   const fade=dragging?1:Math.exp(-(now-lastInput)/140);
   const active=stepFabric(edges,targets.map(value=>value*fade),previous?(now-previous)/1000:1/60);previous=now;
   const inputStrength=Math.min(1,targets.reduce((sum,value)=>sum+Math.abs(value),0)*fade/18);
   const clothActive=paint(now,inputStrength);panel.dataset.fabricActive='true';
   if(active||clothActive||dragging||fade>.01)frame=requestAnimationFrame(animate);else restore();
  };
  const start=()=>{if(disposed||!enabled())return;if(!svg.isConnected)panel.appendChild(svg);if(!frame){previous=0;frame=requestAnimationFrame(animate);}};
  const setTargets=(x:number,y:number,dx:number,dy:number)=>{
   targets[0]=dy*Math.pow(1-y,2);targets[1]=dx*x*x;targets[2]=dy*y*y;targets[3]=dx*Math.pow(1-x,2);
   foldTargetX=x;foldTargetY=y;if(Math.hypot(dx,dy)>1)angleTarget=Math.atan2(dy,dx);
   lastInput=performance.now();start();
  };
  const overControls=(target:EventTarget|null)=>target instanceof Element&&!!target.closest('a,button,video,input,textarea,select,summary,[contenteditable=true],.immersive-gallery');
  const move=(event:PointerEvent)=>{
   if(!enabled()||event.pointerType!=='mouse'||document.documentElement.dataset.caseMotion||document.querySelector('dialog[open]'))return;
   if(!dragging&&overControls(event.target))return;
   const box=panel.getBoundingClientRect(),x=Math.max(0,Math.min(1,(event.clientX-box.left)/box.width)),y=Math.max(0,Math.min(1,(event.clientY-box.top)/box.height));
   if(dragging){setTargets(grabX,grabY,clampFabric((event.clientX-startX)*.32,24),clampFabric((event.clientY-startY)*.32,24));return;}
   if(event.buttons)return;
   const dx=hasPointer?event.clientX-lastX:0,dy=hasPointer?event.clientY-lastY:0;
   lastX=event.clientX;lastY=event.clientY;hasPointer=true;
   setTargets(x,y,clampFabric(dx*.38+(x-.5)*6,12),clampFabric(dy*.38+(y-.5)*6,12));
  };
  const down=(event:PointerEvent)=>{
   if(!enabled()||event.pointerType!=='mouse'||event.button!==0||overControls(event.target)||document.documentElement.dataset.caseMotion)return;
   // Ordinary copy remains selectable. Blank glass can be gently pulled.
   if(event.target instanceof Element&&event.target.closest('p,h1,h2,li'))return;
   const box=panel.getBoundingClientRect();grabX=(event.clientX-box.left)/box.width;grabY=(event.clientY-box.top)/box.height;
   startX=event.clientX;startY=event.clientY;pointerId=event.pointerId;dragging=true;panel.dataset.fabricDragging='true';
   panel.setPointerCapture(pointerId);event.preventDefault();lastInput=performance.now();start();
  };
  const release=()=>{
   dragging=false;targets.fill(0);lastInput=0;hasPointer=false;delete panel.dataset.fabricDragging;
   const captured=pointerId;pointerId=-1;if(captured>=0&&panel.hasPointerCapture(captured))panel.releasePointerCapture(captured);
   if(enabled())start();
  };
  const leave=()=>{if(!dragging)release();};
  const arrive=()=>{
   if(!enabled())return;targets.fill(0);lastInput=0;
   foldTargetX=.25;foldTargetY=.46;angleTarget=.6;
   [-80,90,70,-110].forEach((velocity,index)=>{edges[index].velocity=velocity;});start();
  };
  const resize=new ResizeObserver(()=>{width=panel.clientWidth;height=panel.clientHeight;svg.setAttribute('viewBox',`0 0 ${width+28} ${height+28}`);restore();});resize.observe(panel);
  panel.appendChild(svg);
  const preference=()=>restore();
  panel.addEventListener('pointermove',move);panel.addEventListener('pointerenter',move);panel.addEventListener('pointerdown',down);
  panel.addEventListener('pointerup',release);panel.addEventListener('pointercancel',release);panel.addEventListener('lostpointercapture',release);panel.addEventListener('pointerleave',leave);panel.addEventListener('yuson:case-arrival',arrive);
  reduced.addEventListener('change',preference);desktop.addEventListener('change',preference);document.addEventListener('visibilitychange',preference);
  return()=>{disposed=true;restore();resize.disconnect();folds.dispose();svg.remove();panel.removeEventListener('pointermove',move);panel.removeEventListener('pointerenter',move);panel.removeEventListener('pointerdown',down);panel.removeEventListener('pointerup',release);panel.removeEventListener('pointercancel',release);panel.removeEventListener('lostpointercapture',release);panel.removeEventListener('pointerleave',leave);panel.removeEventListener('yuson:case-arrival',arrive);reduced.removeEventListener('change',preference);desktop.removeEventListener('change',preference);document.removeEventListener('visibilitychange',preference);};
 },[reference]);
}
