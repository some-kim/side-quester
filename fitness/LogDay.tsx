import React,{useState} from 'react';
import {Pressable,TextInput,View} from 'react-native';
import {C} from '../shared/theme';
import {I,Icon,T} from '../shared/ui';
import {Button,Field} from '../shared/parts';
import {s} from '../shared/styles';
import {addDays,Challenge,displayDate} from '../shared/challenge';
import {CORE_MINUTES,count,dayName,FitnessDay,goals,newestDay,readDay,week} from './scoring';

// The Log a day pop-up. Starts on `day`, and any earlier day can be picked.
export function LogDay({challenge,mine,now,day:first,busy,onSave}:{challenge:Challenge;mine:FitnessDay[];now:string;day?:string;busy:boolean;onSave:(day:string,v:{steps:number;core:boolean;plank_seconds:number|null})=>Promise<string>}){
 const newest=newestDay(challenge,now),saved=(d:string)=>mine.find(x=>x.day===d);
 const [day,setDay]=useState(first??newest),[last,setLast]=useState(first&&first<addDays(newest,-6)?first:newest),[err,setErr]=useState('');
 const [steps,setSteps]=useState(()=>saved(day)?String(saved(day)!.steps):''),[core,setCore]=useState<boolean|null>(()=>saved(day)?.core??null),[plank,setPlank]=useState(()=>String(saved(day)?.plank_seconds??''));
 const pick=(d:string)=>{const x=saved(d);setDay(d);setSteps(x?String(x.steps):'');setCore(x?.core??null);setPlank(String(x?.plank_seconds??''));setErr('');};
 const goal=goals(challenge).steps,typed=Number(steps.replace(/[,\s]/g,''))||0,scale=Math.max(goal*1.25,typed),shown=week(challenge,last);
 const move=(label:string,icon:Icon,to:string,off:boolean)=><Pressable accessibilityRole="button" accessibilityLabel={label} disabled={off} hitSlop={8} onPress={()=>setLast(to)} style={{opacity:off?.3:1}}><I name={icon} size={24} color={C.accent}/></Pressable>;
 async function save(){const v=readDay(steps,core,plank);if('error' in v){setErr(v.error);return;}setErr('');const problem=await onSave(day,v);if(problem)setErr(problem);}
 return <>
  <View style={{gap:10}}><View style={s.between}><T style={s.rowTitle}>{day===now?'Today':dayName(day,'long')}, {displayDate(day)}</T><View style={{flexDirection:'row',gap:14}}>{move('Earlier days','chevron-back',addDays(last,-7),shown[0]<=challenge.starts_on)}{move('Later days','chevron-forward',addDays(last,7)>newest?newest:addDays(last,7),last>=newest)}</View></View>
   <View style={{flexDirection:'row',gap:5}}>{shown.map(d=>{const on=d===day,done=!!saved(d),missed=!done&&d<now;return <Pressable key={d} accessibilityRole="button" aria-pressed={on} accessibilityLabel={dayName(d,'long')+' '+displayDate(d)+(done?', logged':missed?', missed':'')} onPress={()=>pick(d)} style={{flex:1,maxWidth:64,height:72,alignItems:'center',justifyContent:'center',gap:1,borderRadius:12,backgroundColor:on?(C.classic?C.dark:C.navy):C.field,borderWidth:on?0:missed?2:1.5,borderStyle:missed&&!on?'dashed':'solid',borderColor:missed?C.accent:C.line}}><T style={{fontSize:13,color:on?C.onStage:C.muted}}>{dayName(d)}</T><T style={{fontSize:18,fontWeight:'700',color:on?C.onStage:C.ink}}>{Number(d.slice(8))}</T><View style={{height:18,justifyContent:'center'}}>{done?<I name="checkmark" size={16} color={on?C.onStage:C.up}/>:missed?<T style={{fontSize:13,fontWeight:'700',color:on?C.onStage:C.accent}}>Add</T>:null}</View></Pressable>;})}</View></View>
  <View style={{gap:6}}><T style={s.label}>Steps</T><TextInput accessibilityLabel="Steps" value={steps} onChangeText={v=>{setSteps(v);setErr('');}} keyboardType="number-pad" maxLength={7} placeholder="0" placeholderTextColor={C.placeholder} style={[s.input,{fontSize:46,paddingVertical:4,height:70,fontWeight:C.classic?'900':undefined},!C.classic&&{fontFamily:'SideQuest-Display'}]}/>
   <View style={{height:12,borderRadius:6,backgroundColor:C.track,overflow:'hidden',flexDirection:'row',marginTop:6}}><View style={{width:`${Math.min(typed,goal)/scale*100}%`,backgroundColor:C.accent}}/><View style={{width:`${Math.max(0,typed-goal)/scale*100}%`,backgroundColor:C.classic?C.mint:C.yellow}}/></View>
   <T style={s.small}>{typed>goal?count(typed-goal)+' over the '+count(goal)+' target':typed===goal?'Right on the '+count(goal)+' target':typed?count(goal-typed)+' under the '+count(goal)+' target':'The target is '+count(goal)+' a day.'}</T></View>
  <View style={{gap:8}}><T style={s.label}>Did {CORE_MINUTES} minutes of core?</T><View style={{flexDirection:'row',gap:10}}>{([['Yes',true],['No',false]] as const).map(([label,v])=><Pressable key={label} accessibilityRole="button" aria-pressed={core===v} onPress={()=>{setCore(v);setErr('');}} style={{flex:1,height:52,borderRadius:12,flexDirection:'row',gap:7,alignItems:'center',justifyContent:'center',borderWidth:1.5,borderColor:core===v?C.accent:C.line,backgroundColor:core===v?C.accent:C.field}}>{core===v&&<I name="checkmark" size={21} color={C.onAccent}/>}<T style={{fontSize:17,fontWeight:'700',color:core===v?C.onAccent:C.ink}}>{label}</T></Pressable>)}</View></View>
  <Field label="Plank hold in seconds (optional)" value={plank} onChangeText={v=>{setPlank(v);setErr('');}} keyboardType="number-pad" maxLength={4} placeholder="e.g. 60"/><T style={s.small}>Once a week is enough. It’s for the side awards and doesn’t change your rank.</T>
  {!!err&&<T accessibilityLiveRegion="polite" style={s.error}>{err}</T>}<Button title={busy?'Saving…':'Save day'} disabled={busy} onPress={save}/>
 </>;
}
