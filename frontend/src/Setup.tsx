import {useState} from 'react'; import HomeSetup from './HomeSetup'; import {calc,days,DayType,State,today,typeOf,weekday} from './logic'; import {apply,Data,read} from './importer'; import {Icon,names,R} from './ui'; import {Tanky} from './art';
const NEXT:DayType[]=['office','wfh','leave','holiday','weekend'],SAY=['Hi! I’m Tanky. How shall we fill your wallet?','How much money are we riding with?','Tap a day until the colour looks right.','Spent anything already?','Looking good! Check it once.'];
export default function Setup({s,save,close}:{s:State;save:(f:(s:State)=>State)=>void;close:()=>void}){
 const[kind,setKind]=useState<''|'office'|'home'>('');
 const now=today().slice(0,7),[step,setStep]=useState(0),[m,setM]=useState(now<'2027-01'?'2027-01':now),[start,setStart]=useState(''),[petrol,setP]=useState(String(s.commute)),[lunch,setL]=useState(String(s.lunch)),[types,setT]=useState<Record<string,DayType>>({}),[tx,setTx]=useState<Data['tx']>([]),[file,setFile]=useState<Data|null>(null),[err,setErr]=useState('');
 const all=days(m),type=(d:string)=>types[d]??typeOf(s,d),row=(i:number,p:object)=>setTx(tx.map((x,j)=>j===i?{...x,...p}:x));
 const data:Data=file??{start:+start,commute:Math.max(0,+petrol),lunch:Math.max(0,+lunch),days:all.map(d=>({date:d,status:type(d)})),tx};
 const go=(n:number)=>{if(n===2&&(start===''||+start<0))return setErr('Tell me your starting money first');if(n===4&&!file&&tx.some(x=>!x.date.startsWith(m)||!(x.amt>0)))return setErr('Each spend needs a date in this month and an amount');setErr('');setStep(n);scrollTo(0,0)};
 const next=step===4?apply(s,data):s,first=[...data.days,...data.tx][0]?.date.slice(0,7)??m,c=calc(next,first+'-01'),office=c.all.filter(d=>typeOf(next,d)==='office').length;
 const money=(label:string,icon:string,v:string,set:(v:string)=>void,chips:number[])=><div className="ask" key={label}><label><i><Icon n={icon}/></i>{label}<input type="number" inputMode="numeric" min="0" placeholder="₹0" value={v} onChange={e=>set(e.target.value)}/></label><div className="chips">{chips.map(x=><button key={x} className={+v===x&&v!==''?'sel':''} onClick={()=>set(String(x))}>₹{x}</button>)}</div></div>;
 if(!kind)return <main className="gate wiz"><Tanky mood="Good" party/><h1>What shall we track first?</h1><p>You can switch or add the other one later in Settings.</p>
   <button className="choice a" onClick={()=>{save(x=>({...x,mode:'office'}));setKind('office')}}><b>🛵</b><span>Office commute<small>Petrol, lunch, office days</small></span></button>
   <button className="choice b" onClick={()=>setKind('home')}><b>🏠</b><span>Home expenses<small>Groceries, bills, daily spends</small></span></button>
   <button className="ghost wide" onClick={()=>{save(x=>({...x,setup:true}));close()}}>Skip for now</button></main>;
 if(kind==='home')return <HomeSetup save={save} close={close} back={()=>setKind('')}/>;
 return <main className={'wiz s'+step}>
  <div className="stage"><div className="track"><i style={{width:step*25+'%'}}/><span style={{left:step*25+'%'}}>🛵</span></div>
   <div className="guide"><Tanky mood={err?'Warning':'Good'} party={step===4}/><p key={step+err}>{err||SAY[step]}</p></div></div>
  <div className="panel" key={step}>
  {step===0&&<><button className="choice a" onClick={()=>go(1)}><b>✍️</b><span>Type it in<small>4 quick steps</small></span></button>
    <label className="choice b"><b>📄</b><span>Upload a file<small>Excel or CSV</small></span><input type="file" hidden accept=".xlsx,.csv" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{setFile(await read(f));setErr('');setStep(4)}catch(x){setErr(x instanceof Error?x.message:'Could not read that file')}}}/></label>
    <p className="links"><a href="/template.xlsx" download>⬇ Sample Excel</a><a href="/template.csv" download>⬇ Sample CSV</a></p>
    <button className="ghost" onClick={()=>{save(x=>({...x,setup:true}));close()}}>Skip for now</button></>}
  {step===1&&<><label>Month<input type="month" value={m} onChange={e=>{if(e.target.value){setM(e.target.value);setTx([]);setT({})}}}/></label>{money('Money you have now','income',start,setStart,[2000,5000,8700,10000])}{money('Petrol per office day','commute',petrol,setP,[100,150,250,300])}{money('Lunch per office day','lunch',lunch,setL,[0,50,70,90])}</>}
  {step===2&&<><div className="cal">{[...'SMTWTFS'].map((d,i)=><small key={i}>{d}</small>)}{Array.from({length:weekday(all[0])},(_,i)=><i key={i}/>)}{all.map(d=><button key={d} className={type(d)} onClick={()=>{setT({...types,[d]:NEXT[(NEXT.indexOf(type(d))+1)%5]});navigator.vibrate?.(10)}}>{+d.slice(8)}</button>)}</div>
    <p className="legend">{NEXT.map(t=><span className={t} key={t}>{t} {all.filter(d=>type(d)===t).length}</span>)}</p></>}
  {step===3&&<>{tx.map((x,i)=><div className="exp" key={i}><input type="date" value={x.date} min={all[0]} max={all[all.length-1]} onChange={e=>row(i,{date:e.target.value})}/><select value={x.kind} onChange={e=>row(i,{kind:e.target.value})}>{Object.entries(names).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select><input type="number" placeholder="₹" value={x.amt||''} onChange={e=>row(i,{amt:+e.target.value})}/><button aria-label="Remove" onClick={()=>setTx(tx.filter((_,j)=>j!==i))}>✕</button></div>)}
    <button className="choice c" onClick={()=>setTx([...tx,{date:all[0],kind:'other',amt:0,note:''}])}><b>＋</b><span>Add a spend<small>Nothing yet? Just press Next</small></span></button></>}
  {step===4&&<><div className="ticket"><small>Expected at month-end</small><strong className={c.proj<0?'bad':''}>{R(c.proj)}</strong><div><span><b>{R(c.open)}</b>to start</span><span><b>{office}</b>office days</span><span><b>{data.tx.length}</b>spends</span></div></div>
    <p className="links">{data.tx.length?'These spends replace that month’s entries.':'Entries already in the app stay.'}</p>
    <button className="usual" onClick={()=>{save(x=>apply(x,data));navigator.vibrate?.([30,40,60]);close()}}>🚀 Start my month</button></>}
  </div>
  {step>0&&<div className="steps"><button onClick={()=>{if(step===4&&file){setFile(null);go(0)}else go(step-1)}}>‹ Back</button>{step<4&&<button className="primary" onClick={()=>go(step+1)}>Next ›</button>}</div>}
 </main>}
