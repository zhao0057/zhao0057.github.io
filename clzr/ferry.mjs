// Docked ferries share the travelling hulls, but the traveller on each
// world animation frame is baked into its art. Patch the bow locally
// and cache the resulting tile once per orientation.
const ferries = {
  w3715: [true, false],
  w3723: [true, true],
  w3719: [false, false],
  w3727: [false, true],
};
const tiles = new Map();

function path(c, points, closed = false) {
  c.beginPath();
  c.moveTo(...points[0]);
  for (const point of points.slice(1)) c.lineTo(...point);
  if (closed) c.closePath();
}

function fill(c, points, color) {
  path(c, points, true);
  c.fillStyle = color;
  c.fill();
}

function line(c, points, color, width) {
  path(c, points);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

const aft = {
  mask: [[263,93],[292,96],[311,107],[309,126],[320,147],[311,167],[309,186],[313,217],
         [302,223],[276,221],[263,216],[267,198],[263,184],[264,161],[258,141],[260,124],[255,118]],
  deck: [[240,190],[343,151],[324,205],[309,224],[275,256],[240,246]],
  rim: [[239,194],[348,151]],
  rig: [[261,67],[321,149]],
  plank: -.45,
  rows: [196,209,221,234,248],
  hull: [[273,257],[308,226],[322,208],[342,153]],
};
const fore = {
  mask: [[261,149],[280,148],[304,159],[307,180],[313,207],[311,224],[301,231],[302,248],
         [310,272],[303,278],[263,279],[264,258],[265,248],[255,237],[254,226],[262,211],
         [258,202],[262,188],[256,177],[255,162]],
  deck: [[234,192],[348,251],[360,275],[274,282],[235,274]],
  rim: [[237,197],[355,255]],
  rig: [[276,124],[332,250]],
  plank: .43,
  rows: [202,215,229,242,256,269],
  hull: [[231,269],[271,280],[321,280],[363,275]],
};

function emptyBow(c, design) {
  const {mask,deck,rim,rig,plank,rows,hull} = design;
  c.save();
  path(c,mask,true);
  c.clip();
  c.clearRect(247,87,85,202);

  const wood=c.createLinearGradient(264,183,299,272);
  wood.addColorStop(0,'#b47b45');
  wood.addColorStop(.63,'#a76d3d');
  wood.addColorStop(1,'#ab7749');
  fill(c,deck,wood);
  c.save();
  path(c,deck,true);
  c.clip();
  for(const y of rows) {
    const across=k=>[[221,y+k],[346,y+k+125*plank]];
    line(c,across(0),'#795231',1.8);
    line(c,across(2),'#c18a52',1.3);
    for (const x of [239+(y%5)*3,276+(y%7)*3,312-(y%3)*5]) {
      const at=y+(x-221)*plank+5;
      line(c,[[x,at],[x+7,at+4*plank]],'#966139',1.4);
    }
  }
  c.restore();

  line(c,rim,'#352c29',13);
  line(c,rim.map(([x,y])=>[x,y-3]),'#c69555',3.7);
  line(c,rim.map(([x,y])=>[x,y-5]),'#ead19a',1.5);
  line(c,hull,'#332a24',7);
  line(c,hull.map(([x,y])=>[x,y-2]),'#d3a56a',2);
  line(c,rig,'#3a241a',2.8);
  line(c,rig.map(([x,y])=>[x+.6,y]),'#6e5239',.7);
  c.restore();
}

function slackWater(c,w,h){
  // Leave the shadow and a little wash at the hull. The wide pale wake on
  // the moving boat spills past the quay edge in the docked composition.
  const top=Math.floor(h*.5);
  const frame=c.getImageData(0,top,w,h-top);
  const rgba=frame.data;
  for(let i=0;i<rgba.length;i+=4){
    const r=rgba[i],g=rgba[i+1],b=rgba[i+2];
    if(g-r>10&&b-r>8)rgba[i+3]*=.34;
  }
  c.putImageData(frame,0,top);
}

export function mooredFerry(key, image, art) {
  const design=ferries[key];
  if(!design)return null;
  if(tiles.has(key))return tiles.get(key);
  const [page,sx,sy,w,h,...metadata]=art;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const context=canvas.getContext('2d',{willReadFrequently:true});
  if(!context)return null;
  context.drawImage(image,sx,sy,w,h,0,0,w,h);
  slackWater(context,w,h);
  if(design[1]){context.translate(w,0);context.scale(-1,1)}
  emptyBow(context,design[0]?aft:fore);
  const result={img:canvas,art:[page,0,0,w,h,...metadata]};
  tiles.set(key,result);
  return result;
}
