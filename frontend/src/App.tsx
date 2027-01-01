import {useState} from 'react'; import {useStore} from './useStore'; import {calc,FIRST,month,shift,today} from './logic';
import {Form,Icon,names,P} from './ui'; import Today from './Today'; import Calendar from './Calendar'; import Insights from './Insights'; import Settings from './Settings';
export default function App(){const{s,save,msg,key,login}=useStore(),t=today();
 const[D,setD]=useState(t<FIRST+'-01'?FIRST+'-01':t),[tab,setTab]=useState('Today'),[pass,setPass]=useState(''),[f,setF]=useState<Form|null>(null);
 if(!key)return <main className="gate"><h1>My Money Tracker</h1><p>Enter the passcode you set during deployment.</p><input type="password" value={pass} onChange={e=>setPass(e.target.value)}/><button className="primary" onClick={()=>login(pass)}>Unlock</button></main>;
 const c=calc(s,D);
 const edit:P['edit']=fn=>save(x=>({...x,months:{...x.months,[c.m]:fn(month(x,c.m))}}));
 const put:P['put']=(kind,amt,note='',id)=>edit(m=>({...m,tx:[...m.tx.filter(x=>x.id!==id),{id:id??crypto.randomUUID(),date:D,kind,amt,note}]}));
 const p:P={s,c,D,t,setD,setTab,save,edit,put,open:(kind,amt,x)=>setF({kind,amt:String(amt),note:x?.note??'',id:x?.id})};
 const go=(k:number)=>{const m=shift(c.m,k);setD(t.startsWith(m)?t:m+'-01')};
 const Screen={Today,Calendar,Insights,Settings}[tab as 'Today'];
 return <main className={'t-'+tab}><header><button aria-label="Previous month" onClick={()=>go(-1)}>‹</button><h1>{new Date(c.m+'-01T00:00Z').toLocaleString('en-IN',{month:'long',year:'numeric',timeZone:'UTC'})}</h1><button aria-label="Next month" onClick={()=>go(1)}>›</button></header>
  {msg&&<p className="warn">{msg} {msg==='Wrong passcode'&&<button onClick={()=>login('')}>Re-enter</button>}</p>}
  <div className="screen" key={tab}><Screen {...p}/></div>
  {f&&<div className="sheet"><div><h2>{names[f.kind]}</h2><div className="chips">{[20,50,90,100,250,500].map(v=><button key={v} onClick={()=>setF({...f,amt:String(v)})}>₹{v}</button>)}</div><input autoFocus className="amount" type="number" inputMode="decimal" min="0" placeholder="₹0" value={f.amt} onChange={e=>setF({...f,amt:e.target.value})}/><input placeholder="Note (optional)" value={f.note} onChange={e=>setF({...f,note:e.target.value})}/>
   <button className="primary" disabled={f.amt===''||+f.amt<0} onClick={()=>{put(f.kind,+f.amt,f.note,f.id);setF(null)}}>Save</button><button className="primary ghost" onClick={()=>setF(null)}>Cancel</button></div></div>}
  <nav>{['Today','Calendar','Insights','Settings'].map(x=><button key={x} className={x===tab?'on':''} onClick={()=>setTab(x)}><Icon n={x}/>{x}</button>)}</nav></main>}
