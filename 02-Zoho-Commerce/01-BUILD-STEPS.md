# Zoho Commerce — "JollyRx" Masked B2B Storefront Build Steps (~90 min)

Goal: publish ONLY masked Node IDs with zero retail pricing and zero add-to-cart, and run a custom RFQ popup that logs inquiries into Zoho Creator mapped to the Node ID.

**Data center note:** if you registered at `zoho.in`, your Commerce admin is on `commerce.zoho.in`. Same steps.

---

## Step 1 — Start the trial (5 min)

1. `https://commerce.zoho.com` (or `.in`) → **Start free trial** with the SAME email/org as Creator.
2. Store name: `JollyRx — Contract Manufacturing Network` (B2B tone; avoid "shop"/"store" retail branding).
3. Currency: INR (+ USD optional). Skip retail marketing modules (coupons, abandoned carts) — you will hide the whole retail journey anyway.

## Step 2 — Category + 3 masked products (25 min)

1. **Categories** → create `CDMO Formulations`. Copy its numeric `category_id` (in the URL) — needed by the Creator sync function.
2. **Items → New Item** for each row of `../00-Overview/04-commerce-product-content.csv`:
   - **Name = the Node ID exactly** (`NODE-NORTH-01`, `NODE-SOUTH-02`, `NODE-WEST-03`). This is the anti-masking test: the product name contains no plant identity.
   - Paste the `description` column text; add tags; upload the matching image from `assets/`.
   - Price: enter the placeholder `1` (a price is required by the platform; it will be hidden in Step 3 and CSS).
   - Status: active / visible in storefront.
3. **Prefer automation?** Use the Creator sync function (`../01-Zoho-Creator/deluge/standalone_sync_to_commerce.deluge`) — it POSTs to the Commerce API (`POST https://commerce.zoho.com/store/api/v1/products`, scope `ZohoCommerce.items.CREATE`, verified docs: https://www.zoho.com/commerce/api/create-a-product-with-variant.html). For 3 products, manual entry is simply faster; do the API sync for one product to show it works in the video.

## Step 3 — Native privacy switches (10 min, zero code) — verified path

Zoho Commerce has built-in B2B quote-mode settings. Turn them on first:

1. Admin top-right **Settings** → **Module Settings** → **Preferences** (under *Online Store*).
2. Enable **Quote Requests** (prerequisite), then open the **Quote Request** tab:
   - **Let Customers Request Quotes On** → `All Items`
   - **Hide Price** → enabled
   - **Hide Add to Cart** → enabled
3. Also set **Items** tab → **Hide Add to Cart** (belt and braces).

Result: prices and cart buttons disappear site-wide, and Zoho's native quote-request widget becomes available. Reference: https://www.zoho.com/en-us/commerce/help/old-editor-online-store-settings and https://www.zoho.com/en-us/commerce/help/quotes. Native requests land in the **Quotes module → Pending Quote Requests** — nice to mention, but the graded deliverable is your CUSTOM popup (Step 5) which captures the exact required fields and pushes to Creator.

## Step 4 — Verify the native layer (5 min)

Open the storefront (admin → **View Store**). On the product page and collection pages:
- [ ] No price anywhere
- [ ] No Add to Cart / Buy Now anywhere
- [ ] Cart icon gone or empty-journey (finish hiding it with CSS below)

## Step 5 — Inject the customization code (30 min)

Three files in `theme-code/`, two injection paths (use whichever your editor version shows; both are official):

**Path A — Theme Editor custom section (recommended, verified docs):** https://www.zoho.com/commerce/help/theme-editor/custom-code/
1. Storefront → **Themes** → edit the active theme → toolbar **Insert Section** → **Add Custom Section**.
2. Paste the full content of `theme-code/rfq-popup-liquid-section.liquid` into the Section Code area → **Refresh Preview** → **Save Code**.
3. The section schema makes it available on `index`/`product` pages and in the footer group. Insert it on the homepage and every product page.
4. Put `theme-code/hide-price-and-cart.css` into the theme's custom CSS area (Theme Settings → Custom CSS, or the Custom CSS editor: https://help.zoho.com/portal/en/kb/commerce/user-guide/settings/customize/articles/custom-css-editor).

**Path B — Site-wide code snippets (older editor / quick):**
1. Storefront **Settings → Code Snippets** (header/footer custom code — official feature: https://www.zoho.com/commerce/help/storefront-settings).
2. Footer code: `<style>` + contents of `rfq-popup.css`, then `<script>` + contents of `rfq-popup.js` wrapped in `<script>...</script>`. Same for `hide-price-and-cart.css`.

After injecting, hard-refresh the storefront (Ctrl+Shift+R). The floating **Request Quote (RFQ)** button must appear on product pages (and home).

## Step 6 — Wire the popup to Zoho Flow (10 min)

1. Build the Flow webhook first (guide `../03-Zoho-Flow/01-BUILD-STEPS.md`), copy the webhook URL.
2. Edit the injected JS — set `CONFIG.webhookUrl = "PASTE_ZOHO_FLOW_WEBHOOK_URL";` (top of `rfq-popup.js`, or the Liquid section's config block).
3. Save, reload storefront, submit a test RFQ → confirm the record appears in Creator `RFQ_Inquiry` with the right `node_id`.

## Step 7 — Selector drift recipe (when themes differ)

Theme class names vary between Commerce themes/templates. The CSS and JS use broad selectors + data-attribute hooks, but verify visually:
1. On a product page, right-click the price → **Inspect** → note the class (e.g. `.product-price`).
2. If anything still shows, add one line to the CSS file: `.<that-class> { display: none !important; }`.
3. If the injected RFQ button lands in a bad spot, the floating fallback (`position: fixed`) is already in the JS — it cannot break layout.

## Step 8 — End-to-end acceptance checks (15 min)

- [ ] Storefront shows ONLY: Node ID, dosage form, strength, certifications, MOQ (+ generic capacity text). No molecule→plant linkage anywhere.
- [ ] Zero prices, zero add-to-cart, cart icon hidden.
- [ ] RFQ popup: validation works (empty fields blocked, bad email blocked, qty > 0).
- [ ] Submitting RFQ creates a record in Creator `RFQ_Inquiry` with correct `node_id`, `source = "Commerce Storefront"`.
- [ ] Privacy grep test (record this in the video): view page source / DevTools and search for a real plant name (`Sunrise`), address substring (`Baddi`), license substring (`ML-0847`) → zero hits.
- [ ] Set one RFQ status to `Quoted` in Creator → dispatch email arrives at the buyer address.

## Step 9 — Capture your submission URL

Admin → **View Store** → copy the live storefront URL (e.g. `https://<yourstore>.zohocommerce.com` or `https://<store>.zohosites.com`). That is deliverable (a). Keep the tab open for the video.
