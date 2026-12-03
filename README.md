# JollyRx — B2B Pharma CDMO Prototype

**Zoho Creator (Internal Plant Vault) + Zoho Commerce (Masked Storefront + RFQ) + Zoho Flow (RFQ Intake)**

Prepared for: Jolly Healthcare — Full Stack Development Internship assignment (via Internshala)
Task issued: 03 December 2026 | **Submission deadline: 05 December 2026 (IST)** — 48-hour window
Live Static Storefront Preview: https://harshdubey23.github.io/jollyrx-zoho-b2b-prototype/

---

## 1. What is graded (straight from the assignment email)

| # | Requirement | Where it is handled in this package |
|---|---|---|
| 1 | Creator form storing 3 fictional pharma plants with confidential fields (Real Plant Name, Factory Address, License No.) mapped to a public Masked Node ID (`NODE-BD-01` style) + public specs (Molecule, Dosage Form, Certification, MOQ) | `01-Zoho-Creator/` — build steps, form specs, Deluge scripts, dataset |
| 2a | Sync/publish the 3 masked formulations to Zoho Commerce showing ONLY Node ID, Dosage Form, Certification, MOQ — zero real plant names | `01-Zoho-Creator/` (sync function + API docs) + `02-Zoho-Commerce/` (product content CSV) |
| 2b | Customize storefront theme/JS/CSS to hide retail pricing & "Add to Cart", replace with working "Request Quote (RFQ)" popup capturing Buyer Name, Email, Target Quantity, logged back into Creator mapped to Node ID | `02-Zoho-Commerce/theme-code/` (CSS + JS + Liquid section) + `03-Zoho-Flow/` (webhook → Creator) |
| 3a | Live Zoho Commerce storefront preview URL | `05-Submission/03-submission-checklist.md` — you capture it after the build |
| 3b | 3-minute screen recording (Creator app, Commerce customization, code) | `05-Submission/02-video-script-3min.md` — shot-by-shot script |
| 3c | How you used AI to figure it out | `05-Submission/01-AI-USAGE-WRITEUP.md` — ready draft, personalize it |

## 2. What CANNOT be done from a ZIP (your only 3 manual tasks)

1. **Create the Zoho account + trials.** One Zoho account, same email: start Zoho Creator (free plan works) and Zoho Commerce (free trial) under one organization. Takes ~10 minutes.
2. **Click through the build** using the step-by-step guides. Realistic total: 3.5–4.5 hours, well inside the deadline.
3. **Record the screen video** (Loom / OBS). The script with exact narration and timestamps is provided.

Everything else — all code (Deluge, CSS, JS, Liquid), exact click paths, fictional datasets, API contracts, and submission documents — is in this package.

## 3. Folder map

```
JollyRx-Zoho-Prototype/
├── README.md                          ← you are here (start + 48h plan)
├── 00-Overview/
│   ├── 01-architecture-notes.md       ← architecture, security model, design decisions
│   ├── 02-architecture-diagram.png    ← diagram matching the task image (use in video/writeup)
│   ├── 03-fictional-dataset-plants.csv  ← the 3 plants (confidential + public columns)
│   ├── 04-commerce-product-content.csv  ← exact text to paste into each Commerce product
│   └── 05-rfq-test-cases.csv          ← test buyers for the end-to-end demo
├── 01-Zoho-Creator/
│   ├── 01-BUILD-STEPS.md              ← click-by-click app build (~90 min)
│   ├── 02-form-spec-plant-vault.md    ← every field, type, and link name
│   ├── 03-form-spec-rfq-inquiry.md    ← RFQ intake form spec
│   ├── 04-rest-api-examples.md        ← Creator API v2.1 (Path B ingestion)
│   └── deluge/
│       ├── plant_vault_on_validate_node_id.deluge   ← auto Node ID generator
│       ├── plant_vault_on_load_guard.deluge         ← confidentiality guard
│       ├── standalone_sync_to_commerce.deluge       ← publish masked product via Commerce API
│       └── rfq_inquiry_on_edit_quote_dispatch.deluge ← quote dispatch on status change
├── 02-Zoho-Commerce/
│   ├── 01-BUILD-STEPS.md              ← store setup + native hide-price + code injection (~90 min)
│   ├── theme-code/
│   │   ├── hide-price-and-cart.css    ← belt-and-braces CSS (on top of native switches)
│   │   ├── rfq-popup.css              ← RFQ modal styling
│   │   ├── rfq-popup.js               ← THE graded popup: captures RFQ → Flow → Creator
│   │   └── rfq-popup-liquid-section.liquid ← same popup as a Theme Editor custom section
│   └── assets/                        ← 3 generic node images (no plant identity)
├── 03-Zoho-Flow/
│   ├── 01-BUILD-STEPS.md              ← webhook trigger → Creator record → emails (~40 min)
│   └── 02-field-mapping.md            ← webhook JSON → Creator field mapping table
├── 04-Demo-Storefront/                ← WORKING static preview (open index.html now)
│   ├── index.html
│   ├── css/styles.css
│   ├── js/app.js
│   └── data/products.json
└── 05-Submission/
    ├── 01-AI-USAGE-WRITEUP.md         ← required deliverable (c)
    ├── 02-video-script-3min.md        ← required deliverable (b)
    └── 03-submission-checklist.md     ← run before submitting
```

## 4. Two ways to demo

**Live Zoho build (primary):** follow `01-Zoho-Creator` → `02-Zoho-Commerce` → `03-Zoho-Flow` in order.

**Static demo storefront (`04-Demo-Storefront`, works immediately):** open `index.html` in any browser. It is a faithful preview of the storefront you will build inside Zoho Commerce — masked catalog, price/cart removed, working RFQ popup with local demo logging. Use it as (a) a visual reference while customizing Zoho, (b) a submission backup if your trial hits a wall, (c) a portfolio piece (host on GitHub Pages in 5 minutes).

## 5. 48-hour execution plan

| When | Task | Guide | Time |
|---|---|---|---|
| Day 1 morning | One Zoho account; build Creator app "JollyRx Plant Vault"; add 3 plants; auto Node IDs work | `01-Zoho-Creator/01-BUILD-STEPS.md` | ~90 min |
| Day 1 afternoon | Commerce trial; store + category + 3 masked products; native Hide Price / Hide Add to Cart | `02-Zoho-Commerce/01-BUILD-STEPS.md` steps 1–4 | ~90 min |
| Day 1 evening | Flow webhook → Creator RFQ record (`03-Zoho-Flow`); paste CSS + RFQ popup JS into theme | `02` step 5–6 + `03` | ~2 h |
| Day 2 morning | End-to-end test: click RFQ on live store → record lands in Creator mapped to Node ID. Fix any theme selector drift with DevTools (guide has the recipe) | `02` step 8 | ~1 h |
| Day 2 afternoon | Record 3-min video, personalize AI writeup, fill checklist, submit | `05-Submission/` | ~1 h |

## 6. Placeholders you must replace

| Placeholder | Files | Replace with |
|---|---|---|
| `PASTE_ZOHO_FLOW_WEBHOOK_URL` | `02-Zoho-Commerce/theme-code/rfq-popup.js`, `02-Zoho-Commerce/theme-code/rfq-popup-liquid-section.liquid`, `04-Demo-Storefront/js/app.js` | Your Zoho Flow webhook trigger URL (from guide `03-Zoho-Flow`) |
| `REPLACE_WITH_CATEGORY_ID` | `01-Zoho-Creator/deluge/standalone_sync_to_commerce.deluge` | Commerce category "CDMO Formulations" ID |
| `REPLACE_WITH_COMMERCE_ORG_ID` | `01-Zoho-Creator/deluge/standalone_sync_to_commerce.deluge` | Commerce Organization ID (`X-com-zoho-store-organizationid` header) |
| `{ACCOUNT_OWNER_NAME}` | `01-Zoho-Creator/04-rest-api-examples.md` | Your Creator account owner name |
| `[Your Name]` | `05-Submission/01-AI-USAGE-WRITEUP.md`, video script | Your name |

## 7. Reference links (verified 03 Dec 2026)

- Zoho Commerce native **Hide Price / Hide Add to Cart / Quote Requests**: https://www.zoho.com/en-us/commerce/help/old-editor-online-store-settings and https://www.zoho.com/en-us/commerce/help/quotes
- Commerce Theme Editor **Custom Code** sections (Liquid + HTML/CSS/JS): https://www.zoho.com/commerce/help/theme-editor/custom-code/
- Commerce Custom CSS editor: https://help.zoho.com/portal/en/kb/commerce/user-guide/settings/customize/articles/custom-css-editor
- Commerce API — **Create a Product** (`ZohoCommerce.items.CREATE`): https://www.zoho.com/commerce/api/create-a-product-with-variant.html
- Creator API v2.1 — **Add Records** (`ZohoCreator.form.CREATE`): https://www.zoho.com/creator/help/api/v2.1/add-records.html

## 8. Architecture in one line

Zoho Creator vault (real plant name / address / license + public specs) → Deluge masking → Node IDs (`NODE-<REGION>-NN`) → Zoho Commerce publishes only masked specs, price & cart hidden → RFQ popup (buyer name / email / target qty) → Zoho Flow webhook → new record in Creator `RFQ_Inquiry` mapped to the Node ID → verified, NDA-gated quote dispatch.
