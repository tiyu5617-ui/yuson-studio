export type FabricEdge={position:number;velocity:number};
export const createFabricEdges=():FabricEdge[]=>Array.from({length:4},()=>({position:0,velocity:0}));
export const clampFabric=(value:number,limit:number)=>Math.max(-limit,Math.min(limit,value));

/** Four edge springs, integrated in small steps so a delayed frame cannot explode. */
export function stepFabric(edges:FabricEdge[],targets:readonly number[],elapsed:number){
 const duration=Math.max(0,Math.min(.05,elapsed)),steps=Math.max(1,Math.ceil(duration*120)),dt=duration/steps;
 for(let i=0;i<steps;i++)edges.forEach((edge,index)=>{
  edge.velocity=clampFabric(edge.velocity+((targets[index]-edge.position)*155-edge.velocity*16)*dt,160);
  edge.position=clampFabric(edge.position+edge.velocity*dt,24);
 });
 return edges.some(edge=>Math.abs(edge.position)>.008||Math.abs(edge.velocity)>.03);
}

/** The contents keep their rectangular layout; only the translucent material bows. */
export function fabricOutline(width:number,height:number,edges:readonly number[],padding=14){
 const l=padding,t=padding,r=l+width,b=t+height,radius=Math.min(12,width/4,height/4),x=(l+r)/2,y=(t+b)/2;
 const [top,right,bottom,left]=edges.map(value=>clampFabric(value,24));
 const n=(value:number)=>Number(value.toFixed(2));
 return `M ${n(l+radius)} ${t} Q ${n(x)} ${n(t+top)} ${n(r-radius)} ${t} Q ${r} ${t} ${r} ${n(t+radius)} Q ${n(r+right)} ${n(y)} ${r} ${n(b-radius)} Q ${r} ${b} ${n(r-radius)} ${b} Q ${n(x)} ${n(b+bottom)} ${n(l+radius)} ${b} Q ${l} ${b} ${l} ${n(b-radius)} Q ${n(l+left)} ${n(y)} ${l} ${n(t+radius)} Q ${l} ${t} ${n(l+radius)} ${t} Z`;
}
