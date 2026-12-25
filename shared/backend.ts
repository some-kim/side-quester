import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, Session } from '@supabase/supabase-js';
import type { Challenge, Member, Entry, CheckIn, Proposal } from './challenge';
import type { Comment, Vote } from '../money/social';
const url=process.env.EXPO_PUBLIC_SUPABASE_URL;
const key=process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const db=url&&key?createClient(url,key,{auth:{storage:AsyncStorage,autoRefreshToken:true,persistSession:true,detectSessionInUrl:false}}):null;
export type {Session};
export async function groups():Promise<Challenge[]> {
 const {data,error}=await db!.from('challenges').select('*').order('starts_on',{ascending:false});
 if(error)throw error;return data as Challenge[];
}
// Supabase returns up to 1,000 rows at a time, so keep asking until there are no more.
const PAGE=1000;
export async function allRows<R>(page:(from:number,to:number)=>PromiseLike<{data:unknown;error:unknown}>):Promise<R[]>{
 const rows:R[]=[];
 for(;;){const {data,error}=await page(rows.length,rows.length+PAGE-1);if(error)throw error;const got=(data??[]) as R[];rows.push(...got);if(got.length<PAGE)return rows;}
}
export async function groupData(id:string,user:string):Promise<{members:Member[],entries:Entry[],checkins:CheckIn[],comments:Comment[],votes:Vote[],challenge:Challenge,proposals:Proposal[]|null,reminders:boolean|null,sharing:boolean}>{
 const [m,e,c,comments,votes,challenge,proposals,reminders,sharing]=await Promise.all([db!.from('memberships').select('user_id,display_name').eq('challenge_id',id),allRows<Entry>((from,to)=>db!.from('entries').select('*').eq('challenge_id',id).order('earned_on',{ascending:false}).order('id').range(from,to)),db!.from('checkins').select('challenge_id,user_id,period').eq('challenge_id',id),db!.from('entry_comments').select('*').eq('challenge_id',id).order('created_at'),db!.from('award_votes').select('*').eq('challenge_id',id),db!.from('challenges').select('*').eq('id',id).single(),db!.from('change_proposals').select('*,proposal_votes(voter_id,approve)').eq('challenge_id',id).eq('status','open'),db!.from('memberships').select('email_reminders').eq('challenge_id',id).eq('user_id',user).single(),db!.from('entries').select('proof_shared').limit(1)]);
 for(const x of [m,c,comments,votes,challenge])if(x.error)throw x.error;
 return {members:m.data as Member[],entries:e,checkins:c.data as CheckIn[],comments:comments.data as Comment[],votes:votes.data as Vote[],challenge:challenge.data as Challenge,
  // null hides the feature until voting.sql / reminders.sql has been run.
  proposals:proposals.error?null:proposals.data as Proposal[],reminders:reminders.error?null:Boolean(reminders.data.email_reminders),
  // Receipts stay private to the uploader until shared-receipts.sql has been run.
  sharing:!sharing.error};
}
