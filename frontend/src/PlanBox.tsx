import {useState} from 'react'; import {planOf} from './logic'; import {P,R} from './ui';
export default function PlanBox({s,D,edit,ask}:P){const p=planOf(s,D),[a,setA]=useState(String(p.commute)),[b,setB]=useState(String(p.lunch)),changed=+a!==p.commute||+b!==p.lunch;
 return <section className="plan"><h2>Planned for this day</h2><div><label>Petrol ₹<input type="number" min="0" value={a} onChange={e=>setA(e.target.value)}/></label><label>Lunch ₹<input type="number" min="0" value={b} onChange={e=>setB(e.target.value)}/></label></div>
 <button className="primary" disabled={!changed} onClick={()=>ask(`Plan ${R(+a)} petrol and ${R(+b)} lunch on ${D}?`,()=>edit(m=>({...m,plan:{...m.plan,[D]:{commute:Math.max(0,+a),lunch:Math.max(0,+b)}}})))}>Update plan</button></section>}
