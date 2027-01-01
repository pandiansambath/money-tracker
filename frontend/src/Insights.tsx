import {useState} from 'react'; import {sum,Kind} from './logic'; import {names,P,R,Row} from './ui';
export default function Insights({s,c}:P){const[i,setI]=useState(c.n-1),k=Math.min(i,c.all.length-1);
 const lo=Math.min(0,...c.trend),hi=Math.max(1,c.open,...c.trend),x=(j:number)=>44+j*250/(c.all.length-1),y=(v:number)=>120-(v-lo)/(hi-lo)*105;
 const pts=c.trend.map((v,j)=>`${x(j)},${y(v)}`),spent=sum(c.tx),total=(kind:Kind)=>sum(c.tx.filter(t=>t.kind===kind));
 return <><section><h2>Balance through the month</h2><p><b className="big">{R(c.trend[k])}</b> on day {k+1}{k>=c.n?' (projected)':''}</p>
   <svg viewBox="0 0 300 140" className="graph">{[lo,(lo+hi)/2,hi].map(v=><g key={v}><line x1="44" x2="294" y1={y(v)} y2={y(v)}/><text x="0" y={y(v)+3}>{R(v)}</text></g>)}
    <polyline points={pts.slice(0,c.n).join(' ')}/><polyline className="dash" points={pts.slice(c.n-1).join(' ')}/><circle cx={x(k)} cy={y(c.trend[k])} r="5"/>{[0,9,19,c.all.length-1].map(j=><text key={j} x={x(j)-4} y="136">{j+1}</text>)}</svg>
   <input type="range" aria-label="Pick a day" min="0" max={c.all.length-1} value={k} onChange={e=>setI(+e.target.value)}/><p>{c.proj<0?'You are spending too quickly.':'You are managing comfortably.'}</p></section>
  <section><h2>Where it went</h2>{(['commute','lunch','snack','other'] as Kind[]).map(n=><div key={n}><Row a={names[n]} b={R(total(n))}/><div className="bar"><i style={{width:`${spent?total(n)/spent*100:0}%`}}/></div></div>)}</section>
  <section><Row a="Starting balance" b={R(c.open)}/><Row a="Total spent" b={R(spent)}/><Row a="Unspent" b={R(c.bal)}/><Row a="Office days still to pay" b={String(c.future)}/><Row a="Future commute cost" b={R(c.future*s.commute)}/><Row a="Essential reserve" b={R(c.reserve)}/><Row a="Projected month-end" b={R(c.proj)}/></section></>}
