import {useState} from 'react'; import {State,today} from './logic'; import {csv} from './importer'; import {R} from './ui'; import {Tanky} from './art'; import type {HTx,HomeData} from './Home';
const CATS=['Groceries','Milk','Veggies','Food','Electricity','Gas','Recharge','Rent','Health','School','Travel','Other','Bills','Income'];
async function read(file:File):Promise<HTx[]>{if(file.size>1e6)throw new Error('File is too big');const rows=csv(await file.text()),head=rows[0].map(h=>h.trim().toLowerCase());
 const out=rows.slice(1).filter(r=>r.some(c=>c.trim())).map((r,i)=>{const g=(k:string)=>(r[head.indexOf(k)]??'').trim(),raw=g('date'),x=raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/),date=x?`${x[3]}-${x[2].padStart(2,'0')}-${x[1].padStart(2,'0')}`:raw,amt=Number(g('amount').replace(/[₹,]/g,''));
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||isNaN(Date.parse(date)))throw new Error(`Row ${i+2}: check the date`);if(!(amt>0&&amt<1e7))throw new Error(`Row ${i+2}: check the amount`);
  const income=g('type').toLowerCase()==='income',cat=income?'Income':CATS.find(c=>c.toLowerCase()===g('category').toLowerCase())??'Other';
  return{id:crypto.randomUUID(),date,cat,amt,income,note:g('note').replace(/^'/,'').slice(0,100)}});
 if(!out.length)throw new Error('No rows found. Use the sample file');return out}
export default function HomeSetup({save,close,back}:{save:(f:(s:State)=>State)=>void;close:()=>void;back:()=>void}){
 const[money,setM]=useState(''),[bills,setB]=useState<{name:string;amt:string;day:string}[]>([]),[tx,setT]=useState<HTx[]>([]),[err,setE]=useState('');
 const row=(i:number,p:object)=>setB(bills.map((b,j)=>j===i?{...b,...p}:b));
 const done=()=>{if(money!==''&&!(+money>=0&&+money<1e7))return setE('Check the money amount');if(bills.some(b=>!b.name.trim()||!(+b.amt>0&&+b.amt<1e7&&+b.day>=1&&+b.day<=31)))return setE('Each bill needs a name, amount and day 1-31');
  save(x=>{const h:HomeData=x.home??{tx:[],bills:[],limits:{}},start:HTx[]=+money>0?[{id:crypto.randomUUID(),date:today(),cat:'Income',amt:+money,note:'Starting money',income:true}]:[];
   return{...x,mode:'home',setup:true,home:{...h,tx:[...h.tx,...start,...tx],bills:[...h.bills,...bills.map(b=>({id:crypto.randomUUID(),name:b.name.trim().slice(0,30),amt:+b.amt,day:Math.floor(+b.day),paid:[]}))]}}});close()};
 return <main className="gate wiz"><Tanky mood="Good"/><h1>Set up your home money</h1><p>Fill what you can. Add the rest later.</p>{err&&<p className="warn">{err}</p>}
  <div className="ask"><label>💰 Money for home now<input type="number" inputMode="numeric" placeholder="₹0" value={money} onChange={e=>setM(e.target.value)}/></label></div>
  <h2>🧾 Monthly bills (optional)</h2>{bills.map((b,i)=><div className="exp" key={i}><input placeholder="Name" value={b.name} onChange={e=>row(i,{name:e.target.value})}/><input type="number" placeholder="₹" value={b.amt} onChange={e=>row(i,{amt:e.target.value})}/><input type="number" placeholder="Day" value={b.day} onChange={e=>row(i,{day:e.target.value})}/><button aria-label="Remove" onClick={()=>setB(bills.filter((_,j)=>j!==i))}>✕</button></div>)}
  <button className="wide" onClick={()=>setB([...bills,{name:'',amt:'',day:''}])}>＋ Add a bill</button>
  <h2>📄 Have past expenses? (optional)</h2><label className="choice b"><b>📄</b><span>Upload CSV<small>{tx.length?`${tx.length} rows ready, ${R(tx.filter(x=>!x.income).reduce((a,x)=>a+x.amt,0))} spent`:'date, category, amount, type, note'}</small></span><input type="file" hidden accept=".csv" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{setT(await read(f));setE('')}catch(x){setE(x instanceof Error?x.message:'Could not read that file')}}}/></label>
  <p className="links"><a href="/home-template.csv" download>⬇ Sample CSV</a></p>
  <button className="usual" onClick={done}>🚀 Save and start</button><button className="ghost wide" onClick={back}>‹ Back</button></main>}
