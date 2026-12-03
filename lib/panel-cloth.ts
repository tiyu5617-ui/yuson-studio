type ClothLink={a:number;b:number;length:number;stiffness:number};
export type ClothGrip={x:number;y:number;dx:number;dy:number;strength:number};
const hash=(index:number)=>{const value=Math.sin(index*127.1+311.7)*43758.5453;return value-Math.floor(value);};

/** Small position-based cloth solver. Uneven weave and weak bending prevent striped folds. */
export function createPanelCloth(aspect:number,columns=41,rows=25){
 const count=columns*rows,positions=new Float32Array(count*3),previous=new Float32Array(count*3),rest=new Float32Array(count*3),normals=new Float32Array(count);
 const links:ClothLink[]=[],boundary=new Uint8Array(count);
 for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
  const i=y*columns+x,k=i*3,edge=x===0||x===columns-1||y===0||y===rows-1;
  rest[k]=(x+(edge?0:(hash(i)-.5)*.35))/(columns-1)*aspect;
  rest[k+1]=(y+(edge?0:(hash(i+count)-.5)*.35))/(rows-1);
  boundary[i]=(x===0||x===columns-1)&&(y===0||y===rows-1)?2:edge?1:0;
 }
 positions.set(rest);previous.set(rest);
 const link=(a:number,b:number,stiffness:number)=>{
  const ai=a*3,bi=b*3;
  links.push({a:ai,b:bi,length:Math.hypot(rest[ai]-rest[bi],rest[ai+1]-rest[bi+1]),stiffness:stiffness*(.86+hash(a*3+b)*.14)});
 };
 for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
  const i=y*columns+x;
  if(x+1<columns)link(i,i+1,.9);
  if(y+1<rows)link(i,i+columns,.9);
  if(x+1<columns&&y+1<rows){if((x+y)%2)link(i,i+columns+1,.25);else link(i+1,i+columns,.25);}
  if(x+2<columns)link(i,i+2,.075);
  if(y+2<rows)link(i,i+2*columns,.075);
 }
 let iteration=0,excited=false;
 const influence=new Float32Array(count);
 const reset=()=>{positions.set(rest);previous.set(rest);normals.fill(0);excited=false;};
 const tick=(dt:number,grip:ClothGrip)=>{
  const dt2=dt*dt,cx=grip.x*aspect,cy=grip.y,power=Math.max(0,Math.min(1,grip.strength));
  for(let i=0;i<count;i++){
   const k=i*3,dx=rest[k]-cx,dy=rest[k+1]-cy;influence[i]=Math.exp(-(dx*dx+dy*dy)/.05);
   if(!excited&&power>.01&&!boundary[i])positions[k+2]=previous[k+2]=(hash(i+71)-.5)*.0016;
  }
  if(power>.01)excited=true;
  for(let i=0;i<count;i++){
   const k=i*3;
   if(boundary[i]===2){for(let axis=0;axis<3;axis++)positions[k+axis]=previous[k+axis]=rest[k+axis];continue;}
   for(let axis=0;axis<3;axis++){
    const p=positions[k+axis],velocity=(p-previous[k+axis])*.965;
    previous[k+axis]=p;positions[k+axis]=p+velocity+(rest[k+axis]-p)*18*dt2;
   }
  }
  const pin=()=>{
   for(let i=0;i<count;i++){
    const k=i*3;
    if(boundary[i]){
     const stiffness=boundary[i]===2?1:.18;
     for(let axis=0;axis<3;axis++)positions[k+axis]+=(rest[k+axis]-positions[k+axis])*stiffness;
    }
    const dx=rest[k]-cx,dy=rest[k+1]-cy,weight=Math.exp(-(dx*dx+dy*dy)/.011)*power*.28;
    if(weight>.0001&&boundary[i]!==2){
     positions[k]+=(rest[k]+grip.dx*.13-positions[k])*weight;
     positions[k+1]+=(rest[k+1]+grip.dy*.13-positions[k+1])*weight;
     const lift=.075+(.5-hash(i+43))*.018;
     positions[k+2]+=(lift-positions[k+2])*weight;
    }
   }
  };
  for(let pass=0;pass<5;pass++){
   const reverse=(iteration+pass)%2===0;
   for(let n=0;n<links.length;n++){
    const {a,b,length,stiffness}=links[reverse?links.length-1-n:n],dx=positions[b]-positions[a],dy=positions[b+1]-positions[a+1],dz=positions[b+2]-positions[a+2];
    const slack=1+power*(influence[a/3]+influence[b/3])*.0225;
    const distance=Math.max(1e-6,Math.hypot(dx,dy,dz)),correction=(distance-length*slack)/distance*.5*stiffness;
    const wa=boundary[a/3]===2?0:1,wb=boundary[b/3]===2?0:1;
    positions[a]+=dx*correction*wa;positions[a+1]+=dy*correction*wa;positions[a+2]+=dz*correction*wa;
    positions[b]-=dx*correction*wb;positions[b+1]-=dy*correction*wb;positions[b+2]-=dz*correction*wb;
   }
   pin();
  }
  iteration++;
 };
 return {columns,rows,positions,rest,normals,reset,
  update(elapsed:number,grip:ClothGrip){
   const duration=Math.max(0,Math.min(.045,elapsed)),steps=Math.max(1,Math.ceil(duration*90));
   for(let i=0;i<steps;i++)tick(duration/steps,grip);
   let energy=0;
   for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
    const index=y*columns+x,k=index*3,l=(y*columns+Math.max(0,x-1))*3,r=(y*columns+Math.min(columns-1,x+1))*3,u=(Math.max(0,y-1)*columns+x)*3,d=(Math.min(rows-1,y+1)*columns+x)*3;
    const tx=positions[r]-positions[l],ty=positions[r+1]-positions[l+1],tz=positions[r+2]-positions[l+2];
    const bx=positions[d]-positions[u],by=positions[d+1]-positions[u+1],bz=positions[d+2]-positions[u+2];
    const nx=ty*bz-tz*by,ny=tz*bx-tx*bz,nz=tx*by-ty*bx,length=Math.max(1e-6,Math.hypot(nx,ny,nz));
    normals[index]=Math.max(-.19,Math.min(.19,(nx*.45-ny*.75)/length*.45));
    energy=Math.max(energy,Math.abs(positions[k+2]),Math.abs(positions[k]-previous[k]));
   }
   return energy>.0008;
  },
 };
}
