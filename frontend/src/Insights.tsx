import {useEffect,useState} from 'react'; import {inc,Kind,planOf,sum,typeOf} from './logic'; import {stats} from './Fun'; import {names,P,R,Row,useCount} from './ui'; import {Tanky} from './art';
export default function Insights(p:P){const{s,c,D,setD,setTab,t}=p,x=stats(p);
 const[view,setV]=useState(()=>localStorage.getItem('mti')??'Report'),pick=(v:string)=>{localStorage.setItem('mti',v);setV(v)};
 useEffect(()=>{const id=sessionStorage.getItem('mtfocus');if(!id)return;sessionStorage.removeItem('mtfocus');setTimeout(()=>{const el=document.getElementById(id);el?.scrollIntoView({behavior:'smooth',block:'center'});el?.classList.add('glow')},250)},[]);
 const held=c.all.filter(d=>d>=c.now&&c.pending(d)>0);
 const len=c.all.length,i=c.n-1,plan=(d:string)=>{const q=planOf(s,d);return q.commute+q.lunch+q.other};
 const graded=!!x.big,done=t>c.all[len-1],grade=!graded?'?':c.proj<0?'C':x.over<=2?'A':'B',end=useCount(c.proj);
 const why={'?':'Log your first spend or tap No spend to get a grade.',A:'Great! Money lasts and you rarely cross the plan.',B:`Money lasts, but ${x.over} days went over plan.`,C:'At this pace the money runs out. Cut back a little.'}[grade];
 const top=Math.max(1,...c.all.map(d=>Math.max(plan(d),sum(c.on(d))))),hi=Math.max(1,c.open,...c.trend),lo=Math.min(0,...c.trend);
 const X=(j:number)=>40+j*256/(len-1),Y=(v:number)=>110-(v-lo)/(hi-lo)*100,line=c.trend.map((v,j)=>`${X(j)},${Y(v)}`);
 const start=c.dayOpen,future=i>c.k;
 const kinds=['commute','lunch','snack','other'] as Kind[],colors=['#ffa23a','#2fd3a0','#ffd21f','#8b98ff'],spent=sum(c.tx);let acc=0;
 const pie=kinds.map((k,j)=>{const a=acc;acc+=spent?sum(c.tx.filter(y=>y.kind===k))/spent*100:0;return `${colors[j]} ${a}% ${acc}%`}).join();
 const tile=(icon:string,label:string,v:string)=><div key={label}><span>{icon}</span><b>{v}</b><small>{label}</small></div>;
 return <><div className="seg tabs">{['Report','Days','Money'].map(v=><button key={v} className={view===v?'sel':''} onClick={()=>pick(v)}>{{Report:'🏆',Days:'📈',Money:'💰'}[v]} {v}</button>)}</div>
 <div className="screen" key={view}>
 {view==='Report'&&<><section className={'card-grade g'+(graded?grade:'N')}><small>{done?'Month-end report card':'Report card so far'}</small>
   <div className="medalrow"><div className="medal">{grade}</div><Tanky mood={grade==='C'?'Critical':grade==='B'?'Warning':'Good'} party={grade==='A'}/></div><p>{why}</p>
   <div className="endbox"><small>Expected at month-end</small><strong>{R(end)}</strong></div>
   {!graded&&<button className="primary" onClick={()=>setTab('Today')}>Log today ›</button>}</section>
   <div className="stats">{[tile('💸','spent',R(spent)),tile('🐷','saved vs plan',R(x.saved)),tile('🔥','best streak',`${x.best} days`),tile('🌟','no-spend days',String(x.free)),tile('🍱','home lunches',String(x.home)),tile('⚠️','days over plan',String(x.over))]}</div>
   {x.big&&x.big.amt>0&&<section><Row a="Biggest spend" b={`${names[x.big.kind]} ${R(x.big.amt)}`}/></section>}</>}
 {view==='Days'&&<><section><div className="daynav"><button aria-label="Previous day" disabled={i===0} onClick={()=>setD(c.all[i-1])}>‹</button><h2>Day {c.n}</h2><button aria-label="Next day" disabled={i===len-1} onClick={()=>setD(c.all[i+1])}>›</button></div>
   <div className="flow"><span><small>Starts with</small><b>{R(start)}</b></span><span><small>{future?'Planned out':'Spent'}</small><b>{R(future?start-c.trend[i]:c.daySpent)}</b></span><span><small>{future?'Expected end':'Ends with'}</small><b>{R(c.trend[i])}</b></span></div>
   {c.dayAdded>0&&<p className="plus">+{R(c.dayAdded)} added this day</p>}
   <svg viewBox="0 0 300 124" className="graph">{[lo,(lo+hi)/2,hi].map(v=><g key={v}><line x1="40" x2="296" y1={Y(v)} y2={Y(v)}/><text x="0" y={Y(v)+3}>{R(v)}</text></g>)}<polyline points={line.slice(0,c.k+1).join(' ')}/><polyline className="dash" points={line.slice(c.k).join(' ')}/><circle cx={X(i)} cy={Y(c.trend[i])} r="5"/>{[0,9,19,len-1].map(j=><text key={j} x={X(j)-4} y="123">{j+1}</text>)}</svg>
   <h2>Plan and spend</h2><div className="bars">{c.all.map(d=><button key={d} aria-label={d} className={d===D?'on':''} onClick={()=>setD(d)}><i style={{height:plan(d)/top*100+'%'}}/><b style={{height:sum(c.on(d))/top*100+'%'}}/><small>{+d.slice(8)}</small></button>)}</div><p>Pale: plan. Pink: spent.</p></section>
   <section><h2>All {len} days</h2><div className="ledger"><small>Day</small><small>Plan</small><small>Spent</small><small>Left</small>{c.all.map((d,j)=><button key={d} className={d===D?'on':''} onClick={()=>setD(d)}><span><i className={'dot '+typeOf(s,d)}/>{j+1}</span><span>{R(plan(d))}</span><span>{R(sum(c.on(d)))}{inc(c.on(d))>0&&<em className="plus"> +{inc(c.on(d))}</em>}</span><b>{R(c.trend[j])}</b></button>)}</div></section></>}
 {view==='Money'&&<><section id="kept"><h2>🔒 Kept: {R(c.reserve)}</h2><p>Held back for what you still plan to spend.</p>{!held.length&&<p>Nothing is held back.</p>}{held.map(d=>{const q=planOf(s,d);return <Row key={d} a={`Day ${+d.slice(8)} · ${typeOf(s,d)}`} b={R(c.pending(d))+(q.commute&&q.lunch&&c.pending(d)===q.commute+q.lunch?` (⛽${q.commute} + 🍱${q.lunch})`:'')}/>})}</section>
   <section id="free"><h2>🎉 Free to use: {R(c.safe)}</h2><Row a="Started with" b={R(c.open)}/><Row a="Money added" b={'+ '+R(c.added)}/><Row a="Spent" b={'− '+R(spent)}/><Row a="Kept (above)" b={'− '+R(c.reserve)}/><Row a="Free to use" b={R(c.safe)}/></section>
   <section><h2>The month’s maths</h2><Row a="Started with" b={R(c.open)}/><Row a="Money added" b={'+ '+R(c.added)}/><Row a="Spent" b={'− '+R(spent)}/><Row a="Money left now" b={R(c.bal)}/><Row a="Still planned" b={'− '+R(c.reserve)}/><Row a="Likely tea/snacks" b={'− '+R(c.safe-c.proj)}/><Row a="Expected at month-end" b={R(c.proj)}/><Row a="Office trips left" b={String(c.future)}/></section>
   <section><h2>Where it went</h2><div className="donut" style={{background:spent?`conic-gradient(${pie})`:'#ece9f5'}}><span>{R(spent)}</span></div>{kinds.map((k,j)=><div className="row" key={k}><span><i className="dot" style={{background:colors[j]}}/>{names[k]}</span><b>{R(sum(c.tx.filter(y=>y.kind===k)))}</b></div>)}</section>
   <section><h2>Money in</h2>{!c.added&&<p>No money added this month.</p>}{c.tx.filter(y=>y.kind==='income').sort((a,b)=>a.date.localeCompare(b.date)).map(y=><Row key={y.id} a={`Day ${+y.date.slice(8)}: ${y.note||'Money added'}`} b={'+ '+R(y.amt)}/>)}</section></>}
 </div></>}
