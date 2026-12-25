import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {checkReset,cleanCode,resetError} from '../shared/reset.ts';
test('Codes can be pasted with spaces',()=>{assert.equal(cleanCode(' 123 456\n'),'123456');assert.equal(checkReset('123 456','longenough'),'');});
test('A bad code or short password is caught before the code is used up',()=>{assert.match(checkReset('12ab56','longenough'),/code/);assert.match(checkReset('','longenough'),/code/);assert.match(checkReset('123456','abc'),/6 characters/);assert.equal(checkReset(null,'longenough'),'');});
test('Errors are in plain English',()=>{assert.match(resetError({code:'otp_expired',message:'Token has expired'}),/wrong or has expired/);assert.equal(resetError({message:'Odd'}),'Odd');});
test('The email shows the code',()=>assert.match(fs.readFileSync(new URL('../supabase/reset-email.html',import.meta.url),'utf8'),/\{\{ \.Token \}\}/));
