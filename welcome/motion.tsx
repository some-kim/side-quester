import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,View,ViewStyle} from 'react-native';
// Movement for the welcome page. People who turn on "reduce motion" on their
// device see everything in place right away.
const native=Platform.OS!=='web';
export function useReducedMotion(){
 const [reduced,setReduced]=useState(()=>!native&&typeof window!=='undefined'&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{AccessibilityInfo.isReduceMotionEnabled().then(setReduced).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>sub.remove();},[]);
 return reduced;
}
// The page tells everything inside it when it scrolls and how tall the screen is.
export type Scroll={listen:(f:()=>void)=>()=>void;height:number;reduced:boolean};
export const ScrollContext=createContext<Scroll>({listen:()=>()=>{},height:0,reduced:true});
// True once this has been scrolled into view. It never goes back to false.
export function useSeen(){
 const ref=useRef<React.ComponentRef<typeof View>>(null),{listen,height,reduced}=useContext(ScrollContext),[seen,setSeen]=useState(false);
 useEffect(()=>{if(seen||reduced||!height)return;const look=()=>ref.current?.measureInWindow((_x,y,_w,h)=>{if(h>0&&y<height*.86)setSeen(true);});const stop=listen(look),t=setTimeout(look,60);return()=>{stop();clearTimeout(t);};},[seen,reduced,height,listen]);
 return {ref,seen:seen||reduced,reduced};
}
// Moves smoothly to a new number whenever `to` changes.
export function useMove(to:number,{duration=650,delay=0,reduced=false,layout=false}={}){
 const [value]=useState(()=>new Animated.Value(to));
 useEffect(()=>{if(reduced){value.setValue(to);return;}const a=Animated.timing(value,{toValue:to,duration,delay,easing:Easing.out(Easing.cubic),useNativeDriver:native&&!layout});a.start();return()=>a.stop();},[to,duration,delay,reduced,layout,value]);
 return value;
}
export function Reveal({children,delay=0,style}:{children:React.ReactNode;delay?:number;style?:ViewStyle}){
 const {ref,seen,reduced}=useSeen(),v=useMove(seen?1:0,{delay,reduced});
 return <View ref={ref} collapsable={false} style={style}><Animated.View style={{opacity:v,transform:[{translateY:v.interpolate({inputRange:[0,1],outputRange:[36,0]})}]}}>{children}</Animated.View></View>;
}
export function Pop({show,delay=0,reduced,children}:{show:boolean;delay?:number;reduced:boolean;children:React.ReactNode}){
 const v=useMove(show?1:0,{duration:380,delay:show?delay:0,reduced});
 return <Animated.View style={{opacity:v,transform:[{scale:v.interpolate({inputRange:[0,1],outputRange:[.5,1]})}]}}>{children}</Animated.View>;
}
