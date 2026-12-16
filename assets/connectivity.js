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

// Add only explicitly selected local bridges; all other openings remain untouched.
function addLocalBridges({a,art,outer,nx,ny,dx,dy},bridges,w,h){
 let added=0;
 for(const b of bridges){const ax=b.from[0]*w,ay=b.from[1]*h,bx=b.to[0]*w,by=b.to[1]*h,r=b.width/2,vx=bx-ax,vy=by-ay,len2=vx*vx+vy*vy;
 const left=Math.max(1,Math.floor((Math.min(ax,bx)-r)/dx)),right=Math.min(nx-2,Math.ceil((Math.max(ax,bx)+r)/dx)+1),top=Math.max(1,Math.floor((Math.min(ay,by)-r)/dy)),bottom=Math.min(ny-2,Math.ceil((Math.max(ay,by)+r)/dy)+1);
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){const X=(x-.5)*dx,Y=(y-.5)*dy,t=len2?Math.max(0,Math.min(1,((X-ax)*vx+(Y-ay)*vy)/len2)):0,i=y*nx+x;if(outer[i]&&Math.hypot(X-ax-t*vx,Y-ay-t*vy)<=r){if(!a[i])added++;a[i]=art[i]=1;}}
 }
 return added;
}
if(typeof module!=='undefined')module.exports.addLocalBridges=addLocalBridges;
