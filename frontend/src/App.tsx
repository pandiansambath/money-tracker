import {useEffect,useState} from 'react'; import {useStore} from './useStore'; import {calc,FIRST,month,today} from './logic';
import {Form,Icon,names,P} from './ui'; import Today from './Today'; import Calendar from './Calendar'; import Insights from './Insights'; import Settings from './Settings'; import Scene from './Scene';
export default function App(){const{s,save,msg,key,login}=useStore(),t=today();
 const[D,setD]=useState(t<FIRST+'-01'?FIRST+'-01':t),[tab,setTab]=useState('Today'),[pass,setPass]=useState(''),[f,setF]=useState<Form|null>(null),[q,setQ]=useState<{q:string;f:()=>void}|null>(null),[u,setU]=useState<{q:string;prev:typeof s}|null>(null);
 useEffect(()=>{if(!u)return;const i=setTimeout(()=>setU(null),5000);return()=>clearTimeout(i)},[u]);
 if(!key)return <main className="gate"><h1>My Money Tracker</h1><p>Enter the passcode you set during deployment.</p><input type="password" value={pass} onChange={e=>setPass(e.target.value)}/><button className="primary" onClick={()=>login(pass)}>Unlock</button></main>;
 const c=calc(s,D);
 const edit:P['edit']=fn=>save(x=>({...x,months:{...x.months,[c.m]:fn(month(x,c.m))}}));
 const put:P['put']=(kind,amt,note='',id)=>edit(m=>({...m,tx:[...m.tx.filter(x=>x.id!==id),{id:id??crypto.randomUUID(),date:D,kind,amt,note}]}));
 const p:P={ask:(q,f)=>{if(/^(Delete|Erase)/.test(q))setQ({q,f});else{setU({q:q.replace('?',''),prev:s});f();navigator.vibrate?.(20)}},s,c,D,t,setD,setTab,save,edit,put,open:(kind,amt,x)=>setF({kind,amt:String(amt),note:x?.note??'',id:x?.id})};
 const Screen={Today,Calendar,Insights,Settings}[tab as 'Today'];
 return <main className={'t-'+tab}><Scene key={c.m} {...p}/>
  {msg&&<p className="warn">{msg} {msg==='Wrong passcode'&&<button onClick={()=>login('')}>Re-enter</button>}</p>}
  <div className="screen" key={tab}><Screen key={c.m} {...p}/></div>
  {f&&<div className="sheet"><div><h2>{names[f.kind]}</h2><div className="chips">{[20,50,90,100,250,500].map(v=><button key={v} onClick={()=>setF({...f,amt:String(v)})}>₹{v}</button>)}</div><input autoFocus className="amount" type="number" inputMode="decimal" min="0" placeholder="₹0" value={f.amt} onChange={e=>setF({...f,amt:e.target.value})}/><input placeholder="Note (optional)" value={f.note} onChange={e=>setF({...f,note:e.target.value})}/>
   <button className="primary" disabled={f.amt===''||+f.amt<0} onClick={()=>{p.ask(`Saved ${names[f.kind]} ₹${f.amt}`,()=>put(f.kind,+f.amt,f.note,f.id));setF(null)}}>Confirm {f.amt&&`₹${f.amt}`}</button><button className="primary ghost" onClick={()=>setF(null)}>Cancel</button></div></div>}
  {q&&<div className="sheet"><div><h2>Are you sure?</h2><p>{q.q}</p><button className="primary" onClick={()=>{q.f();setQ(null);navigator.vibrate?.(20)}}>Yes, do it</button><button className="wide" onClick={()=>setQ(null)}>No, go back</button></div></div>}
  {u&&<div className="toast" role="status"><span>✓ {u.q}</span><button onClick={()=>{save(()=>u.prev);setU(null)}}>Undo</button></div>}
  <nav>{['Today','Calendar','Insights','Settings'].map(x=><button key={x} className={x===tab?'on':''} onClick={()=>setTab(x)}><Icon n={x}/>{x}</button>)}</nav></main>}
