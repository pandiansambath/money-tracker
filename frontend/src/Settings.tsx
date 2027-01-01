import {useState} from 'react'; import Account from './Account'; import {month} from './logic'; import {Icon,P,R} from './ui';
export default function Settings({s,c,save,edit,ask}:P){
 const[a,setA]=useState(String(s.commute)),[b,setB]=useState(String(s.lunch)),[o,setO]=useState(String(month(s,c.m).start??''));
 const csv=()=>{const rows=Object.values(s.months).flatMap(m=>m.tx).sort((x,y)=>x.date.localeCompare(y.date)),q=(v:string)=>'"'+v.replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob(['date,type,amount,note\n'+rows.map(x=>[x.date,x.kind,x.amt,q(x.note)].join()).join('\n')]));l.download='money.csv';l.click()};
 const field=(label:string,icon:string,v:string,set:(v:string)=>void,hint='')=><div className="ask"><label><i><Icon n={icon}/></i>{label}<input type="number" inputMode="numeric" min="0" value={v} placeholder={hint} onChange={e=>set(e.target.value)}/></label></div>;
 return <div key={c.m}><Account s={s} save={save} ask={ask}/>{field('Petrol per office day','commute',a,setA)}{field('Lunch per office day','lunch',b,setB)}{field('Starting money this month','income',o,setO,`Carried over: ${c.open}`)}
  <button className="primary" disabled={a===''||b===''} onClick={()=>ask(`Save petrol ${R(+a)}, lunch ${R(+b)}${o===''?'':', start '+R(+o)}?${+a>1000||+b>500?' These amounts look high.':''}`,()=>{save(x=>({...x,commute:Math.max(0,+a),lunch:Math.max(0,+b)}));edit(m=>({...m,start:o===''?undefined:Math.max(0,+o)}))})}>Save settings</button>
  <div className="tiles"><button onClick={()=>ask('Download all entries as CSV?',csv)}><span>📤</span>Export CSV</button>
  <button onClick={()=>ask('Sign out? Unsynced entries on this phone will be lost.',()=>{['mtt','mt','mtv'].forEach(k=>localStorage.removeItem(k));location.reload()})}><span>👋</span>Sign out</button>
  <button className="danger" onClick={()=>ask('Erase this month’s entries, plans, day changes and starting money?',()=>edit(()=>({types:{},tx:[]})))}><span>🗑️</span>Reset month</button></div></div>}
