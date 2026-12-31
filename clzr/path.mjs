// Four-neighbour A*. Keep the underlying event grid intact. Prefer a straight
// projected track when alternate paths take the same number of game steps.
export function pathTo(g,goals,start=g.s,forbid=[],limit=Infinity){
  const n=g.size,index=p=>p.y*n+p.x;
  const ends=goals.filter(p=>p.x>=0&&p.y>=0&&p.x<n&&p.y<n);
  if(!ends.length)return null;
  const source=index(start),targets=new Set(ends.map(index));
  if(targets.has(source))return [];
  const stop=new Set([...g.ports(),...forbid].map(index));
  const prev=new Int32Array(n*n),cost=new Int32Array(n*n),heap=[];
  const insert=(k,x,y,d)=>{
    let h=Infinity,bias=Infinity;
    for(const p of ends){
      const dx=p.x-x,dy=p.y-y,dist=Math.abs(dx)+Math.abs(dy);
      if(dist<=h){
        const cross=Math.abs((x-start.x)*dy-(y-start.y)*dx);
        const score=cross/Math.max(1,Math.abs(p.x-start.x)+Math.abs(p.y-start.y));
        if(dist<h||score<bias){h=dist;bias=score}
      }
    }
    // The tie-break is strictly under one cell, even for a long obstacle detour.
    const item={k,d,f:d+h+bias/(1+bias)*.9+h/(4*n)*.09};
    let i=heap.length;
    while(i>0){
      const j=(i-1)>>1;if(heap[j].f<=item.f)break;
      heap[i]=heap[j];i=j;
    }
    heap[i]=item;
  };
  const pop=()=>{
    const result=heap[0],last=heap.pop();
    if(heap.length){
      let i=0;
      for(;;){
        let j=i*2+1;if(j>=heap.length)break;
        if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;
        if(heap[j].f>=last.f)break;
        heap[i]=heap[j];i=j;
      }
      heap[i]=last;
    }
    return result;
  };
  cost[source]=1;prev[source]=source;insert(source,start.x,start.y,1);
  const step=[0,-1,1,0,0,1,-1,0];
  while(heap.length&&limit-->0){
    const {k,d}=pop();if(cost[k]!==d)continue;
    if(targets.has(k)){
      const path=[];for(let i=k;i!==source;i=prev[i])path.push({x:i%n,y:Math.floor(i/n)});
      return path.reverse();
    }
    const x=k%n,y=Math.floor(k/n);
    for(let j=0;j<8;j+=2){
      const u=x+step[j],v=y+step[j+1],t=u+v*n;
      if(cost[t]&&cost[t]<=d+1||stop.has(t)&&!targets.has(t)||!g.pass(u,v))continue;
      prev[t]=k;cost[t]=d+1;insert(t,u,v,d+1);
    }
  }
  return null;
}
