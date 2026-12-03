# Creator REST API examples (v2.1) — Path B: external RFQ ingestion

Primary RFQ write-back in this prototype is the **Zoho Flow webhook** (guide `03-Zoho-Flow/`). These REST examples are the "show API depth" layer for the video and interviews.

Verified reference: https://www.zoho.com/creator/help/api/v2.1/add-records.html — required scope **`ZohoCreator.form.CREATE`**.

## 1. Endpoint shape

US DC:
```
POST https://www.zoho.com/creator/v2.1/data/{ACCOUNT_OWNER_NAME}/jollyrx-plant-vault/form/RFQ_Inquiry
```
India DC (if you signed up at zoho.in):
```
POST https://www.zoho.in/creator/v2.1/data/{ACCOUNT_OWNER_NAME}/jollyrx-plant-vault/form/RFQ_Inquiry
```
EU DC: `https://www.zoho.eu/...`. `{ACCOUNT_OWNER_NAME}` is the owner name in your Creator URL.

## 2. Generate an access token (self client, one-time)

1. api-console.zoho.com → **Self Client** → generate a grant code with scope:
   `ZohoCreator.form.CREATE` (duration 10 min)
2. Exchange it:

```bash
curl -s -X POST "https://accounts.zoho.com/oauth/v2/token" \
  -d "grant_type=authorization_code" \
  -d "client_id=1000.XXXX" \
  -d "client_secret=XXXX" \
  -d "code=<GRANT_CODE>" \
  -d "redirect_uri=https://api-console.zoho.com"
```
(Use `accounts.zoho.in` / `.eu` to match your DC. Access tokens live ~1 hour.)

## 3. Add an RFQ record

```bash
curl -s -X POST \
  "https://www.zoho.com/creator/v2.1/data/{ACCOUNT_OWNER_NAME}/jollyrx-plant-vault/form/RFQ_Inquiry" \
  -H "Authorization: Zoho-oauthtoken <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
        "data": {
          "node_id": "NODE-NORTH-01",
          "buyer_name": "Aarav Mehta",
          "buyer_email": "aarav.mehta@apexmedica.example.com",
          "buyer_company": "Apex Medica Trading LLC",
          "buyer_country": "UAE",
          "target_quantity": 250000,
          "target_uom": "Tablets",
          "source": "API Test"
        }
      }'
```
Body wraps values in `"data"` (v2.1 convention). Success returns the new record `ID`.

## 4. Read records (for a verification step in the video)

```
GET https://www.zoho.com/creator/v2.1/data/{ACCOUNT_OWNER_NAME}/jollyrx-plant-vault/report/All_RFQs
Authorization: Zoho-oauthtoken <ACCESS_TOKEN>
```

## 5. Same-DC checklist for the demo

Creator, Commerce, Flow and accounts.* must all be on your DC (`.com` or `.in`). If a call 401s while the token looks fresh, you are almost certainly mixing DCs.
