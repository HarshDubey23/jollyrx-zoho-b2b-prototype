# Submission Checklist — JollyRx assignment (deadline 05 Dec 2026, IST)

## Build

- [ ] One Zoho account; Creator free plan + Commerce trial + Flow, same org/DC
- [ ] Creator app `JollyRx Plant Vault`: `Plant_Vault` form (18 fields per spec) + `All_Plants` report
- [ ] Node ID generator pasted in On Validate; tested with regions North/South/West
- [ ] 3 fictional plants entered (dataset CSV); Node IDs `NODE-NORTH-01`, `NODE-SOUTH-02`, `NODE-WEST-03`
- [ ] `RFQ_Inquiry` form + `All_RFQs` report; quote-dispatch script in On Edit
- [ ] Commerce store live; category `CDMO Formulations`; 3 products named by Node ID with masked descriptions + node images
- [ ] Native settings ON: Quote Requests, Hide Price, Hide Add to Cart (Preferences → Quote Request tab)
- [ ] CSS + RFQ popup injected (theme custom section or code snippets); webhook URL set in CONFIG
- [ ] Flow: webhook trigger → Creator create-record (node_id mapped) → buyer email → internal email; flow enabled
- [ ] End-to-end test: RFQ-TEST-01 from `00-Overview/05-rfq-test-cases.csv` lands in Creator with correct node_id
- [ ] Status → `Quoted` dispatch email received

## Privacy proof (capture screenshots for the writeup)

- [ ] Storefront page source grep: real plant name / address / license → 0 hits
- [ ] No price and no add-to-cart visible on listing + product pages
- [ ] Creator app not publicly accessible

## Submission deliverables (from the assignment email)

- [ ] (a) Live storefront preview URL — from Commerce admin → View Store
- [ ] (b) 3-minute screen recording — script in `02-video-script-3min.md`; upload Loom/Drive; link ready
- [ ] (c) AI usage writeup — `01-AI-USAGE-WRITEUP.md` personalized with your name + tools
- [ ] This ZIP (or the code folder) attached as evidence of the custom code
- [ ] Email to the JollyRx team with (a) + (b) + (c) before **05 December 2026**

## Final polish (5 minutes, big credibility win)

- [ ] Open your storefront on a phone — popup must be usable on mobile
- [ ] Delete any test RFQ records you don't want reviewers to see (keep 1–2 good ones)
- [ ] Store name, favicon and logo consistent ("JollyRx — Contract Manufacturing Network")
