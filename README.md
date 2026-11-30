# MetaSniper

An interactive website for an NFT sniping and minting tool, built with Vue 3, TypeScript, SCSS and GSAP.

**Live demo:** https://metasnipers.oleksiireznichenko.com

I worked on the frontend of this commercial project in 2023, implementing multiple pages, responsive layouts and complex scroll-driven animations. One of the more challenging parts was coordinating a long GSAP timeline where the hero character transitions into an NFT card before the scene moves between a tablet, a robot and two laptops.

I've recently restored the project for my portfolio, rebuilding missing components from the original Figma design, improving animation handling and adding simulated token functionality.

## Tech stack

- Vue 3
- TypeScript
- SCSS
- GSAP and ScrollTrigger
- SmoothScroll
- Pinia
- Vue Router
- Vite

## Features

- Interactive landing page with scroll-driven animations and pinned sections
- Animated character, NFT cards and device illustrations
- Smooth page transitions and custom preloader
- Responsive layouts and animation handling
- Automatically scrolling results carousel with playback controls
- Interactive FAQ accordion
- Simulated wallet connection, token purchases and renewals
- Local persistence of demo wallet and token data
- Automated tests for simulated transactions and state management

## Explore the demo

Visit the **Mint Token** page and click **Get a token** to connect a demo wallet. You can confirm or reject a purchase, view your token's expiration date and renew it afterwards. Demo wallet and token data are saved locally in your browser.

**Note:** This is a frontend demonstration, not an active NFT trading platform. Wallets, transactions, prices and trading results are simulated or illustrative. No real wallet connections or payments are involved.

## Running locally

You'll need Node.js 18 or newer and Yarn Classic (1.x) installed.

```bash
yarn install --frozen-lockfile
yarn dev
```

Open http://localhost:5173 in your browser.

To run the included tests and TypeScript checks:

```bash
yarn test
yarn type-check
```

To create and preview a production build:

```bash
yarn build
yarn preview
```

The production files are generated in the `dist/` directory. The project is configured for static hosting on Cloudflare Pages.

## Project status

This is an older client frontend project that I've restored with AI-assisted development. The surviving original pages and animation logic were preserved, while missing components and styles were reconstructed from the original design.

The original external services are no longer available. The restored version focuses on showcasing my frontend work, particularly complex GSAP animations, interactive interfaces and responsive development.

Some small text retains the original design's contrast limitations. Browser testing has focused on Chromium-based browsers.