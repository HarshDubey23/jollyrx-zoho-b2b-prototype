# Form Spec — `RFQ_Inquiry` (storefront intake + pipeline)

| # | Field Label | Link Name | Type | Notes |
|---|---|---|---|---|
| 1 | Node ID | `node_id` | Single Line | The masked Node ID the buyer inquired about — **the mapping key back to Plant_Vault** |
| 2 | Buyer Name | `buyer_name` | Single Line | Required (validated client-side in the popup too) |
| 3 | Buyer Email | `buyer_email` | Email | Required |
| 4 | Buyer Company | `buyer_company` | Single Line | Optional |
| 5 | Buyer Country | `buyer_country` | Dropdown | `India`, `UAE`, `Saudi Arabia`, `Kenya`, `Nigeria`, `Philippines`, `Vietnam`, `Other` |
| 6 | Target Quantity | `target_quantity` | Decimal | Required, must be > 0 |
| 7 | Target UOM | `target_uom` | Dropdown | `Tablets`, `Capsules`, `Bottles`, `Vials`, `Units` |
| 8 | Buyer Message | `buyer_message` | Multi-line | Optional free text |
| 9 | Status | `status` | Dropdown | `New` → `Verified` → `Quoted` → `Won`/`Lost` (pipeline) |
| 10 | Source | `source` | Single Line | Always `"Commerce Storefront"` (set by Flow / popup payload) |
| 11 | Created Time | `created_time` | Date-Time | Auto |

Report: `All_RFQs` (List view). Optional second view "By Node ID" grouped on `node_id` to demo the mapping.

**Pipeline behavior (deluge/rfq_inquiry_on_edit_quote_dispatch.deluge):** when Status changes to `Quoted`, the On Edit → On Success script emails the buyer a quotation-ready message that contains commercial terms ONLY — no plant identity. Disclosure of site documents is gated on an executed NDA (process rule + email wording).
