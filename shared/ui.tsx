import React from 'react';
import {Pressable,StyleSheet,Text,TextProps,TextStyle,View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {C} from './theme';
export const FONTS={'SideQuest-Regular':require('../assets/fonts/SideQuest-Regular.ttf'),'SideQuest-Bold':require('../assets/fonts/SideQuest-Bold.ttf'),'SideQuest-ExtraBold':require('../assets/fonts/SideQuest-ExtraBold.ttf'),'SideQuest-Display':require('../assets/fonts/SideQuest-Display.ttf')};
export type Icon=React.ComponentProps<typeof Ionicons>['name'];
export function I({name,size=20,color=C.ink}:{name:Icon;size?:number;color?:string}){return <Ionicons name={name} size={size} color={color}/>;}
// Podium uses the SideQuest font and Classic uses the device's own.
// Each weight is its own font file, so fontWeight picks the file.
export function T({children,style,display,...rest}:TextProps&{display?:boolean}){
 if(C.classic)return <Text {...rest} style={[{fontSize:15,color:C.ink},style]}>{children}</Text>;
 const {fontWeight,...flat}=StyleSheet.flatten([{fontSize:15,color:C.ink},style]) as TextStyle,weight=Number(fontWeight??400);
 return <Text {...rest} style={[flat,{fontFamily:display?'SideQuest-Display':weight>=800?'SideQuest-ExtraBold':weight>=600?'SideQuest-Bold':'SideQuest-Regular'}]}>{children}</Text>;
}
export function Avatar({name,color,size=C.avatarSize,pending=false,ring=false}:{name:string;color:string;size?:number;pending?:boolean;ring?:boolean}){
 const face=<View style={[{width:size,height:size,borderRadius:size/2,alignItems:'center',justifyContent:'center',backgroundColor:color},pending&&{backgroundColor:'transparent',borderWidth:2.5,borderStyle:'dashed',borderColor:C.accent}]}><T style={{fontSize:Math.max(12,size*.34),fontWeight:'800',color:pending?C.accent:C.ink}}>{name.slice(0,2).toUpperCase()}</T></View>;
 return ring?<View style={{padding:3,borderRadius:size,borderWidth:3,borderColor:C.onStage}}>{face}</View>:face;
}
export function Switcher<X extends string>({options,value,onChange}:{options:{id:X;label:string}[];value:X;onChange:(x:X)=>void}){
 return <View style={{flexDirection:'row',alignSelf:'flex-start',backgroundColor:C.navy,borderRadius:12,padding:4}}>{options.map(o=><Pressable key={o.id} accessibilityRole="button" aria-pressed={value===o.id} onPress={()=>onChange(o.id)} style={{paddingHorizontal:14,paddingVertical:9,borderRadius:9,backgroundColor:value===o.id?C.yellow:'transparent'}}><T style={{fontSize:14,fontWeight:'700',color:value===o.id?C.ink:C.onNavy}}>{o.label}</T></Pressable>)}</View>;
}
