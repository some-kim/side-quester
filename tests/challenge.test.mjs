import test from 'node:test';
import assert from 'node:assert/strict';
import {DEMO_CHALLENGE,net,periodFor,validDate,rankMembers,DEMO_MEMBERS,DEMO_ENTRIES} from '../challenge.ts';
test('Calculations use net cents and include costs',()=>{assert.equal(net({gross_cents:10000,expense_cents:2000}),8000);assert.equal(net({gross_cents:0,expense_cents:2000}),-2000)});
test('Date validity checks real dates',()=>{assert.equal(validDate('2027-02-29'),false);assert.equal(validDate('2027-02-28'),true);assert.equal(validDate('2027-13-01'),false);});
test('Check-ins use 14-day intervals and challenge bounds',()=>{assert.equal(periodFor(DEMO_CHALLENGE,'2026-12-31'),0);assert.equal(periodFor(DEMO_CHALLENGE,'2027-01-01'),1);assert.equal(periodFor(DEMO_CHALLENGE,'2027-01-14'),1);assert.equal(periodFor(DEMO_CHALLENGE,'2027-01-15'),2);assert.equal(periodFor(DEMO_CHALLENGE,'2028-01-01'),0);});
test('Leaderboard sorts by net profit',()=>{const r=rankMembers(DEMO_MEMBERS,DEMO_ENTRIES);assert.equal(r[0].user_id,'j');assert.equal(r[1].user_id,'me');assert.equal(r[1].total,185000);});
test('A tied score receives an equal competition rank',()=>{const r=rankMembers([{user_id:'a',display_name:'A'},{user_id:'b',display_name:'B'}],[]);assert.equal(r[0].rank,1);assert.equal(r[1].rank,1);});
