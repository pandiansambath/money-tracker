import readXlsxFile from 'read-excel-file';
import {extra,DayType,Kind,month,State,today} from './logic';
export type Data={start?:number;commute?:number;lunch?:number;days:{date:string;status:DayType;petrol?:number;lunch?:number}[];tx:{date:string;kind:Kind;amt:number;note:string}[]};
const STATUS=['office','wfh','weekend','leave','holiday'],KIND:Record<string,Kind>={petrol:'commute',commute:'commute',lunch:'lunch',tea:'snack',snack:'snack','tea/snacks':'snack',other:'other',income:'income','money added':'income'};
type Cell=unknown;
const text=(v:Cell)=>String(v??'').trim();
function num(v:Cell,where:string){if(text(v)==='')return undefined;const n=Number(text(v).replace(/[₹,]/g,''));if(!(n>=0&&n<1e7))throw new Error(`${where}: "${text(v)}" is not a valid amount`);return n}
function date(v:Cell,where:string){if(v instanceof Date)return v.toISOString().slice(0,10);const s=text(v),m=s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/),iso=m?`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:s,t=new Date(iso+'T00:00Z');
 if(!/^\d{4}-\d\d-\d\d$/.test(iso)||isNaN(+t)||t.toISOString().slice(0,10)!==iso)throw new Error(`${where}: "${s}" is not a date`);return iso}
function table(rows:Cell[][],out:Data,sheet:string){const head=(rows[0]??[]).map(h=>text(h).toLowerCase().replace(/ /g,'_'));
 rows.slice(1).forEach((r,i)=>{const at=`${sheet} row ${i+2}`,g=(k:string)=>r[head.indexOf(k)];if(r.every(c=>text(c)===''))return;
  if(text(r[0])==='start_balance'){out.start=num(r[1],at);return}
  const status=text(g('status')).toLowerCase(),type=text(g('type')).toLowerCase(),amt=num(g('amount'),at);
  if(status){if(!STATUS.includes(status))throw new Error(`${at}: unknown status "${status}"`);out.days.push({date:date(g('date'),at),status:status as DayType,petrol:num(g('planned_petrol'),at),lunch:num(g('planned_lunch'),at)})}
  if(amt!==undefined){const kind=KIND[type||'other'];if(!kind)throw new Error(`${at}: unknown type "${type}"`);out.tx.push({date:date(g('date'),at),kind,amt,note:text(g('note')).slice(0,200)})}})}
export function csv(s:string){return s.replace(/^\uFEFF/,'').split(/\r?\n/).map(l=>[...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map(m=>m[1].replace(/^"|"$/g,'').replace(/""/g,'"')))}
export async function read(file:File):Promise<Data>{const out:Data={days:[],tx:[]};
 if(file.size>1e6)throw new Error('File is too big');
 if(/\.csv$/i.test(file.name))table(csv(await file.text()),out,'CSV');
 else{const set=await readXlsxFile(file,{sheet:'Settings'});for(const[k,v]of set.slice(1)){const n=text(k).toLowerCase();if(n.startsWith('starting'))out.start=num(v,'Starting balance');if(n.startsWith('petrol'))out.commute=num(v,'Petrol');if(n.startsWith('lunch'))out.lunch=num(v,'Lunch')}
  for(const sheet of['Days','Expenses'])table(await readXlsxFile(file,{sheet}),out,sheet)}
 if(!out.days.length&&!out.tx.length&&out.start===undefined)throw new Error('Nothing to import. Use the sample file');
 return out}
export function apply(s:State,d:Data):State{const commute=d.commute??s.commute,lunch=d.lunch??s.lunch,months={...s.months};
 const ms=[...new Set([...d.days,...d.tx].map(x=>x.date.slice(0,7)))].sort();if(!ms.length)ms.push(today().slice(0,7)<'2027-01'?'2027-01':today().slice(0,7));
 for(const m of ms){const old=month(s,m),types={...old.types},plan={...old.plan},tx=d.tx.filter(x=>x.date.startsWith(m));
  for(const x of d.days.filter(x=>x.date.startsWith(m))){types[x.date]=x.status;delete plan[x.date];const dc=x.status==='office'?commute:0,dl=x.status==='office'?lunch:0,c=x.petrol??dc,l=x.lunch??dl;if(c!==dc||l!==dl)plan[x.date]={commute:c,lunch:l,other:x.status==='office'?extra(s):0}}
  months[m]={...old,types,plan,tx:tx.length?tx.map(x=>({...x,id:crypto.randomUUID()})):old.tx}}
 if(d.start!==undefined)months[ms[0]]={...months[ms[0]],start:d.start};
 return{...s,setup:true,commute,lunch,months}}
