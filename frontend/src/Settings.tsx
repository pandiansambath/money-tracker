import {useState} from 'react';
import {month} from './logic'; import {P,R} from './ui';
export default function Settings({s,c,save,edit,ask}:P){
 const[a,setA]=useState(String(s.commute)),[b,setB]=useState(s.lunch),[o,setO]=useState(String(month(s,c.m).start??''));
 const csv=()=>{const rows=Object.values(s.months).flatMap(m=>m.tx).sort((a,b)=>a.date.localeCompare(b.date)),q=(v:string)=>'"'+v.replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['date,type,amount,note\n'+rows.map(x=>[x.date,x.kind,x.amt,q(x.note)].join()).join('\n')]));a.download='money.csv';a.click()};
 return <section key={c.m}>
  <label>Usual lunch per office day: {R(b)}<input type="range" min="0" max="90" step="10" value={b} onChange={e=>setB(+e.target.value)}/></label>
  <label>Usual petrol per office day<input type="number" min="0" value={a} onChange={e=>setA(e.target.value)}/></label>
  <label>Starting balance this month (blank carries over)<input type="number" value={o} placeholder={String(c.open)} onChange={e=>setO(e.target.value)}/></label>
  <button className="primary" onClick={()=>ask('Save these settings?',()=>{save(x=>({...x,commute:Math.max(0,+a),lunch:b}));edit(m=>({...m,start:o===''?undefined:+o}))})}>Save settings</button>
  <button onClick={csv}>Export all as CSV</button> <button onClick={()=>ask('Erase this month’s entries, plans and day changes?',()=>edit(()=>({types:{},tx:[]})))}>Reset this month</button></section>}
