import {Platform,Share} from 'react-native';
// Copies on the website, and opens the share menu in the phone apps. False means neither worked.
export async function copyText(text:string){try{if(Platform.OS==='web')await navigator.clipboard.writeText(text);else await Share.share({message:text});return true;}catch{return false;}}
