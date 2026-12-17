
// Rippling-era ACC v7 -> AJO/AEP/CJA migration proof (synthetic only).
// Year-appropriate to Jan 2021-Jul 2022: Campaign Classic v7 batch workflows,
// typology rules, targeting queries and delivery templates on one side;
// early AJO event/audience-qualification journeys, AEP profiles/audiences,
// Web SDK event streaming and CJA measurement on the other.
// No later-era features are claimed here. No client data, no platform calls.
const norm=(v)=>v==null?"":String(v).trim().toLowerCase();
export function assessAccMigration({workflows=[],recipients=[],profiles=[]}={}){
  const findings=[]; const add=(severity,code,subject,detail,fix)=>findings.push({severity,code,subject,detail,fix});
  if(!workflows.length) add("hold","empty-inventory","inventory","No ACC workflow inventory supplied; migration cannot be scoped","Inventory every workflow, typology rule, template and delivery log first");
  for(const wf of workflows){
    const name=wf.name||"unnamed-workflow";
    if(!wf.mappedTo) add("hold","unmapped-workflow",name,"ACC workflow has no AJO/AEP home; rebuilding by name alone loses its rules","Map to an event journey, audience-qualification journey, AEP audience, or explicit retire decision");
    if(wf.hasTypology && !wf.consentHome) add("hold","typology-without-consent-home",name,"Typology/suppression logic has no AEP consent or suppression home; the new journey would send wider than ACC did","Move typology exclusions into AEP consent/suppression before any AJO volume");
    if(wf.segmentTiming==="batch" && wf.claimedTiming==="streaming") add("hold","segment-timing-mismatch",name,"ACC batch targeting is being claimed as streaming qualification; entry timing and counts will not reconcile","Keep batch evaluation honest, or rebuild the segment on streamed Web SDK events and re-prove counts");
    if(wf.type==="event" && !wf.eventSchema) add("hold","event-without-schema",name,"Early AJO event journey has no agreed event schema/identity key; duplicate or unattached events enter silently","Agree the XDM event fields and identity key before publishing the journey");
    if(wf.type==="event" && wf.eventSchema && !wf.dedupeKey) add("conditional","event-without-dedupe",name,"Event journey has no deduplication key; a re-sent event re-enters the person","Add an idempotency/dedupe key and test duplicate entry");
    if((wf.personalizationFields||[]).some(f=>!(wf.mappedFields||[]).includes(f))) add("conditional","unmapped-personalization",name,"Delivery-template personalization fields have no XDM/profile home; messages render blank or fall back silently","Map every template field to a profile attribute with an explicit fallback");
    if(wf.inFlight>0 && !wf.inFlightDisposition) add("hold","inflight-no-disposition",name,`${wf.inFlight} recipients are mid-batch with no finish/re-enter decision; cutover would double-send or drop them`,"Decide per workflow: finish in ACC, re-enter in AJO, or suppress — never both, never neither");
    if(!wf.feedbackMapped) add("conditional","feedback-not-mapped",name,"ACC delivery/bounce logs have no CJA feedback home; entry can be counted but delivery and drop-off cannot be proved","Link journey-step and message-feedback events into CJA segments/waterfall before cutover");
  }
  const byEmail=new Map();
  for(const r of recipients){
    if(!r.accId && !r.crmId) add("hold","recipient-without-identity",norm(r.email)||"unknown","ACC recipient has no stable identity key to attach to an AEP profile","Carry a CRM/recipient key into the identity map; email alone collapses and splits");
    const e=norm(r.email); if(e) byEmail.set(e,[...(byEmail.get(e)||[]),r]);
  }
  for(const [email,rows] of byEmail){
    const ids=new Set(rows.map(r=>norm(r.accId||r.crmId)).filter(Boolean));
    if(ids.size>1) add("conditional","identity-collapse-risk",email,`One email carries ${ids.size} ACC recipient IDs; merging on email alone collapses distinct people`,"Resolve identity on the CRM key first; treat shared email as a warning, not a merge rule");
  }
  const profileByEmail=new Map(profiles.map(p=>[norm(p.email),p]));
  for(const r of recipients){
    const p=profileByEmail.get(norm(r.email));
    if(r.optOut===true && p && norm(p.consent)!=="out") add("hold","optout-not-carried",norm(r.email),"ACC opt-out is not reflected in AEP consent; the migrated journey would mail an opted-out person","Carry opt-outs into AEP consent/suppression and reconcile by reason before volume");
    if(r.optOut===true && !p) add("conditional","optout-without-profile",norm(r.email),"Opted-out ACC recipient has no AEP profile; suppression must still survive migration","Load suppression even where no marketable profile is created");
  }
  const holds=findings.filter(f=>f.severity==="hold").length;
  const conditionals=findings.filter(f=>f.severity==="conditional").length;
  const verdict=holds?"HOLD":conditionals?"CONDITIONAL":"MIGRATE";
  const score=Math.max(0,100-holds*20-conditionals*7);
  return {verdict,score,summary:{workflows:workflows.length,recipients:recipients.length,profiles:profiles.length,holds,conditionals,findings:findings.length},findings};
}
export const cleanFixture=()=>({workflows:[{name:"finance-batch-onboarding",type:"audience",mappedTo:"ajo-audience-qualification",hasTypology:true,consentHome:"aep-consent",segmentTiming:"batch",claimedTiming:"batch",personalizationFields:["firstName","planName"],mappedFields:["firstName","planName"],inFlight:0,feedbackMapped:true}],recipients:[{accId:"ACC-1",crmId:"CRM-1",email:"maya@example.com",optOut:false}],profiles:[{crmId:"CRM-1",email:"maya@example.com",consent:"in"}]});
