import {useState} from 'react'; import {planOf,typeOf} from './logic'; import {P,R} from './ui';
export default function PlanBox({s,D,edit,ask}:P){const p=planOf(s,D),office=typeOf(s,D)==='office',[v,setV]=useState({commute:String(p.commute),lunch:String(p.lunch),other:String(p.other)});
 const next={commute:office?Math.max(0,+v.commute):0,lunch:office?Math.max(0,+v.lunch):0,other:Math.max(0,+v.other)},changed=next.commute!==p.commute||next.lunch!==p.lunch||next.other!==p.other;
 const field=(k:keyof typeof v,label:string)=><label>{label}<input type="number" inputMode="numeric" min="0" value={v[k]} onFocus={e=>e.target.select()} onChange={e=>setV({...v,[k]:e.target.value})}/></label>;
 return <section><h2>{office?'Office day plan':'Day at home: expected spend'}</h2>{office&&<div className="two">{field('commute','Petrol ₹')}{field('lunch','Lunch ₹')}</div>}{field('other',office?'Anything else ₹':'Groceries, bills, outing… ₹')}
 <button className="primary" disabled={!changed} onClick={()=>ask(`Plan ${R(next.commute+next.lunch+next.other)} for ${D}?`,()=>edit(m=>({...m,plan:{...m.plan,[D]:next}})))}>Update plan</button></section>}
