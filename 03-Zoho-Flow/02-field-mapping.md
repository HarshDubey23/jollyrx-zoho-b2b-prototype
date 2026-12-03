# Field mapping — Flow webhook (`Form Data`) → Creator `RFQ_Inquiry`

Form-encoded keys are exactly what `rfq-popup.js` POSTs to the Flow Webhook (`Payload format: Form Data`). Map them 1:1 in the Flow "Create Record" action.

| Webhook JSON key | Creator field (link name) | Type | Required | Notes |
|---|---|---|---|---|
| `node_id` | `node_id` | Single Line | **Yes** | THE mapping key to Plant_Vault. Never empty on product pages (popup resolves the Node ID from the product title) |
| `product_label` | — (skip) | — | No | Storefront display label; ignore or log |
| `buyer_name` | `buyer_name` | Single Line | **Yes** | Validated client-side |
| `buyer_email` | `buyer_email` | Email | **Yes** | Validated client-side |
| `buyer_company` | `buyer_company` | Single Line | No | |
| `buyer_country` | `buyer_country` | Dropdown | No | Dropdown options must include the popup's list: India, UAE, Saudi Arabia, Kenya, Nigeria, Philippines, Vietnam, Other |
| `target_quantity` | `target_quantity` | Decimal | **Yes** | Number > 0 (client-validated) |
| `target_uom` | `target_uom` | Dropdown | Yes | Tablets, Capsules, Bottles, Vials, Units |
| `buyer_message` | `buyer_message` | Multi-line | No | |
| `source` | `source` | Single Line | Yes | Always `"Commerce Storefront"` from the popup |
| `page_url` | — (skip) | — | No | Useful for the internal notification email, not a form field |
| `submitted_at` | — (skip) | — | No | Creator stamps `created_time` itself |
| `form_version` | — (skip) | — | No | Payload schema version |

**Reminder:** after mapping, the buyer acknowledgement (Step 5) and internal notification (Step 6) actions reference the same variables — no extra parsing needed.
