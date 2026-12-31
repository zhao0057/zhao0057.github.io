// 同一套网页工具图标与按键。书、行囊、查探与《金庸群侠传》Web 版保持一致。
const paths={
  log:'<path d="M8 26h17V5H9c-5 0-5 6 0 6h16M5 8v15c0 2 1 3 3 3m4-10h8m-8 5h6"/>',
  map:'<path d="M3 7l9-4 9 4 8-4v22l-8 4-9-4-9 4zM12 3v22M21 7v22"/><circle cx="16" cy="14" r="2"/>',
  bag:'<path d="M11 11 8 5q4 2 7-1l3 2 6-1-4 6M11 11C8 13 4 17 4 23c0 7 24 7 24 0 0-6-5-11-8-12M10 11h12m-6 0 4 5 4-1m-8-4-3 6"/><circle cx="16" cy="22" r="3"/>',
  party:'<path d="M7 5h20v22H7q-3 0-3-3V8q0-3 3-3Zm2 0v22M4 10h5m-5 5h5m-5 5h5m5-9h8m-8 5h6m-6 5h8"/>',
  find:'<circle cx="14" cy="14" r="9"/><path d="m21 21 7 7M10 14h8m-4-4v8"/>',
  zoom:'<path d="M4 12V5h7m10 0h7v7M4 20v7h7m10 0h7v-7"/><circle cx="16" cy="16" r="5"/>',
  menu:'<path d="M4 7h24M4 16h24M4 25h24"/>',
  exit:'<path d="M15 4H5v24h10m-3-12h17l-6-6m6 6-6 6"/>'
};
export const vector=k=>'<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>';
export function toolbar(app){
  const pace=app.pace(),mode=['近景','标准','远景','超远'][app.opt.zoom];
  const items=[['log','江湖行记　J','行记'],['map','山河图　M'],['bag','行囊　I / B'],['party','同行侠客　C'],['find','面向目标互动　E'],['zoom','镜头距离 · '+mode+'　F2'],['speed','移动速度　V'],['menu','游戏菜单　Esc']];
  return items.map(([k,name,label])=>'<button type="button" data-tool="'+k+'" title="'+name+'" aria-label="'+name.split('　')[0]+'" class="'+(label?'long':'circle')+(k==='speed'&&pace>1?' on':'')+'">'+(k==='speed'?pace+'×':vector(k)+(label?'<span>'+label+'</span>':''))+'</button>').join('');
}
