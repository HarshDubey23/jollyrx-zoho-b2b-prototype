# How I Used AI to Build This (deliverable 3c)

**Personalize before submitting:** fill in `[Your Name]`, keep only the tools you actually used, and re-run the prompts below yourself where it matters — you should be able to demo any line you ship. Suggested length after editing: ~1 page.

---

My name is [Your Name]. I built the entire JollyRx prototype — Zoho Creator app, Zoho Commerce customization, and the Zoho Flow integration — in about a day, and I used AI pair-programming at every step. I treated the AI as a code generator and a documentation reader, not as an autopilot: every generated artifact was tested against the live Zoho UI before it shipped.

## Where AI actually moved the needle

**1. Translating the assignment into an architecture.** I pasted the assignment email plus the JollyRx architecture image description into the AI and asked it to map the requirements onto concrete Zoho primitives (which form, which field types, which integration path). That produced the three-ring design — Creator vault, one-way masked sync, Commerce storefront with RFQ write-back — before I clicked anything.

**2. Writing Deluge at full speed.** I have limited native Deluge experience. I asked the AI for: the masked Node ID generator (deterministic sequence with an edit-preservation guard and collision check), a Commerce API sync function, and an On-Edit quote-dispatch email (`old.status != "Quoted"` guard against duplicate sends). It also warned me that Deluge form-action scripts cannot declare nested functions, so the zero-padding logic had to be inlined — a mistake I would otherwise have hit at runtime.

**3. Storefront CSS/JS under uncertainty.** Zoho Commerce theme class names differ per theme. The AI wrote broad, defensive CSS selectors (`[class*="add-to-cart" i]`, `[data-zs-pricings]`, `[data-zs-add-to-cart]`, price-family selectors) plus inline card/product buttons and a floating fallback button so the RFQ trigger cannot break layout on any theme, and a vanilla-JS modal with client-side validation. I then verified the real DOM in DevTools and only needed to add one or two selectors.

**4. Choosing the RFQ write-back path.** I asked the AI to compare browser→Creator REST API vs browser→Zoho Flow webhook. It flagged the two real-world constraints — OAuth tokens must not ship in storefront JS, and CORS — and recommended sending a single CORS-safelisted `application/x-www-form-urlencoded` (`Form Data`) POST in `no-cors` mode directly to Zoho Flow so browsers skip `OPTIONS` preflight blocks without triggering duplicate retries.

**5. Documentation speed.** The build guides, field-mapping table and test dataset in my submission were drafted by AI from my working notes, then corrected against the official docs I opened myself.

## Prompts I actually used (abridged)

1. "Here is a B2B pharma CDMO assignment text and an architecture image description. Map each requirement to concrete Zoho Creator / Zoho Commerce / Zoho Flow components. Output: forms with field lists, Deluge entry points, Commerce settings, and an integration path for RFQ write-back. Flag anything that cannot be done client-side."
2. "Write a Deluge On Validate script for a Zoho Creator form that generates NODE-<REGION>-NN ids (zero-padded, collision-guarded, preserving existing IDs on edit). Constraints: no nested function declarations inside form actions, field is read-only."
3. "Write dependency-free JavaScript for a storefront RFQ popup: detect the product Node ID from the DOM (with a fallback node selector on catalog pages), validate buyer name/email/quantity, POST Form Data to a Zoho Flow webhook with a single no-cors request, and fall back to a local demo log when the webhook is a placeholder. All classes namespaced so it cannot clash with the theme."

## Where AI was wrong and I caught it

- It initially guessed exact Zoho Commerce setting names and missed the `X-com-zoho-store-organizationid` header and `product_id` response key on the Commerce Create Product API; I checked the official docs and fixed both.
- It initially tried chaining `List().add(...).add(...)` in Deluge (invalid because `.add()` returns void) and missed `mode: "no-cors"` + `text/plain` vs Zoho Flow `Form Data` payload parsing; switching to `application/x-www-form-urlencoded` fixed both CORS and duplicate-submission risk.
- Theme selectors needed verification against Zoho Commerce's `data-zs-*` attributes and active theme DOM in DevTools.

Net effect: what would have been a multi-day build (learning Deluge syntax, Commerce theming quirks, Flow wiring) compressed into roughly a working day — which is exactly the "AI at 5x speed" working style in the job description.
