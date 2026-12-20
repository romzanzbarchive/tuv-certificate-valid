# Certificate & Card Verification Website

A static verification site for certificates and cards. Data lives in JSON files in `cards/`, which you manage through GitHub. The site is hosted on Vercel. There is no database and no admin panel.

## Project structure

```
certificate-verification/
├── index.html        Homepage and search
├── script.js         Search logic
├── card.html         Card page template (used by /card/<id>)
├── card.js           Loads cards/<id>.json and renders it
├── style.css         Shared styles
├── 404.html          Not-found page
├── vercel.json       Routing and headers
├── cards/            One JSON file per card, plus index.json
└── scripts/validate-cards.js
```

## Card JSON format

File name must equal `cardId`, for example `cards/11223344.json`:

```json
{
  "cardId": "11223344",
  "certificateId": "CERT-11223344",
  "holderName": "Sample Name",
  "qualification": "Rigger Level III",
  "companyName": "ABC Engineering Ltd.",
  "department": "Operations",
  "issueDate": "2025-05-20",
  "expiryDate": "2027-05-19",
  "status": "valid",
  "notes": "Optional"
}
```

- `status`: `valid`, `expired`, `suspended`, `revoked`, or `pending`
- Dates must be `YYYY-MM-DD`. A card with a missing or invalid expiry date is shown as pending, never valid.
- A card is shown as expired automatically once `expiryDate` has passed.

## Adding, editing, deleting cards (GitHub)

1. **Add:** create `cards/<cardId>.json` with the fields above.
2. **Edit:** open the file on GitHub, click the pencil icon, change the values, and commit.
3. **Delete:** open the file, click the trash icon, and commit.
4. **Update the index:** run `node scripts/validate-cards.js --write` locally, or let GitHub Actions do it (see below). This rebuilds `cards/index.json`, which makes Certificate ID search work.
5. **Validate:** run `node scripts/validate-cards.js`. It must print `OK`.
6. **Check:** after Vercel finishes deploying, open `https://<your-site>/card/<cardId>`.

Vercel redeploys automatically on every commit to the connected branch.

## Local check

```bash
node scripts/validate-cards.js          # check only
node scripts/validate-cards.js --write  # check and rebuild cards/index.json
```

No packages are needed. Node.js 18 or newer is required.

## Deploying on Vercel

1. Create a Vercel account and connect your GitHub account.
2. Click **Add New → Project** and import this repository.
3. Use the default settings. There is no build step, so leave the output directory empty.
4. Click **Deploy** and copy the live URL.
5. Future commits deploy automatically.
6. To use your own domain later, open **Project → Settings → Domains**.

The QR code uses the address of the page it is opened on, so no hard-coded domain is needed.

## Important

A status entered here is not an official verification. Only the issuing authority can confirm a certificate.

## Automatic index update (GitHub Actions)

`.github/workflows/validate-cards.yml` runs on every commit that changes `cards/` or `scripts/`. It validates all cards and rebuilds `cards/index.json`. If the index changed, the workflow commits it, and Vercel deploys that commit.

- If a card has invalid data, the workflow fails. Open the **Actions** tab on GitHub to see which file and what error.
- You normally do not need to run `--write` yourself. Running `node scripts/validate-cards.js` locally is still useful before committing.

## Printing a card

The card page has a **Print** button. The print layout shows only the card, with no navigation or buttons.

## Card template

`templates/card-template.json` is a blank card you can copy. Copy it into `cards/`, rename it to the Card ID (for example `cards/11223345.json`), and fill in the fields.

- Keep `templates/` outside `cards/`. The validator reads only `cards/`, so the template is never published.
- Change `REPLACE_WITH_CARD_ID` in both `cardId` and `certificateId`. Every ID must be unique.
- Leave optional fields as `""`. They are hidden on the card page.
