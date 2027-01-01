import {useEffect,useRef,useState} from 'react'; import {init,State} from './logic';
type Box={data:State;rev:number;dirty:boolean};
const load=():Box=>{try{return JSON.parse(localStorage.getItem('mt')!)??{data:init,rev:0,dirty:false}}catch{return{data:init,rev:0,dirty:false}}};
export function useStore(){
 const[box,setBox]=useState(load),[key,setKey]=useState(localStorage.getItem('mtt')??''),[msg,setMsg]=useState(''),[ready,setReady]=useState(false),busy=useRef(false);
 const login=(k:string)=>{localStorage.setItem('mtt',k);setKey(k)};
 const call=(o?:RequestInit)=>fetch('/api/state',{...o,headers:{'x-token':key}});
 const pull=async()=>{if(!key)return;try{const r=await call();if(r.status===401){login('');return}if(!r.ok)throw 0;const c=await r.json();
  setBox(b=>b.dirty&&b.rev===c.rev?{...b}:c.data?{data:c.data,rev:c.rev,dirty:false}:{...b,rev:0,dirty:true});setReady(true);setMsg('');const l=load();if(l.dirty&&c.data&&l.rev!==c.rev)setMsg('Another phone saved newer data. Check your last entry')}catch{setMsg('Offline, saved on this phone')}};
 useEffect(()=>{pull();const f=()=>{if(!document.hidden)pull()};addEventListener('online',f);document.addEventListener('visibilitychange',f);return()=>{removeEventListener('online',f);document.removeEventListener('visibilitychange',f)}},[key]);
 useEffect(()=>{localStorage.setItem('mt',JSON.stringify(box));if(!box.dirty||!ready||busy.current)return;busy.current=true;const sent=box.data;
  call({method:'PUT',body:JSON.stringify({data:sent,rev:box.rev})}).then(async r=>{busy.current=false;
   if(r.ok){const{rev}=await r.json();setBox(b=>({data:b.data,rev,dirty:b.data!==sent}));setMsg('')}
   else if(r.status===409){setMsg('Loaded newer data from cloud; check your last entry');setBox(b=>({...b,dirty:false}));pull()}
   else if(r.status===401)login('');else setMsg('Cloud save failed, kept on this phone')}).catch(()=>{busy.current=false;setMsg('Offline, saved on this phone')})},[box,ready]);
 return{ready,s:box.data,msg,key,login,
  save:(fn:(s:State)=>State)=>setBox(b=>({...b,data:fn(b.data),dirty:true}))};
}
