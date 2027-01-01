import {Quick} from './art';
import {sum,typeOf,weekday} from './logic'; import {names,P,R,Row} from './ui'; import DayTypePicker from './DayType';
export default function Calendar(p:P){const{s,c,D,t,setD,open}=p;
 return <><div className="cal">{[...'SMTWTFS'].map((d,i)=><small key={i}>{d}</small>)}{Array.from({length:weekday(c.all[0])},(_,i)=><i key={i}/>)}{c.all.map(d=><button key={d} className={typeOf(s,d)+(d===D?' on':'')} onClick={()=>setD(d)}>{+d.slice(8)}<small>{c.on(d).length?R(sum(c.on(d))):''}</small></button>)}</div>
  <p className="legend">{['office','wfh','weekend','leave','holiday'].map(x=><span className={x} key={x}>{x}</span>)}</p>
  <DayTypePicker {...p}/>
  <section><Row a="Date" b={D}/><Row a="Planned" b={R(c.planned)}/><Row a="Actual" b={R(c.spent)}/>{D<=t&&<Row a="Closing balance" b={R(c.trend[c.n-1])}/>}<Row a="Projected month-end" b={R(c.proj)}/>{c.on(D).map(x=><button className="wide" key={x.id} onClick={()=>open(x.kind,x.amt,x)}>{x.note||names[x.kind]} · {R(x.amt)} ✎</button>)}</section><h2>Add to {D}</h2><Quick {...p}/></>}
