import {useEffect,useRef} from 'react'; import {Icon,names,P} from './ui'; import {typeOf} from './logic';
export function Tanky({mood}:{mood:string}){const sad=mood==='Critical',hm=mood==='Warning';
 return <svg className={'tanky '+mood} viewBox="0 0 120 130" aria-hidden="true"><defs><radialGradient id="tg" cx=".35" cy=".35"><stop offset="0" stopColor="#fff6a8"/><stop offset="1" stopColor={sad?'#ff6b7d':hm?'#ffa23a':'#ffc61a'}/></radialGradient></defs>
  <ellipse cx="60" cy="123" rx="32" ry="5" fill="#1b114422"/><path d="M60 6C82 36 104 56 104 80a44 40 0 01-88 0C16 56 38 36 60 6z" fill="url(#tg)" stroke="#1b1144" strokeWidth="4"/>
  <g fill="#1b1144"><circle className="eye" cx="45" cy="76" r="6"/><circle className="eye" cx="75" cy="76" r="6"/></g><circle cx="35" cy="90" r="6" fill="#ff7bac99"/><circle cx="85" cy="90" r="6" fill="#ff7bac99"/>
  <path d={sad?'M48 101q12-12 24 0':hm?'M50 97h20':'M46 91q14 18 28 0'} fill="none" stroke="#1b1144" strokeWidth="4" strokeLinecap="round"/></svg>}
export function Road({s,c,D,t,setD}:P){const box=useRef<HTMLDivElement>(null);
 useEffect(()=>{const b=box.current,x=b?.querySelector<HTMLElement>('.on');if(b&&x)b.scrollTo({left:x.offsetLeft-b.clientWidth/2+24,behavior:'smooth'})},[D]);
 return <div className="road" ref={box}>{c.all.map((d,i)=><button key={d} style={{marginTop:[18,6,0,6,18,30,36,30][i%8]}} className={typeOf(s,d)+(d===D?' on':'')+(d===t?' now':'')} onClick={()=>setD(d)}>{d===D&&<span>🛵</span>}{i+1}{i===c.all.length-1&&<em>🏁</em>}</button>)}</div>}
export function Quick({s,open,put}:P){return <div className="quick">{([['commute',s.commute],['lunch',s.lunch],['snack',20],['other',''],['income','']] as const).map(([k,a])=><button key={k} className={k} onClick={()=>open(k,a)}><i><Icon n={k}/></i>{names[k]}</button>)}
 <button className="home" onClick={()=>put('lunch',0,'Brought lunch')}><i><Icon n="home"/></i>Home lunch</button><button className="check" onClick={()=>put('other',0,'No spending')}><i><Icon n="check"/></i>No spend</button></div>}
