import test from 'node:test';
import assert from 'node:assert/strict';
import {DEMO_CHALLENGE,earned,votesNeeded,periodFor,validDate,rankMembers,DEMO_MEMBERS,DEMO_ENTRIES} from '../shared/challenge.ts';
test('Only the amount earned counts',()=>{assert.equal(earned({gross_cents:10000,expense_cents:0}),10000);});
test('A change needs more than half of the group',()=>{assert.deepEqual([1,2,3,4,5,6].map(votesNeeded),[1,2,2,3,3,4]);});
test('Date validity checks real dates',()=>{assert.equal(validDate('2027-02-29'),false);assert.equal(validDate('2027-02-28'),true);assert.equal(validDate('2027-13-01'),false);});
test('Check-ins use 14-day intervals and challenge bounds',()=>{assert.equal(periodFor(DEMO_CHALLENGE,'2026-12-31'),0);assert.equal(periodFor(DEMO_CHALLENGE,'2027-01-01'),1);assert.equal(periodFor(DEMO_CHALLENGE,'2027-01-14'),1);assert.equal(periodFor(DEMO_CHALLENGE,'2027-01-15'),2);assert.equal(periodFor(DEMO_CHALLENGE,'2028-01-01'),0);});
test('Leaderboard sorts by amount earned',()=>{const r=rankMembers(DEMO_MEMBERS,DEMO_ENTRIES);assert.equal(r[0].user_id,'j');assert.equal(r[1].user_id,'me');assert.equal(r[1].total,185000);});
test('A tied score receives an equal competition rank',()=>{const r=rankMembers([{user_id:'a',display_name:'A'},{user_id:'b',display_name:'B'}],[]);assert.equal(r[0].rank,1);assert.equal(r[1].rank,1);});
