// ScoutForge analysis engine — pure functions, no DOM. Works in browser + Node tests.
export const METRICS = ['acs','kda','kast','adr','hs','clutch','entry','util','consistency'];
export const WEIGHTS = {acs:.20,kda:.16,kast:.12,adr:.14,hs:.05,clutch:.10,entry:.08,util:.08,consistency:.07};

export function percentile(values, v){
  const below = values.filter(x=>x<v).length;
  const equal = values.filter(x=>x===v).length;
  return Math.round(100*(below+0.5*equal)/values.length);
}

export function ratePlayers(players){
  const cols = {}; for(const m of METRICS) cols[m]=players.map(p=>p[m]);
  return players.map(p=>{
    const pct={}; let score=0;
    for(const m of METRICS){ pct[m]=percentile(cols[m],p[m]); score+=pct[m]*WEIGHTS[m]; }
    const confidence = Math.min(1, p.maps/40); // sample-size shrinkage
    const rating = Math.round((score*confidence + 50*(1-confidence))*10)/10;
    const sorted=[...METRICS].sort((a,b)=>pct[b]-pct[a]);
    return {...p, pct, rating, grade: rating>=75?'S':rating>=65?'A':rating>=55?'B':rating>=45?'C':'D',
      strengths: sorted.slice(0,3), weaknesses: sorted.slice(-2).reverse()};
  }).sort((a,b)=>b.rating-a.rating);
}

export function roleFit(p){
  const fits={
    Duelist: .4*p.pct.acs+.3*p.pct.entry+.3*p.pct.adr,
    Initiator: .4*p.pct.util+.3*p.pct.kast+.3*p.pct.consistency,
    Controller: .35*p.pct.util+.35*p.pct.kast+.3*p.pct.clutch,
    Sentinel: .4*p.pct.clutch+.3*p.pct.kast+.3*p.pct.consistency,
    Flex: .25*p.pct.acs+.25*p.pct.util+.25*p.pct.kast+.25*p.pct.consistency};
  return Object.entries(fits).map(([role,score])=>({role,score:Math.round(score)})).sort((a,b)=>b.score-a.score);
}

export function teamSummary(rated){
  const by={};
  for(const p of rated){ (by[p.team]??=[]).push(p); }
  return Object.entries(by).map(([team,ps])=>({team,tag:ps[0].tag,
    rating:Math.round(10*ps.reduce((s,p)=>s+p.rating,0)/ps.length)/10,
    star:ps[0].name, weakest:ps[ps.length-1].name})).sort((a,b)=>b.rating-a.rating);
}

export function compare(a,b){
  return METRICS.map(m=>({metric:m,a:a[m],b:b[m],delta:Math.round((a[m]-b[m])*100)/100,
    winner:a[m]===b[m]?'tie':a[m]>b[m]?a.name:b.name}));
}

export function scoutReport(p, rank){
  const fits=roleFit(p);
  return [`# Scouting Report — ${p.name} (${p.tag})`,
    `Role: ${p.role} · Maps: ${p.maps} · Rating: ${p.rating}/100 (grade ${p.grade}, rank #${rank})`,
    `Best role fit: ${fits[0].role} (${fits[0].score}), then ${fits[1].role} (${fits[1].score}).`,
    `Strengths: ${p.strengths.map(m=>`${m.toUpperCase()} ${p.pct[m]}th pct`).join(', ')}.`,
    `Watch-outs: ${p.weaknesses.map(m=>`${m.toUpperCase()} ${p.pct[m]}th pct`).join(', ')}.`,
    p.maps<25?`Caution: only ${p.maps} maps — rating shrunk toward league average.`:'Sample size is sufficient for a stable read.',
    `Verdict: ${p.rating>=65?'Priority target — schedule trial.':p.rating>=55?'Viable option — monitor next split.':'Development prospect — not ready for starting roster.'}`].join('\n');
}

export function parseCSV(text){
  const [head,...rows]=text.trim().split(/\r?\n/);
  const keys=head.split(',').map(s=>s.trim());
  return rows.filter(r=>r.trim()).map(r=>{
    const vals=r.split(',').map(s=>s.trim()); const o={};
    keys.forEach((k,i)=>{ const n=Number(vals[i]); o[k]=Number.isNaN(n)?vals[i]:n; });
    return o; });
}
