# NOOLAM — Handloom Kanjivaram Silks

An interactive, animation-rich editorial e-commerce showcase for **NOOLAM**, celebrating handloom Kanjivaram silk sarees, bridal couture, and custom-woven silk commissions.

Built with **React 19**, **Tailwind CSS**, **GSAP (ScrollTrigger)**, **Framer Motion**, and custom **WebGL** shaders.

---

## Features & Sections

- **Curtain Reveal & Scroll-Scrubbed Hero (`Home.js`, `Hero.js`, `homeTimeline.js`)**
  - Gold zari preloader with progress indicator that decodes 75 hero video frames into `ImageBitmap` / offscreen canvases before revealing the page.
  - Pinned GSAP ScrollTrigger timeline that parts the red-and-gold curtain, scrubs the hero video frame-by-frame on scroll, and reveals 4 story chapters (*01 · The Loom*, *02 · The Zari*, *03 · The Drape*, *04 · The Heritage*).
- **Six Moods (`SixMoods.js`)**
  - Seamless infinite GSAP marquee ribbon (`KANCHIPURAM`, `PURE ZARI`, `HANDWOVEN`, `TEMPLE BORDERS`, `BRIDAL SILK`, `KANJIVARAM`) and 6 arched mood cards with scroll-driven staggered reveal.
- **Try the Look (`TryTheLook.js`)**
  - Interactive tilted 3D ring carousel for exploring complete saree looks, inspecting individual pieces, and adding either single pieces or a full look to the bag.
- **Pick a Silk (`PickASilk.js`)**
  - Curved arc showcase featuring 6 signature silk weaves (*Koorai Check*, *Murshidabad Maroon*, *Monsoon Neel*, *Sindoor Lal*, *Magenta Shot Silk*, *Banarasi Plum*) with quick add-to-bag controls.
- **The Rail (`Rail.js`)**
  - Filterable garment rack (*Silk sarees*, *Half sarees*, *Full-sleeve blouses*, *Half-sleeve blouses*) with drag-to-scroll, expandable detail carousel, size selection, front/back view toggle, and like/bag actions.
- **Worn in Light (`WornInLight.js`)**
  - 3D concave cylindrical arc carousel with auto-rotation, drag inertia, curved marquee ribbon (`CurvedMarqueeRibbon.js`), and a quick-inspect product card (`WornInLightViewCard.js`).
- **Feel the Drape (`Drape.js`)**
  - Dual counter-scrolling vertical editorial columns paired with a 5-reel video player with audio toggle and navigation controls.
- **Silk in Motion (`SilkInMotion.js`)**
  - Shoppable vertical video reels (`REEL 01`–`REEL 09`) with playback/mute controls, liking, and bag integration.
- **The Bridal Collection (`BridalCollection.js`)**
  - Curated bridal lehenga and pure zari Kanjivaram showcase with carousel navigation, likes, and bag support.
- **One Weave (`OneWeave.js`)**
  - Custom WebGL-rendered 3-strand helical silk configurator allowing visitors to pair three silk weaves with procedural textures, shuttle-tip flare shaders, and bundle pricing.
- **Navigation, Bag & Likes (`Navbar.js`, `CartModal.js`, `LikedModal.js`, `Footer.js`)**
  - Scroll-aware navigation bar with active section hash tracking, mobile drawer, Liked Products modal, Shopping Bag modal with live INR (`₹`) subtotal, newsletter signup, and atelier/support modals.

---

## Tech Stack

- **Framework:** React `^19.3.1` (Create React App / `react-scripts` `5.0.1`)
- **Styling:** Tailwind CSS `3`
- **Animations:** GSAP `^3.15.1` (`ScrollTrigger`), Framer Motion `^14.14.0`
- **Graphics:** HTML5 Canvas (video frame scrubbing) & WebGL (custom vertex/fragment shaders in `OneWeave.js`)
- **Icons:** Lucide React `^1.85.0`

---

## Project Structure

```text
src/
├── animations/
│   └── homeTimeline.js          # GSAP ScrollTrigger curtain & hero video timeline
├── Assets/
│   └── Images/                  # Section photography, curtain artwork, and MP4 reels
├── Components/
│   ├── CartModal.js             # Shopping bag modal with INR subtotal
│   ├── ChromaKeyImage.js        # Chroma-key image helper
│   ├── CurvedMarqueeRibbon.js   # Curved marquee ribbon for Worn in Light
│   ├── Footer.js                # Brand footer, newsletter form, & policy modals
│   ├── LikedModal.js            # Saved/liked items modal with bag toggle
│   ├── Navbar.js                # Scroll-aware header & mobile navigation
│   ├── NoolamLogo.js            # NOOLAM wordmark component
│   └── WornInLightViewCard.js   # Product inspection modal for Worn in Light
├── data/
│   ├── looksData.js             # Styled looks & piece breakdowns
│   ├── oneWeaveData.js          # Silk options, swatch/texture generators, & pricing
│   ├── railData.js              # Categories and items for The Rail
│   └── wornInLightData.js       # Saree catalog for Worn in Light
├── Pages/
│   └── Home.js                  # Preloader, curtain, and Hero wrapper
├── Sections/
│   ├── BridalCollection.js      # Bridal showcase carousel
│   ├── Drape.js                 # Counter-scrolling columns & reel player
│   ├── Hero.js                  # Scroll-scrubbed canvas video hero
│   ├── OneWeave.js              # WebGL 3-strand silk weave configurator
│   ├── PickASilk.js             # Curved arc silk weave selector
│   ├── Rail.js                  # Filterable garment rack & detail view
│   ├── SilkInMotion.js          # Shoppable vertical video reels
│   ├── SixMoods.js              # Marquee ticker & 6 arched mood cards
│   ├── TryTheLook.js            # 3D ring lookbook carousel
│   └── WornInLight.js           # 3D concave cylindrical saree carousel
├── utils/
│   └── resolveProductEntry.js   # Unified product resolver for Cart & Liked modals
├── App.js                       # Root state (bag, likes, modals) & section layout
└── index.js                     # Application entry point
```

---

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm

### Installation

```bash
npm install
```

### Available Scripts

- **`npm start`** — Runs the app in development mode at [http://localhost:3000](http://localhost:3000).
- **`npm run build`** — Builds the app for production into the `build/` folder.
- **`npm test`** — Launches the test runner in interactive watch mode.
- **`npm run eject`** — Ejects Create React App configuration (irreversible).
