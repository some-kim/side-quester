import React from 'react';
import {View} from 'react-native';
import {C} from './theme';
import {Avatar,T} from './ui';
import {podiumOrder} from './challenge';

// score sets the height, and label is what people read.
export type OnPodium={user_id:string;display_name:string;score:number;rank:number;label:string};
// Everyone stands on a block. The higher their score, the taller it is.
export function Podium({people,colorOf,me,height,small}:{people:OnPodium[];colorOf:(id:string)=>string;me:string;height:number;small:boolean}){
 const scored=people.some(p=>p.score>0),max=Math.max(1,...people.map(p=>p.score)),head=small?82:88,low=small?64:94,room=height-head;
 return <View accessibilityLabel={'Standings: '+people.map(p=>`${p.rank}. ${p.display_name}, ${p.label}`).join('; ')} style={{height,flexDirection:'row',alignItems:'flex-end',justifyContent:'center',gap:small?7:12}}>
  {podiumOrder(people).map(p=>{const h=Math.max(low,Math.min(room,p.score/max*room)),short=h<120;return <View key={p.user_id} style={{flex:1,maxWidth:small?120:170,minWidth:0}}>
   <View style={{alignItems:'center',gap:4,paddingBottom:7}}><Avatar name={p.user_id===me?'You':p.display_name} color={colorOf(p.user_id)} size={small?40:46} ring={p.user_id===me}/><T numberOfLines={1} style={{color:C.onStage,fontWeight:'700',fontSize:small?14:16,maxWidth:'100%'}}>{p.user_id===me?'You':p.display_name}</T></View>
   <View style={[{height:h,backgroundColor:colorOf(p.user_id),borderTopLeftRadius:14,borderTopRightRadius:14},small?{alignItems:'center',paddingTop:8}:{paddingTop:short?10:15,paddingHorizontal:16}]}>{scored&&<T display style={{fontSize:small?31:short?37:56,lineHeight:small?33:short?39:56}}>{p.rank}</T>}<T numberOfLines={short?1:2} style={{fontWeight:'700',fontSize:small?14:short?17:20,textAlign:small?'center':'left'}}>{p.label}</T></View>
  </View>;})}
 </View>;
}
