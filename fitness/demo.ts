// Made-up numbers for the demo, dated the same day as the money demo.
import {addDays,Challenge,DEMO_USER} from '../shared/challenge';
import type {FitnessDay} from './scoring';
export const DEMO_FITNESS:Challenge={id:'demo-fitness',name:'February Steps + Core',starts_on:'2027-02-01',ends_on:'2027-02-28',invite_code:'DEMO27',owner_id:DEMO_USER,format:'fitness',step_target:8000,core_goal:16};
// Average steps, core every so many days, days missed, and plank holds by week.
const PLAN:Record<string,[number,number[],number[],number[]]>={
 me:[8900,[1,2,4,5,8,9,11,12,15,17,18,22,23],[24],[45,55,68,75]],
 j:[11500,[2,6,9,13,17,20,24],[],[90,92,95,100]],
 a:[9100,[1,3,4,6,8,10,11,13,15,17,18,20,22,24,25],[],[60,66,74,80]],
 m:[7100,[1,5,8,10,14,17,19,21,24],[7],[30,38,47,55]],
 r:[6800,[3,9,12,18,25],[4,13,14],[50,52,55,58]],
};
export const DEMO_DAYS:FitnessDay[]=Object.entries(PLAN).flatMap(([user_id,[steps,core,missed,planks]],p)=>[...Array(26)].flatMap((_,i)=>{const n=i+1;if(missed.includes(n)||(n===26&&user_id!=='a'&&user_id!=='j'))return [];return [{challenge_id:DEMO_FITNESS.id,user_id,day:addDays(DEMO_FITNESS.starts_on,i),steps:Math.round(steps*(.72+((n*37+p*53)%57)/100)),core:core.includes(n),plank_seconds:n%7===1?planks[Math.floor(n/7)]??null:null}];}));
