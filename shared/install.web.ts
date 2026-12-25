import {useSyncExternalStore} from 'react';
// Offers "Add to home screen" on phones, unless SideQuest was opened from the home screen.
export type InstallMode='none'|'ios'|'android';
const KEY='sidequest-install-hint';
type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
let offer:InstallEvent|null=null,installed=false,hidden=false;
const listeners=new Set<()=>void>();let version=0;
const changed=()=>{version++;listeners.forEach(f=>f());};
if(typeof window!=='undefined'){
 installed=window.matchMedia('(display-mode: standalone)').matches||(navigator as any).standalone===true;
 try{hidden=window.localStorage.getItem(KEY)==='hidden';}catch{}
 // Android's Chrome hands us its own install pop-up to show later.
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e as InstallEvent;changed();});
 window.addEventListener('appinstalled',()=>{installed=true;offer=null;changed();});
}
function mode():InstallMode{
 if(typeof navigator==='undefined'||installed)return 'none';
 const ua=navigator.userAgent;
 // iPads say they are Macs, but Macs have no touch screen.
 if(/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))return 'ios';
 return /Android/.test(ua)?'android':'none';
}
function hideHint(){hidden=true;try{window.localStorage.setItem(KEY,'hidden');}catch{}changed();}
// Returns true if the phone showed its own pop-up; otherwise show the steps.
async function install(){if(!offer)return false;const e=offer;offer=null;await e.prompt();if((await e.userChoice).outcome==='accepted')hideHint();return true;}
export function useInstall(){
 useSyncExternalStore(f=>{listeners.add(f);return()=>{listeners.delete(f);};},()=>version,()=>version);
 return {mode:mode(),hintHidden:hidden,hideHint,install};
}
