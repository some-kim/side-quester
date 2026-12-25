import {useSyncExternalStore} from 'react';
import {Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Palette,THEMES,ThemeId} from './colors';
// Each person's choice is saved on their own device. Podium is the default.
const KEY='sidequest-look';
let current:ThemeId='podium';
// C always holds the current colors, and themed() styles always match them.
export const C:Palette={...THEMES.podium};
const listeners=new Set<()=>void>(),sheets:(()=>void)[]=[];
const known=(x:unknown):x is ThemeId=>x==='podium'||x==='classic';
function apply(id:ThemeId){current=id;Object.assign(C,THEMES[id]);sheets.forEach(f=>f());listeners.forEach(f=>f());}
export function switchTheme(){apply(current==='podium'?'classic':'podium');AsyncStorage.setItem(KEY,current).catch(()=>{});}
// Any screen that should redraw when the theme changes calls this.
export function useTheme(){return useSyncExternalStore(f=>{listeners.add(f);return()=>{listeners.delete(f);};},()=>current,()=>current);}
// Styles that are rebuilt when the theme changes.
export function themed<K extends string>(make:()=>Record<K,any>):Record<K,any>{const sheet=make();sheets.push(()=>Object.assign(sheet,make()));return sheet;}
// On the web the choice can be read before the first paint, so there is no flash.
if(Platform.OS==='web'){try{const saved=typeof window==='undefined'?null:window.localStorage.getItem(KEY);if(known(saved))apply(saved);}catch{}}
else AsyncStorage.getItem(KEY).then(saved=>{if(known(saved))apply(saved);}).catch(()=>{});
