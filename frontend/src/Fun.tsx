import {AUTO,planOf,sum,typeOf} from './logic'; import {names,P,R,Row} from './ui';
export function stats({s,c}:P){const past=c.all.slice(0,c.k+1),spent=(d:string)=>c.on(d).some(x=>x.kind!=='income'&&x.note!==AUTO),logged=past.filter(spent),plan=(d:string)=>planOf(s,d).commute+planOf(s,d).lunch+planOf(s,d).other,ok=(d:string)=>spent(d)&&sum(c.on(d))<=plan(d);
 let i=c.k,streak=0,best=0,run=0;if(!spent(past[i]))i--;while(i>=0&&ok(past[i])){streak++;i--}
 past.forEach(d=>{run=ok(d)?run+1:0;best=Math.max(best,run)});
 const spends=c.tx.filter(x=>x.kind!=='income');
 return{streak,best,saved:logged.reduce((a,d)=>a+Math.max(0,plan(d)-sum(c.on(d))),0),over:logged.filter(d=>sum(c.on(d))>plan(d)).length,
  home:spends.filter(x=>x.note==='Brought lunch').length,free:logged.filter(d=>!sum(c.on(d))).length,big:[...spends].sort((a,b)=>b.amt-a.amt)[0]}}
export function UsualDay(p:P){const{s,c,D,put,edit,ask}=p,q=planOf(s,D);
 if(typeOf(s,D)!=='office'||c.on(D,'commute').length||c.on(D,'lunch').length)return null;
 return <button className="usual" onClick={()=>ask(`Add petrol ${R(q.commute)} and lunch ${R(q.lunch)} on ${D}?`,()=>edit(m=>({...m,tx:[...m.tx,...(['commute','lunch'] as const).map(kind=>({id:crypto.randomUUID(),date:D,kind,amt:q[kind],note:''}))]})))}>⚡ Usual day · petrol {R(q.commute)} + lunch {R(q.lunch)}</button>}
export function Rewards(p:P){const x=stats(p),fill=Math.min(1,x.saved/1000);
 const badges:[string,string,boolean][]=[['🔥','3-day streak',x.best>=3],['🚀','7-day streak',x.best>=7],['🍱','Home lunch hero',x.home>=3],['🌟','3 no-spend days',x.free>=3],['💎','₹500 saved',x.saved>=500]];
 return <section><h2>Your savings jar</h2><div className="jarrow"><svg viewBox="0 0 80 100" className="jar"><clipPath id="j"><path d="M16 20h48q10 8 10 22v40q0 14-14 14H20Q6 96 6 82V42q0-14 10-22z"/></clipPath><g clipPath="url(#j)"><rect x="0" y={96-76*fill} width="80" height={76*fill} fill="#ffd21f" className="gold"/>{Array.from({length:Math.ceil(fill*12)},(_,i)=><circle key={i} cx={18+(i%4)*15} cy={88-Math.floor(i/4)*22} r="7" fill="#ffb300" stroke="#1b1144"/>)}</g><path d="M16 20h48q10 8 10 22v40q0 14-14 14H20Q6 96 6 82V42q0-14 10-22z" fill="none" stroke="#1b1144" strokeWidth="3"/><rect x="18" y="6" width="44" height="14" rx="5" fill="#ff7bac" stroke="#1b1144" strokeWidth="3"/></svg>
  <div><b className="big">{R(x.saved)}</b><p>saved against plan · jar full at ₹1,000</p><p>🔥 {x.streak}-day streak</p></div></div>
  <div className="badges">{badges.map(([icon,name,got])=><div key={name} className={got?'got':''}><span>{got?icon:'🔒'}</span>{name}</div>)}</div></section>}
export function Report(p:P){const x=stats(p),{c,t}=p,done=t>c.all[c.all.length-1],grade=c.proj<0?'C':x.over<=2?'A':'B';
 return <section className="report"><h2>{done?'Month-end report card':'Report card so far'}</h2><div className="grade">{grade}</div>
  <Row a="Money added" b={R(c.added)}/><Row a="Total spent" b={R(sum(c.tx))}/><Row a="Saved against plan" b={R(x.saved)}/><Row a="Biggest spend" b={x.big?.amt?`${names[x.big.kind]} ${R(x.big.amt)}`:'None yet'}/><Row a="Days over plan" b={String(x.over)}/><Row a="No-spend days" b={String(x.free)}/><Row a="Home lunches" b={String(x.home)}/><Row a="Best streak" b={`${x.best} days`}/></section>}
