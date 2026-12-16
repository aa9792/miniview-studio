/* Connect detached raster components to the frame-connected solid. */
function repairRasterConnections({a,art,fr,outer,nx,ny,dx,dy},mode,width){
 const N=a.length;
 const adjacent=i=>{const x=i%nx,y=Math.floor(i/nx),v=[];if(x>0)v.push(i-1);if(x+1<nx)v.push(i+1);if(y>0)v.push(i-nx);if(y+1<ny)v.push(i+nx);return v;};
 function flood(seed,seen){const q=[seed];seen[seed]=1;for(let k=0;k<q.length;k++)for(const j of adjacent(q[k]))if(a[j]&&!seen[j]){seen[j]=1;q.push(j);}return q;}
 const seed=fr.indexOf(1),connected=new Uint8Array(N),seen=new Uint8Array(N);
 if(seed>=0)flood(seed,connected);
 const groups=[];for(let i=0;i<N;i++)if(a[i]&&!seen[i]){const q=flood(i,seen);if(!connected[i])groups.push(q);}
 let removed=0,bridged=0,unresolved=0;
 const radius=Math.max(width/2,Math.max(dx,dy)),offsets=[];
 for(let y=-Math.ceil(radius/dy);y<=Math.ceil(radius/dy);y++)for(let x=-Math.ceil(radius/dx);x<=Math.ceil(radius/dx);x++)if(Math.hypot(x*dx,y*dy)<=radius+1e-9)offsets.push([x,y]);
 for(const group of groups){
  if(connected[group[0]])continue;
  if(mode==='remove'){for(const i of group)a[i]=art[i]=0;removed++;continue;}
  // Multi-source BFS finds the shortest grid path to any already connected material.
  const parent=new Int32Array(N);parent.fill(-2);const queue=new Int32Array(N);let head=0,tail=0,end=-1;
  for(const i of group){queue[tail++]=i;parent[i]=-1;}
  while(head<tail&&end<0){const i=queue[head++];for(const j of adjacent(i)){if(!outer[j]||parent[j]!==-2)continue;parent[j]=i;if(connected[j]){end=j;break;}queue[tail++]=j;}}
  if(end<0){unresolved++;continue;}
  // A finite-width bridge overlaps both endpoints; point contact is insufficient.
  for(let i=end;i>=0;i=parent[i]){const x=i%nx,y=Math.floor(i/nx);for(const [ox,oy] of offsets){const X=x+ox,Y=y+oy;if(X>=0&&X<nx&&Y>=0&&Y<ny){const j=Y*nx+X;if(outer[j])a[j]=art[j]=1;}}}
  bridged++;connected.fill(0);if(seed>=0)flood(seed,connected);
 }
 seen.fill(0);let parts=0;for(let i=0;i<N;i++)if(a[i]&&!seen[i]){flood(i,seen);parts++;}
 for(let i=0;i<N;i++)art[i]=art[i]&&a[i]?1:0;
 return {removed,bridged,unresolved,parts};
}
if(typeof module!=='undefined')module.exports={repairRasterConnections};

// Fill narrow gaps by closing the raster; union with the original never deletes ink.
function closeRasterGaps({a,art,outer,nx,ny,dx,dy},width){
 function pass(src,horizontal,r,dilate){
  const dst=new Uint8Array(src.length),lines=horizontal?ny:nx,len=horizontal?nx:ny;
  for(let line=0;line<lines;line++){
   const prefix=new Int32Array(len+1),at=i=>horizontal?line*nx+i:i*nx+line;
   for(let i=0;i<len;i++)prefix[i+1]=prefix[i]+src[at(i)];
   for(let i=0;i<len;i++){const lo=Math.max(0,i-r),hi=Math.min(len-1,i+r),sum=prefix[hi+1]-prefix[lo];dst[at(i)]=dilate?(sum>0?1:0):(lo===i-r&&hi===i+r&&sum===2*r+1?1:0);}
  }
  return dst;
 }
 const rx=Math.max(1,Math.floor(width/(2*dx))),ry=Math.max(1,Math.floor(width/(2*dy)));
 let closed=pass(pass(a,true,rx,true),false,ry,true);
 closed=pass(pass(closed,true,rx,false),false,ry,false);
 let filled=0;for(let i=0;i<a.length;i++)if(outer[i]&&closed[i]&&!a[i]){a[i]=art[i]=1;filled++;}
 return filled;
}
if(typeof module!=='undefined')module.exports.closeRasterGaps=closeRasterGaps;
