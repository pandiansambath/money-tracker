import {planOf,sum,typeOf,weekday} from './logic'; import {names,P,R,Row} from './ui'; import DayTypePicker from './DayType'; import PlanBox from './PlanBox';
export default function Calendar(p:P){const{s,c,D,setD,open}=p;
 return <><div className="cal">{[...'SMTWTFS'].map((d,i)=><small key={i}>{d}</small>)}{Array.from({length:weekday(c.all[0])},(_,i)=><i key={i}/>)}{c.all.map(d=>{const q=planOf(s,d);return <button key={d} className={typeOf(s,d)+(d===D?' on':'')} onClick={()=>setD(d)}>{+d.slice(8)}<small>{c.on(d).length?R(sum(c.on(d))):q.commute+q.lunch?'~'+R(q.commute+q.lunch):''}</small></button>})}</div>
  <p>~ means planned. Plain amounts are spent.</p>
  <DayTypePicker {...p}/><PlanBox key={D+c.planned} {...p}/>
  <section><h2>{D}</h2><Row a="Planned" b={R(c.planned)}/><Row a="Spent" b={R(c.daySpent)}/><Row a="Closing balance" b={R(c.trend[c.n-1])}/>{c.on(D).map(x=><button className="wide" key={x.id} onClick={()=>open(x.kind,x.amt,x)}>{names[x.kind]} · {R(x.amt)} ✎</button>)}</section></>}
