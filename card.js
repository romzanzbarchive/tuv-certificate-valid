// Card page: reads the ID from /card/<id>, loads cards/<id>.json, and renders it.
const id = decodeURIComponent(location.pathname.split('/').pop());
const out = document.getElementById('out');
const TODAY = new Date().toISOString().slice(0, 10);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Never show a card as valid unless its expiry date is present, well-formed, and not past.
function effectiveStatus(c) {
  const s = String(c.status || '').toLowerCase();
  if (['suspended', 'revoked', 'pending'].includes(s)) return s;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.expiryDate || '')) return 'pending';
  if (c.expiryDate < TODAY) return 'expired';
  return s === 'valid' ? 'valid' : 'pending';
}

const WARNINGS = {
  suspended: 'This card is suspended and must not be treated as valid.',
  revoked: 'This card has been revoked.',
  expired: 'This card has expired.',
  pending: 'Verification is pending or the record is incomplete.'
};

function notFound() {
  document.title = 'Certificate Not Found';
  out.innerHTML = `<article class="card nf"><h1>Certificate Not Found</h1>
    <p>No record matches this ID. Check the number and try again.</p>
    <a class="btn" href="/">Back to search</a></article>`;
}

async function load() {
  if (!/^[A-Za-z0-9-]{1,40}$/.test(id)) return notFound();

  let c;
  try {
    const r = await fetch(`/cards/${encodeURIComponent(id)}.json`, { cache: 'no-cache' });
    if (r.status === 404) return notFound();
    if (!r.ok) throw new Error('fetch failed');
    c = await r.json();
  } catch {
    out.innerHTML = '<p class="msg">Could not load this card. Please refresh the page.</p>';
    return;
  }
  if (String(c.cardId) !== id) return notFound();

  const st = effectiveStatus(c);
  document.title = `Card ${c.cardId} | Verification`;
  const url = `${location.origin}/card/${c.cardId}`;
  const rows = [
    ['Card ID', c.cardId], ['Certificate ID', c.certificateId], ['Holder Name', c.holderName],
    ['Qualification', c.qualification], ['Company', c.companyName], ['Department', c.department],
    ['Issue Date', c.issueDate], ['Expiry Date', c.expiryDate], ['Notes', c.notes]
  ].filter(([, v]) => v);

  out.innerHTML = `<article class="card">
    <span class="badge ${st}">${st.toUpperCase()}</span>
    ${st !== 'valid' ? `<p class="warn">${WARNINGS[st]}</p>` : ''}
    <dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="qr" id="qr" aria-label="QR code for this card"></div>
    <div class="actions">
      <a class="btn" id="dl" download="qr-${esc(c.cardId)}.png">Download QR</a>
      <button class="btn ghost" id="copy" type="button">Copy details</button>
      <button class="btn ghost" id="print" type="button">Print</button>
    </div>
    <p class="note">Official confirmation is given only by the issuing authority.</p>
  </article>`;

  new QRCode(document.getElementById('qr'), { text: url, width: 180, height: 180 });
  document.getElementById('dl').href = document.querySelector('#qr canvas').toDataURL('image/png');

  document.getElementById('copy').addEventListener('click', async (e) => {
    const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      e.target.textContent = 'Copied';
    } catch {
      e.target.textContent = 'Copy failed';
    }
  });
}

// Print button (event delegation, since the button is rendered after load)
document.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'print') window.print();
});

load();
