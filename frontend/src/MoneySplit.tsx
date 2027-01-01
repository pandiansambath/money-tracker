import {planOf,typeOf} from './logic'; import {P,R,useCount} from './ui';
export default function MoneySplit({s,c,setTab}:P){
 const held=c.all.filter(d=>d>=c.now&&c.pending(d)>0),office=held.every(d=>typeOf(s,d)==='office'),same=held.every(d=>c.pending(d)===c.pending(held[0])),short=c.safe<0;
 const kept=useCount(c.reserve),free=useCount(c.safe),day=useCount(Math.max(0,c.safe/c.daysLeft));
 const go=(id:string)=>{localStorage.setItem('mti','Money');sessionStorage.setItem('mtfocus',id);setTab('Insights');scrollTo(0,0)};
 const p=held.map(d=>planOf(s,d)),one=same&&held.length>0,amt=(k:'commute'|'lunch'|'other')=>one?p[0][k]:p.reduce((a,x)=>a+x[k],0);
 const parts=([['⛽','Petrol',amt('commute')],['🍱','Lunch',amt('lunch')],['➕',s.extras?.map(x=>x.name).join(', ')||'Other',amt('other')]] as const).filter(x=>x[2]>0);
 if(c.done)return <div className="split"><p>This month ended with <b>{R(c.bal)}</b></p></div>;
 const stop=(icon:string,title:string,sum:string,val:string,cls:string,id:string,more?:React.ReactNode)=><button className={'stop '+cls} onClick={()=>go(id)}><i>{icon}</i><span>{title}<small>{sum}</small></span><b>{val}</b>{more}</button>;
 return <div className="split story">
  {stop('👛','In your pocket',`started ${R(c.open)} − spent ${R(c.used)}${c.added?` + added ${R(c.added)}`:''}`,R(c.bal),'a','free')}
  {stop('🛵',office?'Keep for office':'Keep for your plans',same&&held.length?`${held.length} days × ${R(c.pending(held[0]))}`:`${held.length} days added up`,'− '+R(kept),'b','kept',parts.length>0&&<div className="pills"><small>{one?'1 day =':'Total ='}</small>{parts.map(([i,n,v],k)=><em key={n}>{k>0&&'+ '}{i} {n} {R(v)}</em>)}</div>)}
  {stop(short?'⚠️':'🎈',short?'You are short':'Free money',`${R(c.bal)} − ${R(c.reserve)}`,R(free),short?'x':'c','free')}
  {!short&&stop('🎯','Daily limit for fun',`${R(c.safe)} ÷ ${c.daysLeft} days`,R(day),'d','free')}</div>}
