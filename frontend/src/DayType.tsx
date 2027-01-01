import {DayType,typeOf} from './logic'; import {P} from './ui';
export default function DayTypePicker({s,D,edit}:P){const now=typeOf(s,D);
 return <div className="seg" role="group" aria-label="Day type">{(['office','wfh','leave','holiday','weekend'] as DayType[]).map(x=><button key={x} aria-pressed={x===now} className={x===now?x:''} onClick={()=>{edit(m=>({...m,types:{...m.types,[D]:x}}));navigator.vibrate?.(15)}}>{x==='wfh'?'WFH':x[0].toUpperCase()+x.slice(1)}</button>)}</div>}
