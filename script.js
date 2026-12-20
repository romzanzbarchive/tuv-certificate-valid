// Homepage search: Card ID goes straight to /card/<id>; Certificate ID is looked up in cards/index.json.
const form = document.getElementById('searchForm');
const msg = document.getElementById('msg');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('q').value.trim();
  const type = document.getElementById('type').value;

  if (!/^[A-Za-z0-9-]{1,40}$/.test(id)) {
    msg.textContent = 'Please enter a valid ID.';
    return;
  }
  if (type === 'card') {
    location.href = '/card/' + encodeURIComponent(id);
    return;
  }
  msg.textContent = 'Searching…';
  try {
    const r = await fetch('/cards/index.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('index unavailable');
    const index = await r.json();
    const cardId = index[id];
    if (cardId) location.href = '/card/' + encodeURIComponent(cardId);
    else msg.textContent = 'Certificate Not Found. Check the ID and try again.';
  } catch {
    msg.textContent = 'Search is unavailable right now. Please try again.';
  }
});
