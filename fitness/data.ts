// Reads and saves fitness days. Run supabase/fitness.sql once to create the tables.
import {allRows,db} from '../shared/backend';
import type {FitnessDay} from './scoring';
export const loadDays=(challenge:string)=>allRows<FitnessDay>((from,to)=>db!.from('fitness_days').select('challenge_id,user_id,day,steps,core,plank_seconds').eq('challenge_id',challenge).order('day').order('user_id').range(from,to));
export async function saveDay(day:FitnessDay){const {error}=await db!.from('fitness_days').upsert(day);if(error)throw error;}
export async function createFitness(v:{name:string;start:string;end:string;displayName:string;steps:number;core:number;rules:string;prizes:string}):Promise<string>{
 const {data,error}=await db!.rpc('create_fitness_challenge',{p_name:v.name,p_start:v.start,p_end:v.end,p_display_name:v.displayName,p_step_target:v.steps,p_core_goal:v.core,p_rules:v.rules,p_prizes:v.prizes});
 if(error?.code==='PGRST202')throw new Error('Fitness challenges aren’t turned on yet. Run supabase/fitness.sql in Supabase first.');
 if(error)throw error;return data;
}
