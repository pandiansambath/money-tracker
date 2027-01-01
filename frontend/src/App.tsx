import {useEffect,useRef,useState} from 'react'; import {useStore} from './useStore'; import {calc,FIRST,month,today} from './logic';
import {Form,Icon,names,P} from './ui'; import Today from './Today'; import Calendar from './Calendar'; import Insights from './Insights'; import Settings from './Settings'; import Setup from './Setup'; import Home,{Mode} from './Home'; import Landing from './Landing'; import {autoFill} from './logic'; import Auth from './Auth'; import Scene from './Scene';
export default function App(){const{ready,s,save,msg,key,login}=useStore(),t=today();
 const[view]=useState(()=>{try{const v=JSON.parse(localStorage.getItem('mtv')??'{}');return v.on===t?v:{}}catch{return{}}}),restored=useRef(false);
 const[D,setD]=useState<string>(view.D??(t<FIRST+'-01'?FIRST+'-01':t)),[tab,setTab]=useState<string>(view.tab??'Today'),[f,setF]=useState<Form|null>(null),[q,setQ]=useState<{q:string;f:()=>void}|null>(null),[wiz,setWiz]=useState(false);
 const shown=!!key&&(ready||Object.keys(s.months).length>0);
 useEffect(()=>{if(!shown)return;if(!restored.current){restored.current=true;setTimeout(()=>scrollTo(0,view.y??0),100)}
  const keep=()=>localStorage.setItem('mtv',JSON.stringify({on:t,tab,D,y:scrollY}));keep();document.addEventListener('visibilitychange',keep);addEventListener('pagehide',keep);return()=>{document.removeEventListener('visibilitychange',keep);removeEventListener('pagehide',keep)}},[shown,tab,D]);
 const sheet=!!(f||q);
 useEffect(()=>{if(!sheet)return;history.pushState({sheet:1},'');const pop=()=>{setF(null);setQ(null)};addEventListener('popstate',pop);return()=>{removeEventListener('popstate',pop);if(history.state?.sheet)history.back()}},[sheet]);
 const[land,setLand]=useState(()=>!matchMedia('(display-mode: standalone)').matches);
 const seen=useRef(t);
 useEffect(()=>{const f=()=>{const n=today();if(!document.hidden&&n!==seen.current){seen.current=n;setD(n<FIRST+'-01'?FIRST+'-01':n)}};document.addEventListener('visibilitychange',f);const i=setInterval(f,30000);return()=>{clearInterval(i);document.removeEventListener('visibilitychange',f)}},[]);
 useEffect(()=>{if(ready&&(!s.since||s.since<t))save(x=>!x.since||x.since<t?autoFill(x,t):x)},[ready,t,s.since]);
 if(!key&&land)return <Landing go={()=>setLand(false)}/>;
 if(!key)return <Auth done={login}/>;
 const empty=!s.setup&&!Object.keys(s.months).length;
 if(empty&&!ready&&!msg)return <main className="gate"><h1>Loading your money…</h1></main>;
 if(wiz||empty&&ready)return <Setup s={s} save={save} close={()=>setWiz(false)}/>;
 const c=calc(s,D);
 const edit:P['edit']=fn=>save(x=>({...x,months:{...x.months,[c.m]:fn(month(x,c.m))}}));
 const put:P['put']=(kind,amt,note='',id)=>edit(m=>({...m,tx:[...m.tx.filter(x=>x.id!==id&&!(x.date===D&&((amt>0&&kind!=='income'&&x.note==='No spending')||(note&&x.note===note&&(note==='No spending'||note==='Brought lunch'))))),{id:id??crypto.randomUUID(),date:D,kind,amt,note}]}));
 const p:P={ask:(q,f)=>setQ({q,f}),s,c,D,t,setD,setTab,save,edit,put,open:(kind,amt,x)=>setF({kind,amt:String(amt),note:x?.note??'',id:x?.id||undefined})};
 const Screen={Today,Calendar,Insights,Settings}[tab as 'Today'];
 if(s.mode==='home')return <main><Home s={s} save={save} ask={p.ask} t={t} setup={()=>setWiz(true)}/>{msg&&<p className="warn">{msg}</p>}{q&&<div className="sheet"><div><h2>Are you sure?</h2><p>{q.q}</p><button className="primary" onClick={()=>{q.f();setQ(null)}}>Yes, do it</button><button className="wide" onClick={()=>setQ(null)}>No, go back</button></div></div>}</main>;
 return <main className={'t-'+tab}><Scene key={c.m} {...p}/>
  {msg&&<p className="warn">{msg} </p>}
  <div className="screen" key={tab}>{tab==='Settings'&&<Mode s={s} save={save} ask={p.ask}/>}{tab==='Settings'&&<button className="usual" onClick={()=>setWiz(true)}>📄 Set up or upload a month</button>}<Screen key={c.m} {...p}/></div>
  {f&&<div className="sheet"><div><h2>{names[f.kind]}</h2>{D>t&&<p className="warn">{D} is in the future.</p>}<div className="chips">{(f.kind==='income'?[100,500,1000,2000,5000]:[20,50,90,100,250,500]).map(v=><button key={v} onClick={()=>setF({...f,amt:String(v)})}>₹{v}</button>)}</div><input autoFocus className="amount" type="number" inputMode="decimal" min="0" placeholder="₹0" value={f.amt} onChange={e=>setF({...f,amt:e.target.value})}/><input maxLength={200} placeholder={f.kind==='income'?'From where? e.g. Pocket money':'Note (optional)'} value={f.note} onChange={e=>setF({...f,note:e.target.value})}/>
   <button className="primary" disabled={!(+f.amt>0&&+f.amt<1e7)} onClick={()=>{put(f.kind,+f.amt,f.note,f.id);setF(null)}}>Confirm {f.amt&&`₹${f.amt}`}</button><button className="primary ghost" onClick={()=>setF(null)}>Cancel</button></div></div>}
  {q&&<div className="sheet"><div><h2>Are you sure?</h2><p>{q.q}</p><button className="primary" onClick={()=>{q.f();setQ(null);navigator.vibrate?.(20)}}>Yes, do it</button><button className="wide" onClick={()=>setQ(null)}>No, go back</button></div></div>}
  <nav>{['Today','Calendar','Insights','Settings'].map(x=><button key={x} className={x===tab?'on':''} onClick={()=>setTab(x)}><Icon n={x}/>{x}</button>)}</nav></main>}
