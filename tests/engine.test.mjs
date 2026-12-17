
import test from 'node:test'; import assert from 'node:assert/strict';
import {assessAccMigration,cleanFixture} from '../src/engine.mjs';
const codes=r=>r.findings.map(f=>f.code);
test('clean early migration migrates',()=>{const r=assessAccMigration(cleanFixture());assert.equal(r.verdict,'MIGRATE');assert.equal(r.score,100);});
test('empty inventory holds',()=>{assert.ok(codes(assessAccMigration({})).includes('empty-inventory'));});
test('unmapped workflow holds',()=>{const f=cleanFixture();delete f.workflows[0].mappedTo;const r=assessAccMigration(f);assert.equal(r.verdict,'HOLD');assert.ok(codes(r).includes('unmapped-workflow'));});
test('typology without consent home holds',()=>{const f=cleanFixture();delete f.workflows[0].consentHome;assert.ok(codes(assessAccMigration(f)).includes('typology-without-consent-home'));});
test('batch claimed as streaming holds',()=>{const f=cleanFixture();f.workflows[0].claimedTiming='streaming';assert.ok(codes(assessAccMigration(f)).includes('segment-timing-mismatch'));});
test('event journey without schema holds, without dedupe is conditional',()=>{const f=cleanFixture();f.workflows[0].type='event';assert.ok(codes(assessAccMigration(f)).includes('event-without-schema'));f.workflows[0].eventSchema='xdm.event';const r=assessAccMigration(f);assert.ok(codes(r).includes('event-without-dedupe'));assert.equal(r.verdict,'CONDITIONAL');});
test('unmapped personalization is conditional',()=>{const f=cleanFixture();f.workflows[0].mappedFields=['firstName'];assert.ok(codes(assessAccMigration(f)).includes('unmapped-personalization'));});
test('in-flight batch without disposition holds',()=>{const f=cleanFixture();f.workflows[0].inFlight=250;assert.ok(codes(assessAccMigration(f)).includes('inflight-no-disposition'));});
test('feedback not mapped is a CJA proof gap',()=>{const f=cleanFixture();f.workflows[0].feedbackMapped=false;const r=assessAccMigration(f);assert.ok(codes(r).includes('feedback-not-mapped'));assert.equal(r.verdict,'CONDITIONAL');});
test('recipient without identity holds',()=>{const f=cleanFixture();f.recipients=[{email:'x@example.com'}];assert.ok(codes(assessAccMigration(f)).includes('recipient-without-identity'));});
test('shared email collapse risk is named',()=>{const f=cleanFixture();f.recipients.push({accId:'ACC-2',crmId:'CRM-2',email:'maya@example.com'});assert.ok(codes(assessAccMigration(f)).includes('identity-collapse-risk'));});
test('ACC opt-out not carried into AEP holds',()=>{const f=cleanFixture();f.recipients[0].optOut=true;const r=assessAccMigration(f);assert.equal(r.verdict,'HOLD');assert.ok(codes(r).includes('optout-not-carried'));});
