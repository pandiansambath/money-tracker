import {Rewards,UsualDay} from './Fun'; import {typeOf} from './logic'; import PlanBox from './PlanBox'; import {planOf} from './logic';
import {Icon,names,P,R,Row,useCount} from './ui'; import DayTypePicker from './DayType'; import {Quick,Road,Tanky} from './art'; import {sum} from './logic';
export default function Today(p:P){const{s,c,D,open,edit,ask}=p,bal=useCount(c.bal),left=Math.max(0,c.allow-c.spent);
 const say={Excellent:'Super saver! Keep going.',Good:'Nice and steady.',Warning:'Oops, a bit over today.',Critical:'Help! Money may run out.'}[c.status as 'Good'];
 const warns=[c.spent>c.allow&&`You spent ${R(c.spent-c.allow)} over this day’s allowance.`,c.safe<0&&`Office days ahead are short by ${R(-c.safe)}.`,c.proj<0&&'At this pace the money runs out before month-end.',c.bal<2*s.commute&&'Less than two office commutes left.'].filter(Boolean) as string[];
 return <>
  <section className={'hero '+c.status}><div><small>Money left</small><strong>{R(bal)}</strong><em>{say}</em></div><Tanky mood={c.status} sleepy={['weekend','holiday'].includes(typeOf(s,D))&&!c.on(D).length} party={c.on(D).length>0&&!c.daySpent}/>
   <p>{c.proj>=0?`You’ll reach month-end with about ${R(c.proj)} 🎉`:`You’ll be ${R(-c.proj)} short by month-end`}</p></section>
  <div className="trio"><div><small>Can spend today</small><b>{R(left)}</b></div><div><small>Spent today</small><b>{R(c.spent)}</b></div><div><small>Safe money</small><b>{R(c.safe)}</b></div></div>
  {warns.map(w=><p className="warn" key={w}>{w}</p>)}
  <h2>Your road this month</h2><Road {...p}/>
  <h2>Where are you on {new Date(D+'T00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:'UTC'})}?</h2><DayTypePicker {...p}/><PlanBox key={D+c.planned} {...p}/>
  <h2>Add something</h2><UsualDay {...p}/><Quick {...p}/>
  <Rewards {...p}/><section><h2>Entries</h2>{!c.on(D).length&&<p>Nothing yet. Tap a colourful button to add.</p>}
   {c.on(D).map(x=><div className="entry" key={x.id}><button onClick={()=>open(x.kind,x.amt,x)}><Icon n={x.kind}/><span>{x.note||names[x.kind]}</span><b>{R(x.amt)}</b></button><button aria-label="Delete" onClick={()=>ask(`Delete ${names[x.kind]} ${R(x.amt)}?`,()=>edit(m=>({...m,tx:m.tx.filter(y=>y.id!==x.id)})))}><Icon n="trash"/></button></div>)}
   <Row a="Opening balance" b={R(c.dayOpen)}/><Row a="Planned commute / lunch" b={`${R(planOf(s,D).commute)} / ${R(planOf(s,D).lunch)}`}/><Row a="Actual commute / lunch" b={`${R(sum(c.on(D,'commute')))} / ${R(sum(c.on(D,'lunch')))}`}/><Row a="Closing balance" b={R(c.trend[c.n-1])}/></section></>}
