// One input advances exactly one cell on the original isometric map.
// The same facing is used for walking, examining objects and aiming in battle.
import {DIR} from './game.mjs';

export const directions={up:0,right:1,left:2,down:3};
export const headings={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'};

export function stepRule(g,dir,p=g.s){
  const face=directions[dir], [dx,dy]=DIR[face];
  const to={x:p.x+dx,y:p.y+dy};
  if(g.sc<0&&to.x>=0&&to.y>=0&&to.x<480&&to.y<480){
    const enter=g.gates.get(to.y*480+to.x);
    if(enter!=null)return {to,face,enter};
  }
  return g.pass(to.x,to.y)?{to,face}:{face};
}

// A held stick near a screen axis must not alternate between two map axes.
export function stickDirection(dx,dy,old=''){
  const distance=Math.hypot(dx,dy);
  if(distance<9)return '';
  const band=.12*distance;
  if(old){
    if(Math.abs(dx)<band)dx=old==='up'||old==='right'?1:-1;
    if(Math.abs(dy)<band)dy=old==='right'||old==='down'?1:-1;
  }
  if(dx===0)return dy<0?'up':'down';
  if(dy===0)return dx<0?'left':'right';
  return dx>0?(dy<0?'up':'right'):(dy<0?'left':'down');
}
