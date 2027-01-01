import {useState} from 'react'; import Account from './Account'; import {month} from './logic'; import {Icon,P,R} from './ui';
export default function Settings({s,c,save,edit,ask}:P){
 const[a,setA]=useState(String(s.commute)),[b,setB]=useState(String(s.lunch)),[o,setO]=useState(String(month(s,c.m).start??''));
 const csv=()=>{const rows=Object.values(s.months).flatMap(m=>m.tx).sort((x,y)=>x.date.localeCompare(y.date)),q=(v:string)=>'"'+v.replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob(['date,type,amount,note\n'+rows.map(x=>[x.date,x.kind,x.amt,q(x.note)].join()).join('\n')]));l.download='money.csv';l.click()};
 const field=(label:string,icon:string,v:string,set:(v:string)=>void,hint='')=><label className="item"><span><Icon n={icon}/></span>{label}<input type="number" inputMode="numeric" min="0" value={v} placeholder={hint} onChange={e=>set(e.target.value)}/></label>;
 const[add,setAdd]=useState<{name:string;amt:string;emoji:string}|null>(null),items=s.extras??[];
 return <div key={c.m}><details className="fold" open><summary>⛽ Daily amounts</summary><div className="items">{field('Petrol','commute',a,setA)}{field('Lunch','lunch',b,setB)}
   {items.map(x=><div className="item" key={x.id}><span>{x.emoji}</span>{x.name}<b>{R(x.amt)}</b><button aria-label={'Remove '+x.name} onClick={()=>ask(`Delete ${x.name} from office days?`,()=>save(y=>({...y,extras:y.extras?.filter(z=>z.id!==x.id)})))}>✕</button></div>)}
   {items.length<8&&<button className="item plus-item" onClick={()=>setAdd({name:'',amt:'',emoji:'☕'})}><span>＋</span>Add item</button>}</div>
  {add&&<div className="adder"><div className="chips">{['☕','🅿️','🛺','🚌','🍌','🥤','🍪','📱','🏋️','💊'].map(e=><button key={e} className={add.emoji===e?'sel':''} onClick={()=>setAdd({...add,emoji:e})}>{e}</button>)}</div>
   <input maxLength={24} placeholder="Name, e.g. Parking" value={add.name} onChange={e=>setAdd({...add,name:e.target.value})}/><input type="number" inputMode="numeric" min="1" placeholder="Amount per office day ₹" value={add.amt} onChange={e=>setAdd({...add,amt:e.target.value})}/>
   <button className="primary" disabled={!add.name.trim()||!(+add.amt>0&&+add.amt<1e5)} onClick={()=>ask(`Add ${add.name} ${R(+add.amt)} to every office day?`,()=>{save(y=>({...y,extras:[...(y.extras??[]),{id:crypto.randomUUID(),name:add.name.trim(),emoji:add.emoji,amt:+add.amt}]}));setAdd(null)})}>Add it</button><button className="wide" onClick={()=>setAdd(null)}>Cancel</button></div>}
  <p>Each office day: <b>{R((+a||0)+(+b||0)+items.reduce((n,x)=>n+x.amt,0))}</b></p>
  <div className="items one">{field('Starting money this month','income',o,setO,`Carried over: ${c.open}`)}</div>
  <button className="primary" disabled={a===''||b===''} onClick={()=>ask(`Save petrol ${R(+a)}, lunch ${R(+b)}${o===''?'':', start '+R(+o)}?${+a>1000||+b>500?' These amounts look high.':''}`,()=>{save(x=>({...x,commute:Math.max(0,+a),lunch:Math.max(0,+b)}));edit(m=>({...m,start:o===''?undefined:Math.max(0,+o)}))})}>Save settings</button>
  </details><Account s={s} save={save} ask={ask}/>
  <div className="tiles"><button onClick={()=>ask('Download all entries as CSV?',csv)}><span>📤</span>Export CSV</button>
  <button onClick={()=>ask('Sign out? Unsynced entries on this phone will be lost.',()=>{['mtt','mt','mtv'].forEach(k=>localStorage.removeItem(k));location.reload()})}><span>👋</span>Sign out</button>
  <button className="danger" onClick={()=>ask('Erase this month’s entries, plans, day changes and starting money?',()=>edit(()=>({types:{},tx:[]})))}><span>🗑️</span>Reset month</button></div></div>}
