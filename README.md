# EMBERDROP — Limited Wave Storefront

**Full Stack Web Development — Month 1, Project 2**
CloudExify Summer Internship 2026

- **Name:** Umm-e-Aimen
- **Registration Number:** CX-INT-2026-GEN-0483
- **Drop Concept chosen:** Anime / Gaming Merch (original, unlicensed designs)
- **Live Vercel link:** https://cloudexify-web-p2-umm-e-aimen.vercel.app

---

## What this is

EMBERDROP is a limited-drop storefront for original anime & gaming inspired
merch — figures, apparel, tech, posters and accessories. It follows the
"Limited Drop Storefront" brief exactly: products render from a JS data
array, nothing is hardcoded into the HTML.

Every product's artwork is **procedurally generated inline SVG** (a
faceted "gacha crystal" badge, seeded per product) rather than stock
photography — this keeps the whole project self-contained (no broken
image links after deploy, nothing hotlinked) and ties directly into the
gacha/rarity vocabulary of the anime & gaming space (Common → Rare → Epic
→ Legendary tiers, derived automatically from price).

## Mandatory mechanics (all 4 implemented)

| Mechanic | Where |
|---|---|
| **Countdown timer** | Hero section, counts down to the Wave IV unlock, updates every second, cleans up its `setInterval` at zero |
| **Live stock indicator** | Each card shows a stock meter + "Only X left" / "Sold Out", recalculated from `stock − quantity already in cart` so it survives a refresh correctly |
| **Persistent cart** | `localStorage`, safely parsed with try/catch, survives refresh, quantity steppers and remove all sync back to storage |
| **Search + filter** | Search box, category chips, and a price range slider all combine on the same product set, plus a sort dropdown (price/rating) |

## Extra features included

- Wishlist (heart toggle, persisted, dedicated view)
- Toast notifications (add to cart / wishlist / errors)
- Discount code field on checkout (`EMBER10` = 10% off, `WAVE20` = 20% off)
- Bootstrap form validation on checkout, with a receipt-style order summary
- Order confirmation state with a generated order code
- Scroll-reveal animations, ember particle canvas in the hero, marquee ticker,
  sticky filter toolbar, offcanvas slide-in cart

## Tech stack

Bootstrap 5 (CDN) · Vanilla JavaScript · `localStorage` — zero build step,
deploys to Vercel as a static site exactly like Project 1.

.
drop-store
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── data.js        (product catalog — edit here to add/remove items)
│   └── script.js       (rendering, cart, filters, countdown, checkout)
├── screenshots/
└── README.md
```
## Screenshots

### Desktop View
![Desktop View](./screenshots/Web%20View.png)

### Mobile View
![Mobile View](./screenshots/Mobile%20View.jpeg)

## Deploying (per the guide)

1. Push this folder to a GitHub repo named `cloudexify-web-p2-yourname`
2. [vercel.com](https://vercel.com) → Add New Project → import the repo
3. Framework preset: **Other** (no build command, no output directory)
4. Deploy → copy the live `.vercel.app` link into this README
5. Add 2 screenshots (desktop + mobile) to the repo before submitting
