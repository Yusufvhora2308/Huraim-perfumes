# Huraim Perfumes — React + Vite

A mobile-first perfume catalogue with product search, category filters, sorting, wishlist, enquiry cart, fragrance finder and WhatsApp enquiry flow. No online payment gateway is included.

## Run locally
1. Install Node.js (LTS).
2. Extract this ZIP.
3. Open the project folder in terminal.
4. Run:
   ```bash
   npm install
   npm run dev
   ```
5. Open the local URL shown by Vite.

## Build
```bash
npm run build
npm run preview
```

## GitHub Pages deployment
1. Create a GitHub repository, for example `huraim-perfumes`.
2. Update `package.json` and add this field at the top level:
   ```json
   "homepage": "https://YOUR-GITHUB-USERNAME.github.io/huraim-perfumes"
   ```
3. In `vite.config.js`, change `base: './'` to:
   ```js
   base: '/huraim-perfumes/'
   ```
4. Run:
   ```bash
   npm install
   npm run deploy
   ```
5. In GitHub repository Settings → Pages, select the `gh-pages` branch if required.

For a custom repository name, use that exact name in the Vite `base` path.

## Important before publishing
- `src/data/products.js` currently contains demonstration product names, prices, sizes and sample fragrance images. Replace these with your verified product catalogue and authorized product images before going live.
- Confirm all selling prices, stock and delivery terms directly with your business.
- WhatsApp enquiries go to **+91 63537 18017**.
- Email: **huraimperfumebarodawala@gmail.com**
- Map: https://maps.app.goo.gl/Hx2hHsFuie2cs3J2A
- Product images are loaded from Unsplash URLs as starter visuals; use your authorized Huraim product images for the final store.

## Features
- Responsive home, collection, story and contact sections
- Search, categories, price filter and sorting
- Product details modal and fragrance notes
- Cart with quantity controls and WhatsApp order-enquiry message
- Wishlist saved in localStorage
- Fragrance finder
- Floating WhatsApp contact action
- No checkout payment or payment gateway
