/* =====================================================================
   JollyRx demo storefront — logic
   Same RFQ payload + flow logic as the Zoho Commerce popup
   (02-Zoho-Commerce/theme-code/rfq-popup.js). In this static preview,
   products are rendered from this file and RFQs are logged locally
   unless a Zoho Flow webhook URL is configured below.
   ===================================================================== */

var CONFIG = {
	// Zoho Flow webhook trigger URL (03-Zoho-Flow/01-BUILD-STEPS.md).
	// Leave the placeholder to run in DEMO MODE (localStorage logging).
	webhookUrl: "PASTE_ZOHO_FLOW_WEBHOOK_URL",
	source: "Commerce Storefront",
	debug: true
};

var PRODUCTS = [
	{
		node_id: "NODE-NORTH-01",
		region: "North India",
		molecule: "Paracetamol IP",
		strength: "650 mg",
		dosage_form: "Tablets",
		certifications: ["WHO-GMP", "Schedule M"],
		moq: 500000,
		moq_uom: "Tablets",
		capacity: "120 MT / year"
	},
	{
		node_id: "NODE-SOUTH-02",
		region: "South India",
		molecule: "Amoxicillin + Clavulanic Acid",
		strength: "500 mg + 125 mg",
		dosage_form: "Capsules",
		certifications: ["WHO-GMP", "Schedule M"],
		moq: 200000,
		moq_uom: "Capsules",
		capacity: "80 MT / year"
	},
	{
		node_id: "NODE-WEST-03",
		region: "West India",
		molecule: "Azithromycin",
		strength: "200 mg / 5 ml",
		dosage_form: "Oral Suspension (Dry Syrup)",
		certifications: ["WHO-GMP", "Schedule M"],
		moq: 50000,
		moq_uom: "Bottles",
		capacity: "1.2 M bottles / year"
	}
];

/* ---------------- catalog rendering + filters -------------------- */

var currentFilter = "all";

function fmtNum(n) {
	return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function escapeHtml(str) {
	return String(str || "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function uomForNode(nodeId) {
	for (var i = 0; i < PRODUCTS.length; i++) {
		if (PRODUCTS[i].node_id === nodeId) {
			return PRODUCTS[i].moq_uom;
		}
	}
	return "Tablets";
}

function cardHtml(p) {
	var certs = p.certifications
		.map(function (c) {
			return '<span class="cert">' + escapeHtml(c) + "</span>";
		})
		.join("");
	return (
		'<article class="node-card" data-form="' + escapeHtml(p.dosage_form) + '">' +
		'  <div class="node-top">' +
		'    <span class="node-id">' + escapeHtml(p.node_id) + "</span>" +
		'    <span class="region-tag">' + escapeHtml(p.region) + "</span>" +
		"  </div>" +
		'  <h3 class="node-mol">' + escapeHtml(p.molecule) + "</h3>" +
		'  <p class="node-strength">' + escapeHtml(p.strength) + " &middot; " + escapeHtml(p.dosage_form) + "</p>" +
		'  <div class="cert-row">' + certs + "</div>" +
		'  <div class="spec-row">' +
		'    <div class="spec"><div class="k">MOQ</div><div class="v">' + fmtNum(p.moq) + " " + escapeHtml(p.moq_uom) + "</div></div>" +
		'    <div class="spec"><div class="k">Capacity</div><div class="v">' + escapeHtml(p.capacity) + "</div></div>" +
		"  </div>" +
		'  <div class="node-price-line">' +
		'    <span class="no-price">No retail pricing — quote on request</span>' +
		'    <button type="button" class="rfq-mini" data-node="' + escapeHtml(p.node_id) + '">Request Quote</button>' +
		"  </div>" +
		"</article>"
	);
}

function renderGrid() {
	var grid = document.getElementById("productGrid");
	var list = PRODUCTS.filter(function (p) {
		return currentFilter === "all" || p.dosage_form === currentFilter;
	});
	grid.innerHTML = list.map(cardHtml).join("");
	var buttons = grid.querySelectorAll(".rfq-mini");
	for (var i = 0; i < buttons.length; i++) {
		buttons[i].addEventListener("click", function () {
			openRfq(this.getAttribute("data-node"));
		});
	}
}

document.getElementById("filters").addEventListener("click", function (ev) {
	var chip = ev.target.closest(".chip");
	if (!chip) {
		return;
	}
	var chips = this.querySelectorAll(".chip");
	for (var i = 0; i < chips.length; i++) {
		chips[i].classList.remove("chip-on");
	}
	chip.classList.add("chip-on");
	currentFilter = chip.getAttribute("data-filter");
	renderGrid();
});

/* ---------------- RFQ modal -------------------------------------- */

var activeNode = "";

function resetRfqForm() {
	["jrx-bname", "jrx-bemail", "jrx-bcompany", "jrx-qty", "jrx-msg"].forEach(function (id) {
		var el = document.getElementById(id);
		if (el) {
			el.value = "";
			el.classList.remove("jrx-invalid");
		}
	});
	var err = document.getElementById("jrx-err");
	if (err) {
		err.textContent = "";
	}
}

function openRfq(nodeId) {
	activeNode = nodeId || "UNRESOLVED";
	document.getElementById("jrx-modal-node").textContent = activeNode;
	document.getElementById("jrx-rfq-formwrap").style.display = "block";
	document.getElementById("jrx-success").style.display = "none";
	resetRfqForm();
	var uomEl = document.getElementById("jrx-uom");
	if (uomEl) {
		uomEl.value = uomForNode(activeNode);
	}
	var overlay = document.getElementById("jrx-rfq-overlay");
	overlay.classList.add("jrx-open");
	overlay.setAttribute("aria-hidden", "false");
	var first = document.getElementById("jrx-bname");
	if (first) {
		first.focus();
	}
}

function closeRfq() {
	var overlay = document.getElementById("jrx-rfq-overlay");
	overlay.classList.remove("jrx-open");
	overlay.setAttribute("aria-hidden", "true");
}

document.getElementById("jrx-rfq-close").addEventListener("click", closeRfq);
document.getElementById("jrx-done").addEventListener("click", function () {
	closeRfq();
	resetRfqForm();
});
document.getElementById("jrx-rfq-overlay").addEventListener("click", function (ev) {
	if (ev.target === this) {
		closeRfq();
	}
});
document.addEventListener("keydown", function (ev) {
	if (ev.key === "Escape") {
		closeRfq();
	}
});

function fieldVal(id) {
	var el = document.getElementById(id);
	return el ? (el.value || "").trim() : "";
}

function markField(id, bad) {
	var el = document.getElementById(id);
	if (!el) {
		return;
	}
	if (bad) {
		el.classList.add("jrx-invalid");
	} else {
		el.classList.remove("jrx-invalid");
	}
}

function validateRfq() {
	var errs = [];
	var name = fieldVal("jrx-bname");
	var email = fieldVal("jrx-bemail");
	var qty = fieldVal("jrx-qty");
	var q = Number(qty);

	if (name.length < 2) {
		errs.push("Buyer name is required.");
		markField("jrx-bname", true);
	} else {
		markField("jrx-bname", false);
	}
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
		errs.push("A valid business email is required.");
		markField("jrx-bemail", true);
	} else {
		markField("jrx-bemail", false);
	}
	if (!qty || isNaN(q) || q <= 0) {
		errs.push("Target quantity must be a positive number.");
		markField("jrx-qty", true);
	} else {
		markField("jrx-qty", false);
	}
	document.getElementById("jrx-err").textContent = errs.join(" ");
	return errs.length === 0;
}

function buildRfqPayload() {
	return {
		node_id: activeNode,
		buyer_name: fieldVal("jrx-bname"),
		buyer_email: fieldVal("jrx-bemail"),
		buyer_company: fieldVal("jrx-bcompany"),
		buyer_country: fieldVal("jrx-bcountry"),
		target_quantity: Number(fieldVal("jrx-qty")),
		target_uom: fieldVal("jrx-uom"),
		buyer_message: fieldVal("jrx-msg"),
		source: CONFIG.source,
		page_url: window.location.href,
		submitted_at: new Date().toISOString(),
		form_version: "1.0.0"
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

/* Same delivery logic as the Zoho Commerce popup:
   single CORS-safelisted Form Data POST for direct Zoho Flow URLs,
   standard JSON POST for proxy URLs, or demo-mode local log. */
function sendRfq(payload) {
	if (CONFIG.debug) {
		console.log("[JollyRx RFQ] payload ->", payload);
	}
	var configured = CONFIG.webhookUrl && CONFIG.webhookUrl.indexOf("PASTE_") === -1;
	if (!configured) {
		logLocal(payload);
		return {
			mode: "demo",
			ref: "RFQ-DEMO-" + String(Date.now()).slice(-6)
		};
	}
	try {
		if (/flow\.zoho\./i.test(CONFIG.webhookUrl)) {
			fetch(CONFIG.webhookUrl, {
				method: "POST",
				mode: "no-cors",
				headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
				body: toFormUrlEncoded(payload)
			});
			if (CONFIG.debug) {
				console.log("[JollyRx RFQ] Form Data POST sent to Zoho Flow (no-cors)");
			}
		} else {
			fetch(CONFIG.webhookUrl, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload)
			});
		}
		logLocal(payload); // keep the visible demo log too
		return {
			mode: "live",
			ref: "RFQ-" + payload.node_id + "-" + String(Date.now()).slice(-6)
		};
	} catch (e) {
		logLocal(payload);
		return { mode: "demo", ref: "RFQ-DEMO-" + String(Date.now()).slice(-6) };
	}
}

/* ---------------- demo write-back log (mirrors Creator record) ---- */

function logLocal(payload) {
	try {
		var log = JSON.parse(window.localStorage.getItem("jrx_rfq_log") || "[]");
		log.push(payload);
		window.localStorage.setItem("jrx_rfq_log", JSON.stringify(log));
	} catch (e) {
		/* storage unavailable */
	}
	renderLog();
}

function renderLog() {
	var body = document.getElementById("logBody");
	var log = [];
	try {
		log = JSON.parse(window.localStorage.getItem("jrx_rfq_log") || "[]");
	} catch (e) {
		log = [];
	}
	if (!log.length) {
		body.innerHTML =
			'<tr class="log-empty"><td colspan="5">No RFQs yet — open any formulation node and submit the quote form to see the write-back.</td></tr>';
		return;
	}
	body.innerHTML = log
		.slice()
		.reverse()
		.map(function (r) {
			var when = escapeHtml((r.submitted_at || "").replace("T", " ").slice(0, 19));
			var companyText = r.buyer_company ? " (" + escapeHtml(r.buyer_company) + ")" : "";
			return (
				"<tr>" +
				'<td class="mono">' + escapeHtml(r.node_id || "-") + "</td>" +
				"<td>" + escapeHtml(r.buyer_name || "-") + companyText + "<br /><span class='region-tag'>" + escapeHtml(r.buyer_email || "") + "</span></td>" +
				"<td>" + fmtNum(r.target_quantity || 0) + " " + escapeHtml(r.target_uom || "") + "</td>" +
				"<td>" + when + "</td>" +
				'<td><span class="status-chip">Logged — pending sync to Zoho Creator</span></td>' +
				"</tr>"
			);
		})
		.join("");
}

document.getElementById("clearLog").addEventListener("click", function () {
	try {
		window.localStorage.removeItem("jrx_rfq_log");
	} catch (e) { /* ignore */ }
	renderLog();
});

/* ---------------- submit wiring ---------------------------------- */

document.getElementById("jrx-submit").addEventListener("click", function () {
	if (!validateRfq()) {
		return;
	}
	var btn = this;
	btn.disabled = true;
	btn.textContent = "Submitting...";
	var payload = buildRfqPayload();
	var result = sendRfq(payload);
	var isDemo = result.mode === "demo";

	document.getElementById("jrx-rfq-formwrap").style.display = "none";
	document.getElementById("jrx-success").style.display = "block";
	document.getElementById("jrx-success-copy").innerHTML =
		"Your inquiry has been logged against <b>" + activeNode + "</b> and routed to the JollyRx sourcing desk. Expect contact from our team after buyer verification (typically 1 business day).";
	document.getElementById("jrx-success-mode").textContent = isDemo
		? "Demo mode: stored locally. Add your Zoho Flow webhook URL in js/app.js CONFIG to log directly into Zoho Creator."
		: "Live mode: delivered to JollyRx RFQ intake (Zoho Flow -> Zoho Creator).";
	document.getElementById("jrx-ref").textContent = result.ref ? "Reference: " + result.ref : "";
	btn.disabled = false;
	btn.textContent = "Submit RFQ";
	renderLog();
});

/* ---------------- boot ------------------------------------------- */

renderGrid();
renderLog();
