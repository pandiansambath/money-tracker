import {useRef,useState} from 'react'; import {shift} from './logic'; import {P} from './ui';
const names=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export default function Scene({c,setD,t}:P){const[pick,setPick]=useState(false),[y,setY]=useState(+c.m.slice(0,4)),x0=useRef(0);
 const go=(m:string)=>{setD(t.startsWith(m)?t:m+'-01');setPick(false)},pos=8+(c.k/(c.all.length-1))*74;
 const h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Kolkata'}).format(new Date()),night=h>=18||h<6;
 return <header className={night?'night':''} onTouchStart={e=>x0.current=e.touches[0].clientX} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-x0.current;if(Math.abs(d)>60)go(shift(c.m,d<0?1:-1))}}>
  <div className="sun" style={{left:pos+'%'}}/>{night&&<div className="stars">✦　　✧　　　✦　　✧　　✦</div>}<div className="cloud"/><div className="cloud two"/>
  <button className="month" onClick={()=>{setY(+c.m.slice(0,4));setPick(true)}}>{names[+c.m.slice(5)-1]} {c.m.slice(0,4)} ▾</button><small>Day {c.k+1} of {c.all.length} · swipe to change month</small>
  <div className="hills"/><div className="street"><b>🏠</b><span key={c.m+c.k} style={{left:pos+'%'}}>🛵</span><b>🏢</b></div>
  {pick&&<div className="sheet" onTouchStart={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()}><div><div className="year"><button onClick={()=>setY(y-1)}>‹</button><h2>{y}</h2><button onClick={()=>setY(y+1)}>›</button></div><div className="months">{names.map((n,i)=>{const m=`${y}-${String(i+1).padStart(2,'0')}`;return <button key={n} className={m===c.m?'primary':''} onClick={()=>go(m)}>{n}</button>})}</div><button className="wide" onClick={()=>setPick(false)}>Close</button></div></div>}
 </header>}
