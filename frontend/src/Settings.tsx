import {month} from './logic'; import {P,R} from './ui';
export default function Settings({s,c,save,edit}:P){
 const csv=()=>{const rows=Object.values(s.months).flatMap(m=>m.tx).sort((a,b)=>a.date.localeCompare(b.date)),q=(v:string)=>'"'+v.replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['date,type,amount,note\n'+rows.map(x=>[x.date,x.kind,x.amt,q(x.note)].join()).join('\n')]));a.download='money.csv';a.click()};
 return <section>
  <label>Lunch kept aside per office day: {R(s.lunch)}<input type="range" min="0" max="90" step="10" value={s.lunch} onChange={e=>save(x=>({...x,lunch:+e.target.value}))}/></label>
  <label>Commute per office day<input type="number" min="0" value={s.commute} onChange={e=>save(x=>({...x,commute:Math.max(0,+e.target.value)}))}/></label>
  <label>Starting balance this month (blank carries over)<input type="number" value={month(s,c.m).start??''} placeholder={String(c.open)} onChange={e=>edit(m=>({...m,start:e.target.value===''?undefined:+e.target.value}))}/></label>
  <button onClick={csv}>Export all as CSV</button> <button onClick={()=>confirm('Erase this month’s entries and day changes?')&&edit(()=>({types:{},tx:[]}))}>Reset this month</button></section>}
