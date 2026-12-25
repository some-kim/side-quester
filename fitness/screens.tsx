import React,{useState} from 'react';
import {Pressable,View} from 'react-native';
import {C} from '../shared/theme';
import {Avatar,I,Icon,T} from '../shared/ui';
import {Button,Card,Columns,Head,Progress} from '../shared/parts';
import {s} from '../shared/styles';
import {Challenge,daysBetween,displayDate} from '../shared/challenge';
import {addMonths,awards,canLog,CORE_MINUTES,count,FitnessDay,FitnessResult,goals,lastDayToLog,missedDays,monthCells,monthName,newestDay,percent} from './scoring';

// What every fitness screen needs. App.tsx fills this in.
export type FitnessProps={challenge:Challenge;days:FitnessDay[];ranks:FitnessResult[];me:string;now:string;desktop:boolean;wide:boolean;colorOf:(id:string)=>string;nameOf:(id:string)=>string;onLog:(day?:string)=>void};
const names=(p:FitnessProps,list:FitnessResult[])=>list.map(r=>p.nameOf(r.user_id)).join(' and ');
const opens=(p:FitnessProps)=>p.now<p.challenge.starts_on?'Opens '+displayDate(p.challenge.starts_on):canLog(p.challenge,p.now)?'':'Challenge over';

// The yellow band under the podium: who has logged today.
export function Today(p:FitnessProps){
 const {challenge:c,now,me,ranks}=p,logged=new Set(p.days.filter(d=>d.day===now).map(d=>d.user_id)),mine=logged.has(me),missed=missedDays(p.days.filter(d=>d.user_id===me),c,now).length,running=now>=c.starts_on&&now<=c.ends_on;
 const missedLine=missed?(missed===1?'You have one missed day':'You have '+missed+' missed days')+' to fill in.':'';
 const line=now<c.starts_on?'Logging opens '+displayDate(c.starts_on)+'.':running?(logged.size===ranks.length?'Everyone has logged.':logged.size+' of '+ranks.length+' have logged.'+(mine?'':' You haven’t yet.')):canLog(c,now)?'The challenge has ended. You can fill in missed days until '+displayDate(lastDayToLog(c))+'.':'Logging has closed.';
 const people=[...ranks].sort((a,b)=>Number(logged.has(a.user_id))-Number(logged.has(b.user_id))).slice(0,10);
 const body=<><T accessibilityRole="header" style={s.h2}>{running?'Today':now<c.starts_on?'Not started yet':canLog(c,now)?'Final days':'Challenge over'}</T><T style={{fontSize:16,lineHeight:22}}>{[line,canLog(c,now)?missedLine:''].filter(Boolean).join(' ')}</T>{running&&<View style={{flexDirection:'row',gap:6,flexWrap:'wrap'}}>{people.map(r=><Avatar key={r.user_id} name={p.nameOf(r.user_id)} color={r.user_id===me&&!C.classic?'#FFFFFF':p.colorOf(r.user_id)} pending={!logged.has(r.user_id)}/>)}</View>}</>;
 const label=!running?'Fill in days':mine?'Edit today':'Log today';
 if(C.classic)return <Card>{body}{canLog(c,now)&&<Button title={label} icon="footsteps-outline" kind={mine?'secondary':'primary'} onPress={()=>p.onLog()}/>}</Card>;
 return <View style={[s.checkIn,p.wide&&{width:310}]}>{body}{canLog(c,now)&&<Pressable accessibilityRole="button" onPress={()=>p.onLog()} style={[s.darkButton,mine&&{backgroundColor:'transparent',borderWidth:2,borderColor:C.ink}]}><T style={{color:mine?C.ink:C.onStage,fontWeight:'700',fontSize:17}}>{label}</T></Pressable>}</View>;
}
export function StepsAndCore(p:FitnessProps){
 const goal=goals(p.challenge),started=p.now>=p.challenge.starts_on;
 return <Card><Head title={C.classic?'Leaderboard':'Steps and core'} detail={'Goals: '+count(goal.steps)+' steps a day and '+goal.core+' core days.'}/><View>{p.ranks.map(r=><View key={r.user_id} style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:10,paddingHorizontal:10,borderRadius:10,backgroundColor:r.user_id===p.me?C.selected:'transparent'}}>
  <T style={{width:20,fontWeight:'800',fontSize:17}}>{started&&r.overall?r.rank:'–'}</T><Avatar name={p.nameOf(r.user_id)} color={p.colorOf(r.user_id)} size={36}/>
  <View style={{flex:1,minWidth:0,gap:1}}><T numberOfLines={1} style={{fontWeight:'700',fontSize:16}}>{p.nameOf(r.user_id)}</T><T style={s.small}>{count(r.average)} steps a day</T><T style={s.small}>{r.coreDays} of {goal.core} core days</T></View>
  <T accessibilityLabel={'Score '+r.label} style={{fontWeight:'800',fontSize:20}}>{r.label}</T></View>)}</View></Card>;
}
export function Invite({challenge}:{challenge:Challenge}){return <View style={{gap:8}}><T accessibilityRole="header" style={s.h2}>Bring your friends in</T><T style={s.small}>Send them your link and this code.</T><T selectable style={{fontSize:20,fontWeight:'800'}}>{challenge.invite_code}</T></View>;}
// Everything on the Race page below the podium.
export function RaceDetails(p:FitnessProps){
 const list=<StepsAndCore {...p}/>,invite=p.ranks.length===1?<Invite challenge={p.challenge}/>:null;
 return p.wide?<View style={{flexDirection:'row',minHeight:340}}><View style={{flex:1,padding:34,gap:34}}>{list}{invite}</View><Today {...p}/></View>:<><Today {...p}/><View style={{padding:p.desktop?34:20,paddingBottom:40,gap:34}}>{invite}{list}</View></>;
}
export function Awards(p:FitnessProps){
 const over=p.now>lastDayToLog(p.challenge),champs=p.ranks.filter(r=>r.rank===1&&r.overall>0),planks=[...p.ranks].filter(r=>r.lastPlank).sort((a,b)=>b.lastPlank!-a.lastPlank!),longest=Math.max(1,...planks.map(r=>Math.max(r.firstPlank!,r.lastPlank!)));
 return <Columns wide={p.desktop}><View style={{gap:20}}>
  <View style={[C.classic?s.invite:[s.checkIn,{borderRadius:16}],{flexDirection:'row',alignItems:'center',justifyContent:'flex-start',flexWrap:'nowrap',gap:16}]}>{champs.slice(0,1).map(r=><Avatar key={r.user_id} name={p.nameOf(r.user_id)} color={r.user_id===p.me&&!C.classic?'#FFFFFF':p.colorOf(r.user_id)} size={64}/>)}<View style={{flex:1,gap:3}}><T style={{fontSize:15}}>Overall Champion{over?'':', so far'}</T><T accessibilityRole="header" style={{fontSize:25,lineHeight:30,fontWeight:'800'}}>{champs.length?names(p,champs)+', '+champs[0].label:'No one yet'}</T></View></View>
  <View>{awards(p.ranks).map(a=><View key={a.id} style={{flexDirection:'row',alignItems:'center',gap:14,paddingVertical:12,borderBottomWidth:1,borderColor:C.line}}><I name={a.icon as Icon} size={25} color={C.accent}/><View style={{flex:1,gap:2}}><T style={s.small}>{a.title}{a.detail?', '+a.detail.toLowerCase():''}</T><T style={{fontWeight:'700',fontSize:17}}>{a.winners.length?names(p,a.winners):'No one yet'}</T></View><T style={{fontWeight:'800',fontSize:17}}>{a.value}</T></View>)}</View>
 </View><Card><Head title="Plank check-ins" detail="First hold to latest hold, in seconds."/>{planks.map(r=>{const from=Math.min(r.firstPlank!,r.lastPlank!)/longest*100,to=Math.max(r.firstPlank!,r.lastPlank!)/longest*100;return <View key={r.user_id} accessibilityLabel={`${p.nameOf(r.user_id)}: first ${r.firstPlank}, latest ${r.lastPlank} seconds`} style={{flexDirection:'row',alignItems:'center',gap:12}}><T numberOfLines={1} style={{width:74,fontWeight:'700'}}>{p.nameOf(r.user_id)}</T><View style={{flex:1,height:10,borderRadius:5,backgroundColor:C.track}}><View style={{position:'absolute',left:`${from}%`,width:`${to-from}%`,height:10,borderRadius:5,backgroundColor:C.classic?C.accent:p.colorOf(r.user_id)}}/><View style={{position:'absolute',left:`${r.firstPlank!/longest*100}%`,marginLeft:-3,top:-3,width:3,height:16,backgroundColor:C.ink}}/></View><T style={{width:34,textAlign:'right',fontWeight:'700'}}>{r.lastPlank}</T></View>;})}{!planks.length&&<T style={s.small}>Nobody has logged a plank hold yet. You can add one when you log a day.</T>}<T style={s.small}>Planks are for the side awards only and never change the ranking.</T></Card></Columns>;
}
// preview shows the calendar without letting anyone tap it.
export function Month(p:FitnessProps&{preview?:boolean}){
 const c=p.challenge,first=c.starts_on.slice(0,7),last=c.ends_on.slice(0,7),start=newestDay(c,p.now).slice(0,7),[chosen,setChosen]=useState(''),month=chosen&&chosen>=first&&chosen<=last?chosen:start<first?first:start,mine=new Map(p.days.filter(d=>d.user_id===p.me).map(d=>[d.day,d])),goal=goals(c).steps,full=C.classic?C.mint:C.yellow,part=C.classic?C.light:'#FFEDAE',open=!p.preview&&canLog(c,p.now);
 const arrow=(n:number,label:string,icon:Icon)=>{const to=addMonths(month,n),off=to<first||to>last;return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={off} hitSlop={8} onPress={()=>setChosen(to)} style={{opacity:off?.3:1}}><I name={icon} size={24} color={C.accent}/></Pressable>;};
 return <Card><Head title={'Your '+monthName(month)} detail={open?'Tap a day to log or fix it.':undefined} action={first!==last&&<View style={{flexDirection:'row',gap:14}}>{arrow(-1,'Previous month','chevron-back')}{arrow(1,'Next month','chevron-forward')}</View>}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',marginHorizontal:-2.5}}>{['M','T','W','T','F','S','S'].map((x,i)=><T key={i} style={[s.small,{width:'14.28%',textAlign:'center',paddingBottom:4}]}>{x}</T>)}{monthCells(month).map((d,i)=>{if(!d)return <View key={i} style={{width:'14.28%'}}/>;const x=mine.get(d),inside=d>=c.starts_on&&d<=c.ends_on,missed=inside&&!x&&d<p.now,today=d===p.now,can=inside&&open&&d<=p.now;
   return <View key={d} style={{width:'14.28%',padding:2.5}}><Pressable accessibilityRole="button" disabled={!can} onPress={()=>p.onLog(d)} accessibilityLabel={displayDate(d)+(x?': '+count(x.steps)+' steps'+(x.core?', core day':''):missed?': missed':'')} style={{height:46,borderRadius:9,overflow:'hidden',backgroundColor:x?C.track:'transparent',borderWidth:today?2.5:missed?2:x?0:1.5,borderStyle:missed?'dashed':'solid',borderColor:today?C.ink:missed?C.accent:C.line,opacity:inside?1:.35}}>
    {x&&<View style={{position:'absolute',left:0,right:0,bottom:0,height:`${Math.min(100,x.steps/goal*100)}%`,backgroundColor:x.steps>=goal?full:part}}/>}<T style={{position:'absolute',left:6,top:2,fontSize:13,fontWeight:'700',color:x||today||missed?C.ink:C.muted}}>{Number(d.slice(8))}</T>{x?.core&&<View style={{position:'absolute',right:6,bottom:6,width:10,height:10,borderRadius:5,backgroundColor:C.accent}}/>}</Pressable></View>;})}</View>
  <View style={{flexDirection:'row',flexWrap:'wrap',columnGap:16,rowGap:6}}>{[[full,count(goal)+' or more',4],[part,'Under',4],[C.accent,'Core day',7]].map(([color,label,r])=><View key={label} style={{flexDirection:'row',alignItems:'center',gap:6}}><View style={{width:14,height:14,borderRadius:Number(r),backgroundColor:String(color)}}/><T style={s.small}>{label}</T></View>)}</View></Card>;
}
export function HowItWorks(p:FitnessProps){
 const goal=goals(p.challenge),mine=p.ranks.find(r=>r.user_id===p.me);
 return <Card><Head title="How your score works"/>{[['Steps',mine?.stepScore??0,count(mine?.average??0)+' of '+count(goal.steps)+' a day'],['Core',mine?.coreScore??0,(mine?.coreDays??0)+' of '+goal.core+' days']].map(([label,score,detail])=><View key={label} style={{gap:6}}><View style={s.between}><T style={s.rowTitle}>{label}</T><T style={s.small}>{detail}</T><T style={s.rowValue}>{percent(Number(score))}</T></View><Progress value={Number(score)*100}/></View>)}<T style={{lineHeight:22}}>Steps and core count equally, and each tops out at 125%. If either one is zero, your score is zero, so you need both.</T><T style={s.small}>Your score climbs during the challenge, because core days count toward the full goal of {goal.core}. A missed day counts as 0 steps until you fill it in.</T></Card>;
}
export function You({account,...p}:FitnessProps&{account:React.ReactNode}){
 const mine=p.ranks.find(r=>r.user_id===p.me),facts=[['Score',mine?.label??'0%'],['Place',mine?.overall?mine.rank+' of '+p.ranks.length:'—'],['Steps a day',count(mine?.average??0)],['Core days',String(mine?.coreDays??0)]];
 return <><View style={{flexDirection:'row',flexWrap:'wrap',rowGap:20,marginBottom:C.classic?4:32}}>{facts.map(([label,value])=><View key={label} style={{width:p.desktop?'25%':'50%'}}><T display style={{fontSize:p.desktop?44:34,fontWeight:C.classic?'900':undefined}}>{value}</T><T style={s.small}>{label}</T></View>)}</View><Columns wide={p.desktop}><Month {...p}/><><HowItWorks {...p}/>{account}</></Columns></>;
}
export function FormatDetails({challenge}:{challenge:Challenge}){const g=goals(challenge);return <T style={s.small}>Average {count(g.steps)} steps a day and do {g.core} core days. Best combined score wins.</T>;}
export function Rules({challenge}:{challenge:Challenge}){
 const g=goals(challenge);if(challenge.rules_text)return <T style={{lineHeight:23}}>{challenge.rules_text}</T>;
 return <>{[['Log every day','Add your steps and whether you did core.'],['Core day','At least '+CORE_MINUTES+' minutes of core. One per day.'],['Goals',count(g.steps)+' steps a day on average, and '+g.core+' core days.'],['Winning','Best combined score. More core days breaks a tie.'],['Missed days','These count as 0 steps until you fill them in.'],['Proof','None needed. Just be honest.']].map(([title,body],i)=><View key={title} style={{flexDirection:'row',gap:14}}><T style={{width:22,fontWeight:'800',fontSize:18}}>{i+1}</T><View style={{flex:1,gap:3}}><T style={s.rowTitle}>{title}</T><T style={s.small}>{body}</T></View></View>)}</>;
}
export function KeyDates({challenge:c}:{challenge:Challenge}){return <Card><Head title="Dates to remember"/>{[['First day',c.starts_on],['Last day',c.ends_on],['Last chance to fill in days',lastDayToLog(c)]].map(([label,d])=><View key={label} style={s.between}><T style={[s.rowTitle,{flex:1}]}>{label}</T><T style={s.small}>{displayDate(d)} {d.slice(0,4)}</T></View>)}</Card>;}

// Classic theme: the same information with the original green layout.
export function ClassicHome(p:FitnessProps&{headline:string}){
 const {challenge:c,now}=p,mine=p.ranks.find(r=>r.user_id===p.me),goal=goals(c),closed=opens(p),left=Math.max(0,daysBetween(now,c.ends_on)+1),pill=(icon:Icon,text:string,color:string)=><View style={s.heroPill}><I name={icon} color={color} size={15}/><T style={{color,fontWeight:'700',fontSize:13}}>{text}</T></View>;
 return <><View style={[s.hero,{flexDirection:p.wide?'row':'column'}]}><View style={{flex:1,gap:9}}><T style={{color:C.onDarkSoft,fontSize:15}}>Your score</T><T style={{color:C.onDark,fontSize:p.wide?49:43,fontWeight:'900',letterSpacing:-2}}>{mine?.label??'0%'}</T><View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{pill('trophy-outline','Rank '+(mine?.overall?mine.rank:'—')+' of '+p.ranks.length,C.mint)}{pill('calendar-outline',left+(left===1?' day left':' days left'),C.onDarkSoft)}</View></View>
  <View style={{flex:p.wide?1:undefined,gap:13,justifyContent:'center'}}><T style={{color:C.onDark,fontWeight:'700',fontSize:17}}>{p.headline}</T><T style={{color:C.onDarkSoft}}>{count(mine?.average??0)} steps a day, {mine?.coreDays??0} of {goal.core} core days</T><Pressable accessibilityRole="button" disabled={!!closed} onPress={()=>p.onLog()} style={[s.heroButton,!!closed&&{opacity:.5}]}><I name="add" color={C.onMint} size={23}/><T style={{fontWeight:'800',color:C.onMint,fontSize:15}}>{closed||'Log a day'}</T></Pressable></View></View>
 <View style={[s.dashboardGrid,{flexDirection:p.wide?'row':'column'}]}><View style={{flex:p.wide?1.35:undefined}}><StepsAndCore {...p}/></View><View style={{flex:p.wide?1:undefined,gap:16}}><Today {...p}/>{p.ranks.length===1&&<Card><Invite challenge={c}/></Card>}</View></View></>;
}
