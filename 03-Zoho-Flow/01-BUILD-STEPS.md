# Zoho Flow — RFQ Intake: webhook → Creator record → emails (~40 min)

This is the write-back path that logs every storefront RFQ into Zoho Creator mapped to the Node ID — the exact requirement "logs the inquiry back into Zoho Creator mapped to that Node ID".

## Step 1 — Create the flow (2 min)

`https://flow.zoho.com` (same org email) → **Create Flow** → name `JollyRx RFQ Intake`.

## Step 2 — Webhook trigger (5 min)

1. Add trigger → **Webhook**.
2. Set **Payload format** to **Form Data** (`application/x-www-form-urlencoded`). *(Why Form Data? Browser `fetch` in `no-cors` mode sends `application/x-www-form-urlencoded` directly without a blocked CORS `OPTIONS` preflight, and Flow parses every form field automatically into mappable variables.)*
3. Copy the webhook URL (looks like `https://flow.zoho.com/<workspace>/<flow>/webhook/...` or `.../flow/webhook/...` depending on DC).
4. Keep it private — anyone with the URL can post to your intake. (Hardening ideas to mention in the video: add a secret token in the payload and check it in Flow; or verify the domain in a condition branch.)

## Step 3 — Test the trigger so Flow learns the keys (5 min)

Click **Test** in the Webhook trigger, then send one sample `application/x-www-form-urlencoded` POST.

From Windows PowerShell:

```powershell
Invoke-RestMethod -Uri "<YOUR_WEBHOOK_URL>" -Method Post -ContentType "application/x-www-form-urlencoded" -Body @{
  node_id = "NODE-NORTH-01"
  product_label = "NODE-NORTH-01"
  buyer_name = "Aarav Mehta"
  buyer_email = "aarav.mehta@apexmedica.example.com"
  buyer_company = "Apex Medica Trading LLC"
  buyer_country = "UAE"
  target_quantity = "250000"
  target_uom = "Tablets"
  buyer_message = "Bulk export order, CIF Nhava Sheva"
  source = "Commerce Storefront"
  page_url = "https://store.example.com/node-north-01"
  submitted_at = "2026-12-04T10:00:00Z"
  form_version = "1.1.0"
}
```

Or with `curl`:

```bash
curl -X POST "<YOUR_WEBHOOK_URL>" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "node_id=NODE-NORTH-01" \
  -d "product_label=NODE-NORTH-01" \
  -d "buyer_name=Aarav+Mehta" \
  -d "buyer_email=aarav.mehta@apexmedica.example.com" \
  -d "buyer_company=Apex+Medica+Trading+LLC" \
  -d "buyer_country=UAE" \
  -d "target_quantity=250000" \
  -d "target_uom=Tablets" \
  -d "buyer_message=Bulk+export+order" \
  -d "source=Commerce+Storefront" \
  -d "page_url=https://store.example.com/node-north-01" \
  -d "submitted_at=2026-12-04T10:00:00Z" \
  -d "form_version=1.1.0"
```

Flow captures all keys and exposes them as variables to the next steps.

## Step 4 — Action 1: Create the Creator record (10 min)

Add action → **Zoho Creator → Create Record**:
- Organization / connection: authorize with your Creator account
- App: `JollyRx Plant Vault` → Form: `RFQ_Inquiry`
- Map fields (full table in `02-field-mapping.md`). The critical one: **node_id ← `node_id`** from the webhook payload. That single mapping is the "logged back into Zoho Creator mapped to that Node ID" requirement.

## Step 5 — Action 2: Buyer acknowledgement email (10 min)

Add action → **Email** (Flow's built-in or Zoho Mail) → to `buyer_email`:

Subject: `JollyRx RFQ <node_id> — received (ref auto)`

Body (plain, no plant identity):

> Dear <buyer_name>,
>
> Your Request for Quote for formulation node **<node_id>** (target quantity: <target_quantity> <target_uom>) has been logged with JollyRx.
>
> What happens next:
> 1. Buyer verification by our sourcing desk (typically 1 business day).
> 2. Verified buyers receive a quotation with commercial terms.
> 3. Manufacturing site details and license documents are shared only under an executed NDA — they are never displayed publicly.
>
> — JollyRx Contract Manufacturing Desk

## Step 6 — Action 3: Internal notification (5 min)

Add action → **Email** → to your own address: subject `[JollyRx] New RFQ <node_id>` + the key payload fields. This is the "automated lead routing" talking point.

## Step 7 — CORS reality check (read once, don't fear it)

Zoho Flow webhooks do not return `Access-Control-Allow-Origin` headers for arbitrary storefront domains, so a browser `application/json` request would be blocked on the `OPTIONS` preflight, and a normal `fetch` followed by a `no-cors` retry would fire twice and create duplicate records.

To keep everything zero-backend and clean, `rfq-popup.js` detects `flow.zoho.*` URLs and sends **one** CORS-safelisted `POST` (`mode: "no-cors"`, `Content-Type: application/x-www-form-urlencoded;charset=UTF-8`). The browser skips the `OPTIONS` preflight, delivers the form-encoded body straight to Zoho Flow once (never duplicated), and Flow's **Form Data** parser extracts every field automatically. (Verify the created record in Zoho Flow history / Creator `All_RFQs` rather than trying to inspect the opaque response body in DevTools.)

## Step 8 — End-to-end test

1. Flow builder → enable the flow.
2. On the storefront (or `04-Demo-Storefront` with the webhook pasted), submit `RFQ-TEST-01` from `../00-Overview/05-rfq-test-cases.csv`.
3. Check: Flow history shows the run → Creator `All_RFQs` has the record with `node_id = NODE-NORTH-01`, `source = Commerce Storefront` → buyer acknowledgement email arrived.
4. In Creator, set that record's status to `Quoted` → the On-Edit dispatch email fires (see `01-Zoho-Creator/deluge/rfq_inquiry_on_edit_quote_dispatch.deluge`).
