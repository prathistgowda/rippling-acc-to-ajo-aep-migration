
# Rippling ACC → AJO/AEP Migration · Jan 2021–Jul 2022

![Tests](https://img.shields.io/badge/tests-12-brightgreen) ![Synthetic](https://img.shields.io/badge/data-synthetic%20only-orange)

**Live demo (after publish):** https://prathistgowda.github.io/rippling-acc-to-ajo-aep-migration/

## What this is

A deterministic, synthetic proof engine for the migration pattern of that era:
Campaign Classic v7 batch workflows, typology rules, targeting queries and
delivery templates being rebuilt as early AJO event / audience-qualification
journeys on AEP profiles and audiences, with Web SDK event streaming feeding
reusable segments and CJA measuring entry, progression and drop-off.

It is deliberately **year-appropriate**: AJO, AEP, CJA and Web SDK existed in
2021–2022 but were new. Nothing here claims later-era features, and the
"initial days" failure modes are the point — batch timing claimed as
streaming, typology logic with no consent home, recipient IDs that do not
attach to profiles, opt-outs left behind in ACC, in-flight batches with no
disposition, and delivery feedback with no CJA home.

## What it checks

- Every ACC workflow mapped to an AJO/AEP home — or an explicit retire decision
- Typology/suppression logic given an AEP consent home before volume
- Segment timing honesty: batch evaluation is not streaming qualification
- Event journeys: agreed schema/identity key and a deduplication key
- Template personalization fields mapped to profile attributes with fallbacks
- In-flight batch disposition: finish in ACC, re-enter in AJO, or suppress
- Identity: stable recipient/CRM key, shared-email collapse risk named
- ACC opt-outs carried into AEP consent/suppression, reconciled by reason
- Delivery/bounce feedback mapped into CJA so proof is end to end

Verdict: `MIGRATE` / `CONDITIONAL` / `HOLD`, with severity findings and fixes.

## Run

```bash
npm start   # demo at http://localhost:4173
npm test    # 12 deterministic engine tests
```

## Expert decision brief

- **Decision:** Migrate workflow-by-workflow, conditional, or hold — in the initial days, the inventory is the migration.
- **Failure seam:** ACC batch logic, typology and delivery logs meet early AJO/AEP identity, consent, segment timing and CJA definitions; each side passes alone and the composition sends wider, earlier, or unmeasured.
- **Proof to demand:** Workflow/typology/template inventory with a named new home for every rule; opt-out reconciliation by reason; segment-timing honesty; in-flight disposition; CJA feedback parity before volume.
- **Hold / rollback trigger:** Any typology rule without a consent home, opt-out not carried, or in-flight batch without disposition. ACC stays as rollback until reconciliation is exact.

## Resume skill mapping

Adobe Campaign Developer work (Jan 2021–Jul 2022): Campaign Classic v7
banking/finance batch campaigns, typology rules, targeting queries, delivery
templates, proofing and KPI reporting; ACC-to-AJO/AEP/CJA migration by
rebuilding workflows, audiences and segments as reusable event /
audience-qualification journeys; Web SDK audiences and streaming segments;
AJO events linked to CJA segments, waterfall reports and dashboards.
Modelled synthetically — Rippling is named as employer context only; no
client data, no confidential details, no measured production metrics.

Synthetic, deterministic proof only — verify product behaviour against
current Adobe Experience League documentation and sandbox evidence.
