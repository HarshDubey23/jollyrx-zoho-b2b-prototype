/* =====================================================================
   JollyRx — B2B "Request Quote (RFQ)" popup for Zoho Commerce storefront
   ---------------------------------------------------------------------
   WHAT IT DOES
   1. Appears on product pages (inline + floating CTA) and on catalog
      listing cards as a "Request Quote (RFQ)" trigger; a floating
      fallback button guarantees placement on any theme.
   2. Opens a modal capturing: Masked Node ID (auto-detected on product
      pages/cards or selectable on homepage), Buyer Name, Email,
      Company, Country, Target Quantity, UOM, Message.
   3. POSTs to a Zoho Flow webhook; Flow creates a record in Zoho Creator
      form RFQ_Inquiry mapped to the product's Node ID.
      For Zoho Flow URLs, sends a single CORS-safelisted Form Data POST
      (mode: "no-cors", application/x-www-form-urlencoded) so browsers
      never block on OPTIONS preflight and never send duplicate records.
   4. If no webhook is configured yet, it switches to DEMO MODE and logs
      the RFQ to localStorage so the UX is still demonstrable end-to-end.
   ---------------------------------------------------------------------
   SETUP: set CONFIG.webhookUrl below. Nothing else needs to change.
   Paste together with rfq-popup.css (theme custom section or footer code
   snippets). Vanilla JS - no dependencies, safe on any theme.
   ===================================================================== */

(function () {
	"use strict";

	var CONFIG = {
		// Zoho Flow webhook trigger URL. Build steps: 03-Zoho-Flow/01-BUILD-STEPS.md
		webhookUrl: "PASTE_ZOHO_FLOW_WEBHOOK_URL",
		// Value written into the Creator "source" field on every inquiry
		source: "Commerce Storefront",
		// Show the floating button on all pages (true) or only via inline slots
		floatingButton: true,
		// Log payload to console for the demo video
		debug: true
	};

	if (typeof window.__jrxPreConfig === "function") {
		window.__jrxPreConfig(CONFIG);
	}

	var RFQ_VERSION = "1.1.0";

	var KNOWN_NODES = [
		{ id: "NODE-NORTH-01", label: "NODE-NORTH-01 — Paracetamol IP 650 mg (Tablets)", uom: "Tablets" },
		{ id: "NODE-SOUTH-02", label: "NODE-SOUTH-02 — Amoxicillin + Clavulanic Acid (Capsules)", uom: "Capsules" },
		{ id: "NODE-WEST-03", label: "NODE-WEST-03 — Azithromycin 200 mg / 5 ml (Oral Suspension)", uom: "Bottles" }
	];

	var currentNodeId = "";
	var currentProductLabel = "";

	function escapeHtml(str) {
		return String(str || "")
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#39;");
	}

	/* ---------------- page context: which Node are we looking at? ---- */

	function extractNodeToken(text) {
		var m = String(text || "").match(/\bNODE-[A-Z]+-\d+\b/i);
		return m ? m[0].toUpperCase() : "";
	}

	function detectNodeId() {
		// Zoho Commerce product page: the product title IS the Node ID
		var candidates = [
			".theme-product-name", ".zs-product-name", "[data-zs-product-name]",
			".product-title", ".product__title", ".product-name",
			".product-detail__title", "h1.product-name", "h1"
		];
		for (var i = 0; i < candidates.length; i++) {
			var el = document.querySelector(candidates[i]);
			if (el) {
				var token = extractNodeToken((el.textContent || "").trim());
				if (token) {
					return token;
				}
			}
		}
		// Fallback 1: page title like "NODE-NORTH-01 | ... "
		var titleToken = extractNodeToken(document.title || "");
		if (titleToken) {
			return titleToken;
		}
		// Fallback 2: URL slug like /products/node-north-01
		var pathToken = extractNodeToken((window.location.pathname || "").replace(/\//g, " "));
		return pathToken;
	}

	function detectProductLabel() {
		var el = document.querySelector(".theme-product-name, .zs-product-name, .product-title, .product__title, h1");
		if (el) {
			return (el.textContent || "").trim();
		}
		var t = (document.title || "").split("|")[0].trim();
		return t || "Selected formulation node";
	}

	function defaultUomForNode(nodeId) {
		for (var i = 0; i < KNOWN_NODES.length; i++) {
			if (KNOWN_NODES[i].id === nodeId) {
				return KNOWN_NODES[i].uom;
			}
		}
		return "Tablets";
	}

	/* ---------------- modal markup ---------------------------------- */

	function ensureModal() {
		var existing = document.getElementById("jrx-rfq-overlay");
		if (existing) {
			return existing;
		}
		var nodeOptions = '<option value="">Select formulation node...</option>';
		for (var i = 0; i < KNOWN_NODES.length; i++) {
			nodeOptions += '<option value="' + KNOWN_NODES[i].id + '">' + escapeHtml(KNOWN_NODES[i].label) + "</option>";
		}

		var overlay = document.createElement("div");
		overlay.className = "jrx-rfq-overlay";
		overlay.id = "jrx-rfq-overlay";
		overlay.innerHTML =
			'<div class="jrx-rfq-modal" role="dialog" aria-modal="true">' +
			'  <button type="button" class="jrx-rfq-close" id="jrx-rfq-close" aria-label="Close">&times;</button>' +
			'  <div id="jrx-rfq-formwrap">' +
			'    <h3>Request Quote (RFQ)</h3>' +
			'    <div class="jrx-rfq-node" id="jrx-modal-node">SELECT NODE</div>' +
			'    <p class="jrx-rfq-sub">B2B procurement only. Tell us your target quantity and our sourcing desk responds with a verified quotation after buyer verification. No retail pricing is published on this storefront.</p>' +
			'    <div class="jrx-rfq-field" id="jrx-node-select-wrap">' +
			'      <label>Formulation Node <span class="jrx-req">*</span></label>' +
			'      <select id="jrx-node-select">' + nodeOptions + '</select>' +
			'    </div>' +
			'    <div class="jrx-rfq-field">' +
			'      <label>Buyer Name <span class="jrx-req">*</span></label>' +
			'      <input type="text" id="jrx-bname" maxlength="80" placeholder="Full name" />' +
			'    </div>' +
			'    <div class="jrx-rfq-field">' +
			'      <label>Business Email <span class="jrx-req">*</span></label>' +
			'      <input type="email" id="jrx-bemail" maxlength="120" placeholder="name@company.com" />' +
			'    </div>' +
			'    <div class="jrx-rfq-row">' +
			'      <div class="jrx-rfq-field">' +
			'        <label>Company</label>' +
			'        <input type="text" id="jrx-bcompany" maxlength="120" placeholder="Company / trading name" />' +
			'      </div>' +
			'      <div class="jrx-rfq-field">' +
			'        <label>Country</label>' +
			'        <select id="jrx-bcountry">' +
			'          <option value="">Select</option>' +
			'          <option>India</option><option>UAE</option><option>Saudi Arabia</option>' +
			'          <option>Kenya</option><option>Nigeria</option><option>Philippines</option>' +
			'          <option>Vietnam</option><option>Other</option>' +
			'        </select>' +
			'      </div>' +
			'    </div>' +
			'    <div class="jrx-rfq-row">' +
			'      <div class="jrx-rfq-field">' +
			'        <label>Target Quantity <span class="jrx-req">*</span></label>' +
			'        <input type="number" id="jrx-qty" min="1" step="1" placeholder="e.g. 250000" />' +
			'      </div>' +
			'      <div class="jrx-rfq-field">' +
			'        <label>Unit</label>' +
			'        <select id="jrx-uom">' +
			'          <option>Tablets</option><option>Capsules</option><option>Bottles</option>' +
			'          <option>Vials</option><option>Units</option>' +
			'        </select>' +
			'      </div>' +
			'    </div>' +
			'    <div class="jrx-rfq-field">' +
			'      <label>Message (optional)</label>' +
			'      <textarea id="jrx-msg" rows="2" maxlength="500" placeholder="Packaging, regulatory paperwork, delivery port..."></textarea>' +
			'    </div>' +
			'    <div class="jrx-rfq-error" id="jrx-err"></div>' +
			'    <button type="button" class="jrx-rfq-submit" id="jrx-submit">Submit RFQ</button>' +
			'    <p class="jrx-rfq-privacy">Privacy: manufacturing plant names, addresses and license numbers are never displayed on this storefront. Inquiries are logged against the masked Node ID only; site documents are shared after executed NDA.</p>' +
			'  </div>' +
			'  <div class="jrx-rfq-success" id="jrx-success">' +
			'    <div class="jrx-tick">&#10003;</div>' +
			'    <h4>RFQ received</h4>' +
			'    <p id="jrx-success-copy"></p>' +
			'    <p id="jrx-success-mode"></p>' +
			'    <span class="jrx-ref" id="jrx-ref"></span>' +
			'    <p><button type="button" class="jrx-rfq-submit" id="jrx-done" style="margin-top:14px;">Done</button></p>' +
			'  </div>' +
			'</div>';
		document.body.appendChild(overlay);
		wireModal(overlay);
		return overlay;
	}

	function openModal(nodeId, productLabel) {
		var overlay = ensureModal();
		currentNodeId = nodeId || "";
		currentProductLabel = productLabel || nodeId || "Selected formulation node";

		var badge = document.getElementById("jrx-modal-node");
		var selectWrap = document.getElementById("jrx-node-select-wrap");
		var nodeSelect = document.getElementById("jrx-node-select");
		var uomSelect = document.getElementById("jrx-uom");

		document.getElementById("jrx-rfq-formwrap").style.display = "block";
		document.getElementById("jrx-success").style.display = "none";
		document.getElementById("jrx-err").textContent = "";

		if (currentNodeId) {
			// Ensure detected node exists in dropdown even if a 4th node was added in Creator
			var found = false;
			for (var i = 0; i < nodeSelect.options.length; i++) {
				if (nodeSelect.options[i].value === currentNodeId) {
					found = true;
					break;
				}
			}
			if (!found) {
				var opt = document.createElement("option");
				opt.value = currentNodeId;
				opt.textContent = currentNodeId;
				nodeSelect.appendChild(opt);
			}
			nodeSelect.value = currentNodeId;
			badge.textContent = currentNodeId;
			selectWrap.style.display = "none";
			if (uomSelect) {
				uomSelect.value = defaultUomForNode(currentNodeId);
			}
		} else {
			nodeSelect.value = "";
			badge.textContent = "SELECT NODE";
			selectWrap.style.display = "block";
		}

		overlay.classList.add("jrx-open");
	}

	/* ---------------- validation + submit --------------------------- */

	function val(id) {
		var el = document.getElementById(id);
		return el ? (el.value || "").trim() : "";
	}

	function mark(id, bad) {
		var el = document.getElementById(id);
		if (el) {
			if (bad) {
				el.classList.add("jrx-invalid");
			} else {
				el.classList.remove("jrx-invalid");
			}
		}
	}

	function validate() {
		var errs = [];
		var nodeVal = currentNodeId || val("jrx-node-select");
		var name = val("jrx-bname");
		var email = val("jrx-bemail");
		var qty = val("jrx-qty");
		if (!nodeVal) {
			errs.push("Please select a formulation Node ID.");
			mark("jrx-node-select", true);
		} else {
			mark("jrx-node-select", false);
		}
		if (name.length < 2) {
			errs.push("Buyer name is required.");
			mark("jrx-bname", true);
		} else {
			mark("jrx-bname", false);
		}
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
			errs.push("A valid business email is required.");
			mark("jrx-bemail", true);
		} else {
			mark("jrx-bemail", false);
		}
		var q = Number(qty);
		if (!qty || isNaN(q) || q <= 0) {
			errs.push("Target quantity must be a positive number.");
			mark("jrx-qty", true);
		} else {
			mark("jrx-qty", false);
		}
		document.getElementById("jrx-err").textContent = errs.join(" ");
		return errs.length === 0;
	}

	function buildPayload() {
		var chosenNode = currentNodeId || val("jrx-node-select");
		return {
			node_id: chosenNode,
			product_label: currentProductLabel || chosenNode,
			buyer_name: val("jrx-bname"),
			buyer_email: val("jrx-bemail"),
			buyer_company: val("jrx-bcompany"),
			buyer_country: val("jrx-bcountry"),
			target_quantity: Number(val("jrx-qty")),
			target_uom: val("jrx-uom"),
			buyer_message: val("jrx-msg"),
			source: CONFIG.source,
			page_url: window.location.href,
			submitted_at: new Date().toISOString(),
			form_version: RFQ_VERSION
		};
	}

	function toFormUrlEncoded(payload) {
		var pairs = [];
		for (var k in payload) {
			if (Object.prototype.hasOwnProperty.call(payload, k)) {
				pairs.push(encodeURIComponent(k) + "=" + encodeURIComponent(payload[k] == null ? "" : String(payload[k])));
			}
		}
		return pairs.join("&");
	}

	function sendToFlow(payload) {
		if (CONFIG.debug) {
			console.log("[JollyRx RFQ] payload ->", payload);
		}
		var configured = CONFIG.webhookUrl && CONFIG.webhookUrl.indexOf("PASTE_") === -1 && CONFIG.webhookUrl.indexOf("{{") === -1;
		if (!configured) {
			// DEMO MODE: keep a local audit trail so the UX is demonstrable
			try {
				var log = JSON.parse(window.localStorage.getItem("jrx_rfq_log") || "[]");
				log.push(payload);
				window.localStorage.setItem("jrx_rfq_log", JSON.stringify(log));
			} catch (e) { /* storage unavailable - ignore */ }
			return {
				mode: "demo",
				ref: "RFQ-DEMO-" + String(Date.now()).slice(-6)
			};
		}

		try {
			var isDirectZohoFlow = /flow\.zoho\./i.test(CONFIG.webhookUrl);
			if (isDirectZohoFlow) {
				// Single CORS-safelisted Form Data POST: avoids OPTIONS preflight AND avoids duplicate records.
				// Configure Zoho Flow Webhook trigger Payload Format = "Form Data".
				fetch(CONFIG.webhookUrl, {
					method: "POST",
					mode: "no-cors",
					headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
					body: toFormUrlEncoded(payload)
				}).then(function () {
					if (CONFIG.debug) {
						console.log("[JollyRx RFQ] Form Data POST sent to Zoho Flow (no-cors)");
					}
				}).catch(function (err) {
					if (CONFIG.debug) {
						console.error("[JollyRx RFQ] network error sending to Zoho Flow:", err);
					}
				});
			} else {
				// Custom CORS-enabled webhook or serverless proxy
				fetch(CONFIG.webhookUrl, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(payload)
				}).then(function () {
					if (CONFIG.debug) {
						console.log("[JollyRx RFQ] JSON POST accepted");
					}
				}).catch(function (err) {
					if (CONFIG.debug) {
						console.error("[JollyRx RFQ] webhook error:", err);
					}
				});
			}
			return { mode: "live", ref: "RFQ-" + payload.node_id + "-" + String(Date.now()).slice(-6) };
		} catch (e) {
			return { mode: "error", ref: "" };
		}
	}

	/* ---------------- wiring ---------------------------------------- */

	function wireModal(overlay) {
		function resetFormFields() {
			["jrx-bname", "jrx-bemail", "jrx-bcompany", "jrx-qty", "jrx-msg"].forEach(function (id) {
				var el = document.getElementById(id);
				if (el) {
					el.value = "";
					el.classList.remove("jrx-invalid");
				}
			});
			mark("jrx-node-select", false);
			document.getElementById("jrx-err").textContent = "";
			document.getElementById("jrx-success").style.display = "none";
			document.getElementById("jrx-rfq-formwrap").style.display = "block";
		}

		function close() {
			overlay.classList.remove("jrx-open");
		}

		overlay.addEventListener("click", function (ev) {
			if (ev.target === overlay) {
				close();
			}
		});
		document.getElementById("jrx-rfq-close").addEventListener("click", close);
		document.addEventListener("keydown", function (ev) {
			if (ev.key === "Escape") {
				close();
			}
		});
		document.getElementById("jrx-done").addEventListener("click", function () {
			close();
			resetFormFields();
		});

		document.getElementById("jrx-node-select").addEventListener("change", function () {
			var chosen = (this.value || "").trim();
			var badge = document.getElementById("jrx-modal-node");
			var uomSelect = document.getElementById("jrx-uom");
			if (chosen) {
				badge.textContent = chosen;
				if (uomSelect) {
					uomSelect.value = defaultUomForNode(chosen);
				}
			} else {
				badge.textContent = "SELECT NODE";
			}
		});

		document.getElementById("jrx-submit").addEventListener("click", function () {
			if (!validate()) {
				return;
			}
			var btn = this;
			btn.disabled = true;
			btn.textContent = "Submitting...";
			var payload = buildPayload();
			var result = sendToFlow(payload);
			var isDemo = result.mode === "demo";
			document.getElementById("jrx-rfq-formwrap").style.display = "none";
			document.getElementById("jrx-success").style.display = "block";
			document.getElementById("jrx-success-copy").innerHTML =
				"Your inquiry has been logged against <b>" + escapeHtml(payload.node_id) +
				"</b> and routed to the JollyRx sourcing desk. Expect contact from our team after buyer verification (typically 1 business day).";
			document.getElementById("jrx-success-mode").textContent = isDemo
				? "Demo mode: stored locally. Add your Zoho Flow webhook URL in CONFIG to log directly into Zoho Creator."
				: "Live mode: delivered to JollyRx RFQ intake (Zoho Flow -> Zoho Creator).";
			document.getElementById("jrx-ref").textContent = result.ref
				? "Reference: " + result.ref
				: "";
			btn.disabled = false;
			btn.textContent = "Submit RFQ";
		});
	}

	/* ---------------- trigger buttons + quote-only note ------------- */

	function addProductPageControls(nodeId, productLabel) {
		var host = document.querySelector(".theme-product-name, .zs-product-name, .product-title, .product__title, h1");
		if (!host || !host.parentElement) {
			return;
		}
		if (!document.querySelector(".jrx-quote-note")) {
			var note = document.createElement("div");
			note.className = "jrx-quote-note";
			note.textContent = "Pricing on request - B2B RFQ only (" + nodeId + ")";
			host.parentElement.insertBefore(note, host.nextSibling);
		}
		if (!document.querySelector(".jrx-inline-rfq-btn")) {
			var wrap = document.createElement("div");
			wrap.className = "jrx-inline-rfq-wrap";
			var btn = document.createElement("button");
			btn.type = "button";
			btn.className = "jrx-inline-rfq-btn";
			btn.textContent = "Request Quote (RFQ) — " + nodeId;
			btn.addEventListener("click", function () {
				openModal(nodeId, productLabel);
			});
			wrap.appendChild(btn);
			var noteEl = host.parentElement.querySelector(".jrx-quote-note");
			host.parentElement.insertBefore(wrap, noteEl ? noteEl.nextSibling : host.nextSibling);
		}
	}

	function addCollectionCardButtons() {
		var cards = document.querySelectorAll("[data-zs-product-id], .theme-product-box, .product-card, .product-item, .product-grid-item");
		for (var i = 0; i < cards.length; i++) {
			var card = cards[i];
			if (card.querySelector(".jrx-card-rfq-btn")) {
				continue;
			}
			var token = extractNodeToken(card.textContent || "");
			if (!token) {
				var link = card.querySelector("a[href*='node-' i]");
				if (link) {
					token = extractNodeToken((link.getAttribute("href") || "").replace(/\//g, " "));
				}
			}
			if (!token) {
				continue;
			}
			(function (nodeToken, container) {
				var btn = document.createElement("button");
				btn.type = "button";
				btn.className = "jrx-card-rfq-btn";
				btn.textContent = "Request Quote (RFQ)";
				btn.addEventListener("click", function (ev) {
					ev.preventDefault();
					ev.stopPropagation();
					openModal(nodeToken, nodeToken);
				});
				container.appendChild(btn);
			})(token, card);
		}
	}

	function addTriggerButton(nodeId, productLabel) {
		if (document.getElementById("jrx-rfq-fab")) {
			return;
		}
		var fab = document.createElement("button");
		fab.type = "button";
		fab.className = "jrx-rfq-fab";
		fab.id = "jrx-rfq-fab";
		fab.textContent = "Request Quote (RFQ)";
		fab.addEventListener("click", function () {
			openModal(nodeId, productLabel);
		});
		document.body.appendChild(fab);
	}

	function init() {
		var nodeId = detectNodeId();
		var productLabel = detectProductLabel();
		if (CONFIG.debug) {
			console.log("[JollyRx RFQ] init - node:", nodeId || "(catalog/home)", "| label:", productLabel);
		}
		if (nodeId) {
			addProductPageControls(nodeId, productLabel);
		} else {
			addCollectionCardButtons();
		}
		if (CONFIG.floatingButton) {
			addTriggerButton(nodeId, productLabel);
		}
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init);
	} else {
		init();
	}
})();
