/* ============================================================
   EMBERDROP — Wave III Catalog
   All items are original, unlicensed designs (no real anime/
   game IP referenced anywhere by name or image).
   rarity is derived from price, see getRarity() in script.js
   seed is used to procedurally generate each product's badge art
   ============================================================ */

const PRODUCTS = [
  {
    id: 1,
    name: "Crimson Ronin Statue",
    category: "figures",
    price: 7800,
    stock: 4,
    rating: 4.9,
    seed: 12,
    tagline: "Hand-poured resin, 1/7 scale",
    description: "A lone blade-for-hire cast in deep crimson resin with hand-painted ember accents. Limited to 40 units worldwide, each individually numbered on the base."
  },
  {
    id: 2,
    name: "Void Walker Figure",
    category: "figures",
    price: 6200,
    stock: 6,
    rating: 4.8,
    seed: 7,
    tagline: "Glow-in-the-dark ink lines",
    description: "Cast mid-stride through a tear in the void, this figure's circuitry seams are hand-inked with glow pigment that charges under any light source."
  },
  {
    id: 3,
    name: "Static Fox Spirit Figure",
    category: "figures",
    price: 5400,
    stock: 9,
    rating: 4.7,
    seed: 23,
    tagline: "Nine-tail articulated variant",
    description: "A guardian spirit caught between signal and static, sculpted with nine independently posable tails and a translucent smoke-glass base."
  },
  {
    id: 4,
    name: "Ashwake Warlord Bust",
    category: "figures",
    price: 8900,
    stock: 2,
    rating: 5.0,
    seed: 31,
    tagline: "Museum-grade cold-cast bronze",
    description: "The rarest cast in this wave — a cold-cast bronze bust finished by hand, weighted base included. Only 12 exist."
  },
  {
    id: 5,
    name: "Ember Reaper Hoodie",
    category: "apparel",
    price: 4200,
    stock: 14,
    rating: 4.6,
    seed: 3,
    tagline: "Heavyweight fleece, puff print",
    description: "400gsm heavyweight fleece with a puff-print reaper emblem across the back panel. Oversized cut, ribbed cuffs, drop shoulder."
  },
  {
    id: 6,
    name: "Neon Drift Track Jacket",
    category: "apparel",
    price: 5600,
    stock: 8,
    rating: 4.7,
    seed: 18,
    tagline: "Reflective piping, racer fit",
    description: "Windbreaker-weight track jacket with reflective piping that lights up under flash photography — built for late-night arcade runs."
  },
  {
    id: 7,
    name: "Pixel Ronin Tee",
    category: "apparel",
    price: 2400,
    stock: 22,
    rating: 4.4,
    seed: 9,
    tagline: "8-bit front graphic, 220gsm",
    description: "Dropped-shoulder tee with an 8-bit ronin graphic across the chest, screen-printed on heavyweight combed cotton."
  },
  {
    id: 8,
    name: "Glitchcore Bomber",
    category: "apparel",
    price: 6900,
    stock: 5,
    rating: 4.8,
    seed: 27,
    tagline: "Satin lining, embroidered patch",
    description: "Satin-lined bomber with an embroidered chest patch and a corrupted-signal print lining reveal when unzipped."
  },
  {
    id: 9,
    name: "Arcade Ghost Mechanical Keyboard",
    category: "tech",
    price: 8900,
    stock: 3,
    rating: 4.9,
    seed: 14,
    tagline: "Hot-swap switches, RGB underglow",
    description: "75% hot-swappable board with a translucent ghost-in-the-shell case and per-key RGB tuned to the Emberdrop palette out of the box."
  },
  {
    id: 10,
    name: "Frame-Perfect Wireless Controller",
    category: "tech",
    price: 7200,
    stock: 7,
    rating: 4.6,
    seed: 5,
    tagline: "Sub-1ms input latency",
    description: "Tournament-grade wireless controller with swappable stick modules and a matte-soft touch shell in Emberdrop crimson."
  },
  {
    id: 11,
    name: "Lo-Fi Static Desk Lamp",
    category: "tech",
    price: 3600,
    stock: 10,
    rating: 4.5,
    seed: 21,
    tagline: "Ambient glow, 3 warmth modes",
    description: "A softly humming desk lamp shaped like an old CRT dial, casting an ember-warm glow across three brightness modes."
  },
  {
    id: 12,
    name: "Overclock Gaming Headset",
    category: "tech",
    price: 6100,
    stock: 6,
    rating: 4.7,
    seed: 16,
    tagline: "50mm drivers, breathable earcups",
    description: "Closed-back headset tuned for footstep detail with memory-foam earcups and a detachable noise-gated mic."
  },
  {
    id: 13,
    name: "Nightcity Skyline Poster",
    category: "posters",
    price: 1800,
    stock: 20,
    rating: 4.5,
    seed: 4,
    tagline: "A2 giclée print, matte finish",
    description: "A hand-illustrated skyline drenched in ember light, printed giclée on 250gsm matte stock. Frame not included."
  },
  {
    id: 14,
    name: "Eclipse Katana Wall Scroll",
    category: "posters",
    price: 2100,
    stock: 16,
    rating: 4.6,
    seed: 29,
    tagline: "Silk-touch fabric, brass rods",
    description: "A silk-touch fabric scroll featuring a lone blade under a bleeding eclipse, finished with weighted brass hanging rods."
  },
  {
    id: 15,
    name: "Pixel Dragon Enamel Pin Set",
    category: "accessories",
    price: 1200,
    stock: 30,
    rating: 4.4,
    seed: 11,
    tagline: "Set of 3, hard enamel",
    description: "Three hard-enamel pins tracing a pixel dragon's flight path across your jacket, backpack, or lanyard."
  },
  {
    id: 16,
    name: "Cinderblade Keychain Trio",
    category: "accessories",
    price: 950,
    stock: 40,
    rating: 4.3,
    seed: 6,
    tagline: "Zinc alloy, gunmetal finish",
    description: "Three miniature blade keychains cast in gunmetal zinc alloy, each stamped with a wave-numbered serial."
  },
  {
    id: 17,
    name: "Rogue Signal Mousepad XL",
    category: "accessories",
    price: 2600,
    stock: 12,
    rating: 4.6,
    seed: 25,
    tagline: "900×400mm, stitched edges",
    description: "Extended desk-mat sized mousepad with a stitched border and a signal-static print that runs edge to edge."
  }
];
