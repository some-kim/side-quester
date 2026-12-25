import React,{useState} from 'react';
import {View} from 'react-native';
import Svg,{Line,Path,Polygon} from 'react-native-svg';
import {C} from './theme';
import {Avatar,T} from './ui';
import {money} from './challenge';
import {monthTicks,podiumOrder,raceLines,Ranked,spread} from './race';
import type {Entry} from './challenge';

// Everyone stands on a block. The more they have earned, the taller it is.
export function Podium({people,colorOf,me,height,small}:{people:Ranked[];colorOf:(id:string)=>string;me:string;height:number;small:boolean}){
 const scored=people.some(p=>p.score>0),max=Math.max(1,...people.map(p=>p.score)),head=small?82:88,low=small?64:94,room=height-head;
 return <View accessibilityLabel={'Standings: '+people.map(p=>`${p.rank}. ${p.display_name}, ${p.label}`).join('; ')} style={{height,flexDirection:'row',alignItems:'flex-end',justifyContent:'center',gap:small?7:12}}>
  {podiumOrder(people).map(p=>{const h=Math.max(low,Math.min(room,p.score/max*room)),short=h<120;return <View key={p.user_id} style={{flex:1,maxWidth:small?120:170,minWidth:0}}>
   <View style={{alignItems:'center',gap:4,paddingBottom:7}}><Avatar name={p.user_id===me?'You':p.display_name} color={colorOf(p.user_id)} size={small?40:46} ring={p.user_id===me}/><T numberOfLines={1} style={{color:C.onStage,fontWeight:'700',fontSize:small?14:16,maxWidth:'100%'}}>{p.user_id===me?'You':p.display_name}</T></View>
   <View style={[{height:h,backgroundColor:colorOf(p.user_id),borderTopLeftRadius:14,borderTopRightRadius:14},small?{alignItems:'center',paddingTop:8}:{paddingTop:short?10:15,paddingHorizontal:16}]}>{scored&&<T display style={{fontSize:small?31:short?37:56,lineHeight:small?33:short?39:56}}>{p.rank}</T>}<T numberOfLines={short?1:2} style={{fontWeight:'700',fontSize:small?14:short?17:20,textAlign:small?'center':'left'}}>{p.label}</T></View>
  </View>;})}
 </View>;
}

// The same race as lines: each step up is someone logging income.
export function RaceGraph({people,entries,colorOf,me,start,now,height,small}:{people:Ranked[];entries:Entry[];colorOf:(id:string)=>string;me:string;start:string;now:string;height:number;small:boolean}){
 const [width,setWidth]=useState(0);
 const lines=raceLines(people.map(p=>p.user_id),entries,start).sort((a,b)=>b.total-a.total),days=Math.max(1,Math.round((Date.parse(now)-Date.parse(start))/86400000));
 const top=24,bottom=height-30,right=small?92:140,w=Math.max(1,width-right),peak=Math.max(1,...lines.map(l=>l.total))*1.04;
 const x=(d:number)=>d/days*w,y=(v:number)=>bottom-v/peak*(bottom-top),r=small?14:19;
 const step=[1,2,5].flatMap(n=>[...Array(8)].map((_,p)=>n*10**(p+2))).sort((a,b)=>a-b).find(s=>peak/s<=4)??peak,marks=[...Array(4)].map((_,i)=>(i+1)*step).filter(v=>v<peak);
 const ends=spread(lines.map(l=>y(l.total)),small?r*2+1:r*2+3,bottom-r+4);
 return <View onLayout={e=>setWidth(e.nativeEvent.layout.width)} accessibilityLabel={'Earnings over time: '+lines.map(l=>`${people.find(p=>p.user_id===l.id)?.display_name} ${money(l.total)}`).join('; ')} style={{height}}>{width>0&&<>
  <Svg width={width} height={height} style={{position:'absolute'}}>{marks.map(v=><Line key={v} x1={0} x2={w} y1={y(v)} y2={y(v)} stroke={C.stageLine} strokeWidth={1}/>)}<Line x1={0} x2={w} y1={bottom} y2={bottom} stroke={C.onStageSoft} strokeWidth={2}/>
   {[...lines].reverse().sort((a,b)=>Number(a.id===me)-Number(b.id===me)).map(l=>{const i=lines.indexOf(l);return <Path key={l.id} d={`M0 ${bottom}`+l.points.map(p=>`H${x(p.day)}V${y(p.total)}`).join('')+`H${w-8}L${w} ${ends[i]}`} fill="none" stroke={colorOf(l.id)} strokeWidth={l.id===me?6:3.5} strokeLinejoin="round"/>;})}</Svg>
  {marks.map(v=><T key={v} style={{position:'absolute',left:0,top:y(v)-19,fontSize:13,color:C.onStageSoft}}>{money(v)}</T>)}
  {monthTicks(start,now).filter(t=>x(t.day)<w-20).map(t=><T key={t.day} style={{position:'absolute',left:x(t.day),top:bottom+8,fontSize:13,color:C.onStageSoft}}>{t.label}</T>)}
  {lines.map((l,i)=>{const name=l.id===me?'You':people.find(p=>p.user_id===l.id)?.display_name??'Member';return <View key={l.id} style={{position:'absolute',left:w-r,top:ends[i]-r,width:right+r,height:r*2,flexDirection:'row',alignItems:'center',gap:8}}><Avatar name={name} color={colorOf(l.id)} size={r*2}/><View style={{flex:1}}>{!small&&<T numberOfLines={1} style={{color:C.onStage,fontWeight:'700',fontSize:15,lineHeight:17}}>{name}</T>}<T numberOfLines={1} style={{color:C.onStage,fontWeight:small?'700':'400',fontSize:small?14:15,lineHeight:18}}>{money(l.total)}</T></View></View>;})}
 </>}</View>;
}

// Five-sided comparison. Further out is closer to the group's best.
export function Versus({labels,shapes,names,color}:{labels:string[];shapes:number[][];names:string[];color:string}){
 const w=300,h=232,cx=w/2,cy=122,r=84,at=(v:number,i:number):[number,number]=>[cx+Math.sin(i*2*Math.PI/5)*r*v,cy-Math.cos(i*2*Math.PI/5)*r*v],points=(vs:number[])=>vs.map((v,i)=>at(Math.max(.05,v),i).join()).join(' ');
 return <View><View accessibilityLabel={names.map((n,k)=>n+': '+labels.map((l,i)=>l+' '+Math.round(shapes[k][i]*100)+'%').join(', ')).join('. ')} style={{width:w,height:h}}>
  <Svg width={w} height={h}>{[1/3,2/3,1].map(k=><Polygon key={k} points={points(labels.map(()=>k))} fill="none" stroke="#D3C5AB" strokeWidth={1.3}/>)}<Polygon points={points(shapes[1])} fill="none" stroke={color} strokeWidth={3} strokeDasharray="6 5"/><Polygon points={points(shapes[0])} fill={C.accent} fillOpacity={.22} stroke={C.accent} strokeWidth={3.5} strokeLinejoin="round"/></Svg>
  {labels.map((l,i)=>{const [x,y]=at(1.13,i),side=i===0?'center':i<3?'left':'right';return <T key={l} style={{position:'absolute',width:90,top:y-(i===0?14:9),left:side==='center'?x-45:side==='left'?x:x-90,textAlign:side,fontSize:14,fontWeight:'600'}}>{l}</T>;})}
 </View><View style={{flexDirection:'row',gap:18,marginTop:4}}>{names.map((n,i)=><View key={n+i} style={{flexDirection:'row',alignItems:'center',gap:7}}><View style={{width:20,borderTopWidth:4,borderStyle:i?'dashed':'solid',borderColor:i?color:C.accent}}/><T style={{fontSize:14,color:C.muted}}>{n}</T></View>)}</View></View>;
}
