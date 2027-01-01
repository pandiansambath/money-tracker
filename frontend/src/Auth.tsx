import {useState} from 'react'; import {Tanky} from './art';
export default function Auth({done}:{done:(t:string)=>void}){const[mode,setMode]=useState<'in'|'up'|'forgot'>('in'),[email,setE]=useState(''),[password,setP]=useState(''),[code,setC]=useState(''),[sent,setS]=useState(false),[msg,setM]=useState(''),[busy,setB]=useState(false),[show,setShow]=useState(false);
 const call=async(route:string)=>{setB(true);setM('');try{const r=await fetch('/api/auth/'+route,{method:'POST',body:JSON.stringify({email,password,code})}),j=await r.json();
   if(!r.ok)setM(j.error??'Something went wrong');else if(j.token){const who=email.trim().toLowerCase(),prev=localStorage.getItem('mte');localStorage.setItem('mte',who);
    if(prev&&prev!==who){localStorage.removeItem('mt');localStorage.setItem('mtt',j.token);location.reload()}else done(j.token)}else{setS(true);setM('If that email has an account, a code is on its way. Check spam too.')}}catch{setM('No internet')}setB(false)};
 const needCode=mode==='forgot';
 const go=(m:'in'|'up'|'forgot')=>{setMode(m);setS(false);setM('');setP('');setC('')};
 return <main className="login"><div className="sky">{['₹','⛽','🍱','☕','💰'].map((x,i)=><i key={i} style={{left:8+i*20+'%',animationDelay:i*.6+'s'}}>{x}</i>)}<Tanky mood="Good" sleepy={false} party={false}/><h1>My Money Tracker</h1><p>Reach month-end with a smile</p></div>
  <div className="card">{mode!=='forgot'?<div className="seg">{(['in','up'] as const).map(m=><button key={m} className={mode===m?'sel':''} onClick={()=>go(m)}>{m==='in'?'Sign in':'Sign up'}</button>)}</div>:<h2>Reset password</h2>}
  <input type="email" autoComplete="email" placeholder="✉️  Email" value={email} onChange={e=>setE(e.target.value)}/>
  {needCode&&sent&&<input inputMode="numeric" autoComplete="one-time-code" placeholder="8-digit code from email" value={code} onChange={e=>setC(e.target.value.trim())}/>}
  {(!needCode||sent)&&<div className="pw"><input type={show?'text':'password'} autoComplete={mode==='in'?'current-password':'new-password'} placeholder={mode==='in'?'🔒  Password':'🔒  New password (8+)'} value={password} onChange={e=>setP(e.target.value)}/><button type="button" aria-label={show?'Hide password':'Show password'} onClick={()=>setShow(!show)}>{show?'🙈 Hide':'👁 Show'}</button></div>}
  <button className="primary" disabled={busy||!email} onClick={()=>call(mode==='in'?'login':mode==='up'?'signup':sent?'password':'code')}>{busy?'Please wait…':mode==='in'?'Let’s go 🛵':mode==='up'?'Create account':sent?'Save and sign in':'Email me a code'}</button>
  {needCode&&sent&&<button className="wide" disabled={busy} onClick={()=>call('code')}>Send a new code</button>}
  {msg&&<p className="warn">{msg}</p>}
  <button className="ghost wide" onClick={()=>go(mode==='forgot'?'in':'forgot')}>{mode==='forgot'?'‹ Back to sign in':'Forgot password?'}</button></div></main>}
