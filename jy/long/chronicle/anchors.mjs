// Additional story conditions only. progress.mjs owns route order, map access,
// inventory/party gates and the save format. No script here grants an event.
// Each native row accepts ANY of its listed proofs. Lines mean [K, T, last
// page], with 1 implied. A queued script or a partly read speech is not proof.
const native = {
  '144.3': { lines: [[30,101],[39,165],[41,168]], items: [137] },
  '144.4': { lines: [[32,113]] },
  '145.4': { companion: 1, items: [135] },
  '146.6': { lines: [[603,2246,2],[604,2246,2],[606,2244]] },
  '147.1': { lines: [[487,1709],[525,1911],[573,1767]] },
  '147.4': { lines: [[573,1767]], items: [183], companion: 51 },
  '148.4': { entered: 75 },
  '149.5': { entered: 14 },
  '150.1': { lines: [[609,2259,3],[609,2267],[610,2269],[616,2311]] },
  '150.4': { lines: [[616,2311]], companion: 25 },
  '151.1': { lines: [[187,656],[232,768]], items: [179] },
  '151.7': { lines: [[239,787]], items: [161,125] },
  '152.1': { lines: [[620,2331,2],[620,2332]], items: [159] },
  '153.2': { lines: [[390,1261],[396,1297]], items: [124] },
  '153.3': { lines: [[396,1297],[409,1414]], items: [124], companion: 58 },
  '153.6': { lines: [[436,1473],[436,1493],[436,1474,4]], companion: 59 },
  '154.3': { lines: [[335,49,2],[335,50]], companion: 38 },
  '154.5': { lines: [[343,1166],[344,1166],[350,1171]], items: [132] },
  '155.1': { lines: [[82,312],[109,430]], items: [190] }
};
// Each list means any one completed account. These links can only open
// optional stories and street scenes. No book depends on a side trip.
const after = {
  '144.s1.1': ['144.1'], '144.s2.1': ['144.1'],
  '145.s1.1': ['145.1'], '145.s2.1': ['145.1'],
  '146.s1.1': ['146.2'], '146.s2.1': ['146.4'], '146.s3.1': ['146.4'],
  '147.s1.1': ['147.1'], '147.s2.1': ['147.6'],
  '148.s1.1': ['148.3'], '148.s2.1': ['148.4'],
  '148.s3.1': ['148.s2.2','hz-ghost','148.5'],
  '149.s1.1': ['149.1'],
  '150.s1.1': ['150.3'],
  '151.s1.1': ['151.1'], '151.s2.1': ['151.6'],
  '152.s3.1': ['152.1'], '152.s4.1': ['152.s3.2','152.3'], '152.s5.1': ['152.1'],
  '153.s1.1': ['153.1'], '153.s2.1': ['153.2'], '153.s3.1': ['153.1'],
  '153.s4.1': ['153.4'], '153.s5.1': ['153.s4.3','153.5'],
  '154.s1.1': ['154.3'], '154.s2.1': ['154.5'],
  '156.s1.1': ['156.3'], '156.s2.1': ['156.4'],
  'bj-street': ['150.s1.2'], 'bj-tea': ['150.s1.2'],
  'hz-mask': ['148.4'], 'hz-wine': ['hz-mask'], 'hz-stove': ['hz-wine'], 'hz-ghost': ['hz-stove'],
  'xy-city': ['148.7'], 'xy-door': ['xy-city'], 'xy-camp': ['xy-door'],
  'xy-wall': ['153.1'], 'xy-han': ['xy-wall'], 'xy-stars': ['153.6'],
  'hz-tide': ['152.s4.2','152.3'], 'bj-sword': ['152.6']
};
function recorded(v,key,resume=false) {
  const parts = /^(\d{3})\.(?:s(\d+)\.)?(\d+)$/.exec(key);
  if (!parts) return v?.outings?.includes(key) || (resume && !!v?.talks?.[key]);
  const id = parts[2] ? Number(parts[1])*100 + Number(parts[2]) : Number(parts[1]);
  const r = v?.records?.[id], n = Number(parts[3])-1;
  return r?.steps?.length > n || v?.journal?.includes(key) || (resume && r?.inFlight?.n === n);
}
function heard(v,script,talk,lastPage=1) {
  return v?.hearings?.some(h => h[0] === talk && h[1] === script && h[3] >= lastPage);
}
export function originOpen(v,s,key) {
  if (typeof key !== 'string') return true;
  if (key.startsWith('#')) key = key.slice(1);
  const rule = Object.hasOwn(native,key) && native[key];
  const previous = Object.hasOwn(after,key) && after[key];
  if (!rule && !previous) return true;
  if (recorded(v,key,true)) return true;
  if (previous) return previous.some(k => recorded(v,k));
  const owns = i => s?.items?.[i] > 0 || v?.proof?.includes(i);
  const book = Number(key.slice(0,3));
  if (owns(book) || v?.books?.includes(book) || owns(189)) return true;
  // Seeing an entrance on the map, or opening it by script, isn't a visit.
  if (rule.entered != null) return !!(v?.visited?.includes(rule.entered) ||
    (s?.kind === 'scene' && s.scene === rule.entered));
  if (rule.items?.some(owns)) return true;
  const id = rule.companion;
  if (id && (v?.companions?.includes(id) || s?.party?.some(u => u.id === id))) return true;
  if (rule.lines?.some(line => heard(v,...line))) return true;
  // Original saves can predate the diary. The first recorded Nanxian line
  // identifies a new run. Never invent missing journal entries on migration.
  return !!(s?.notifyFailed || (s?.slot > 0 && !heard(v,821,2565)));
}
