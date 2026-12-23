// Helper: HTML escape for security
function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

// Force status to valid as requested
function effectiveStatus(card) {
  return "valid";
}

// ---------- Search Page Logic ----------
const searchForm = document.getElementById("searchForm");
if (searchForm) {
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("cardIdInput").value.trim();
    const err = document.getElementById("errorMsg");
    if (!/^[A-Za-z0-9_-]+$/.test(id)) {
      err.textContent = "Please enter a valid Card Number.";
      return;
    }
    window.location.href = `card.html?id=${encodeURIComponent(id)}`;
  });
}

// ---------- Card Page Logic ----------
const cardRoot = document.getElementById("cardRoot");
if (cardRoot) {
  const params = new URLSearchParams(window.location.search);
  const cardId = params.get("id");

  if (!cardId) {
    cardRoot.innerHTML = `<p class="not-found">No Card Number provided.</p>`;
  } else {
    // আপনার GitHub ফোল্ডারের নাম "card" হওয়ায় এখানে "card/" ব্যবহার করা হয়েছে
    fetch(`card/${encodeURIComponent(cardId)}.json`)
      .then((res) => {
        if (!res.ok) throw new Error("not found");
        return res.json();
      })
      .then((card) => {
        // cardId মিল না থাকলেও ফাইল লোড হবে
        renderCard(card);
      })
      .catch((err) => {
        cardRoot.innerHTML = `<p class="not-found">Card not found (${escapeHtml(err.message)}).</p>`;
      });
  }
}

function renderCard(card) {
  const status = effectiveStatus(card);

  const holderRows = [
    ["Card No.", card.cardId],
    ["ID No.", card.idNo],
    ["Name", card.name],
    ["Company", card.company],
    ["Qualification", card.qualification],
  ].filter(([, v]) => v);

  const validityRows = [
    ["Issue Date", card.issueDate],
    ["Expiry Date", card.expiryDate],
  ].filter(([, v]) => v);

  const contactRows = [
    ["Head Office", card.headOffice],
    ["Branch Office", card.branchOffice],
    ["Phone", [card.phone1, card.phone2].filter(Boolean).join(" / ")],
    ["Email", card.email],
    ["Website", card.website],
  ].filter(([, v]) => v);

  cardRoot.innerHTML = `
    <header class="card-header">
      <div class="brand">
        <span class="logo-mark">G</span>
        <div class="brand-text">
          <h1>TOVELEEDS</h1>
          <p>Certification &amp; Inspection</p>
        </div>
      </div>
      <span class="badge ${status}"><span class="dot"></span> ${status}</span>
    </header>

    <section class="card-body">
      <div class="section-title">Holder Information</div>
      ${holderRows
        .map(
          ([l, v]) => `
        <div class="row">
          <span class="label">${l}</span>
          <span class="value ${l === "Qualification" ? "highlight-value" : ""}">${escapeHtml(v)}</span>
        </div>`
        )
        .join("")}

      <div class="section-title">Validity</div>
      ${validityRows
        .map(
          ([l, v]) => `
        <div class="row">
          <span class="label">${l}</span>
          <span class="value ${l === "Expiry Date" ? "highlight-value" : ""}">${escapeHtml(v)}</span>
        </div>`
        )
        .join("")}

      <div class="section-title">Issuer Contact</div>
      ${contactRows
        .map(
          ([l, v]) => `
        <div class="row">
          <span class="label">${l}</span>
          <span class="value">${escapeHtml(v)}</span>
        </div>`
        )
        .join("")}

      ${card.trainingStatement ? `<div class="statement">${escapeHtml(card.trainingStatement)}</div>` : ""}
      ${card.governmentNotice ? `<div class="gov-notice">${escapeHtml(card.governmentNotice)}</div>` : ""}
    </section>

    <footer class="card-footer">
      ${escapeHtml(card.disclaimer || "")}
    </footer>
  `;
}
