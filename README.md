# IMGResizer

Photo and signature editor exported from published version 15. The single-page app runs entirely in the browser. No account, API keys, backend, database service or third-party npm packages are required.

## Run in VS Code

1. Extract the ZIP and open the IMGResizer folder containing package.json in VS Code.
2. Install Node.js 22 or 24 LTS with npm if needed.
3. Open Terminal → New Terminal and run `npm start`.
4. Open http://127.0.0.1:4175/ in your browser. Press Ctrl+C to stop the server.

You can also run `npm run dev`. No npm install step is required. Use the local URL instead of opening index.html directly so offline support works. To change ports in PowerShell, run `$env:PORT=4200` before starting.

## Source layout

- public/index.html contains the single page, editor markup, base styles, search metadata, guide, FAQ and footer.
- public/app.js handles uploads, crop and rotation, resizing, presets, linked units, JPEG encoding, download validation and recent downloads.
- public/appearance.css and public/guide.css style the interface and guide. The original alternate editor.css and sample assets are included for completeness.
- public/offline.js, public/sw.js and public/manifest.webmanifest handle theme preferences, installation and offline caching.
- public/fonts contains the two local fonts and their licenses. App icons, favicons, sharing images and sample images are in public.
- scripts contains the local server, checks and static build script.

## Deploy

Use the folder containing package.json as your repository root. Both deployment configurations use `npm run build` and publish only the generated dist directory. Host the app at the root of a domain. No build artifacts or private hosting identifiers are bundled.

**Netlify** — Import the repository as a new project. Netlify reads netlify.toml. Confirm the build command and publish directory above, then deploy. For manual drag-and-drop deployment, build locally with SITE_URL set and upload the generated dist folder.

**Vercel** — Import the repository, choose Other as the framework if prompted, and deploy. vercel.json selects the build and output directory.

**Domain and SEO** — Set SITE_URL to your public origin, for example https://example.com, and redeploy when changing domains. Without this override, the build uses the Netlify site URL or Vercel production hostname when provided, then the original live URL as a fallback. Check the canonical tag, social image links, robots.txt and sitemap.xml after deploying. The original author link remains in the footer.

## Checks and offline use

Run `npm test` for JavaScript syntax and asset checks. Run `npm run build` and then `npm run preview` to serve the production output. Each build refreshes the offline cache version. Edit the files in public, as the build copies them to dist.

Open the app once online over HTTPS or localhost. Use Install IMGResizer in the footer to check offline readiness. The latest six exported JPEGs may persist in this browser through IndexedDB. Clear all removes these local history entries. An upload is required to download an image. Use a separate browser profile when testing private photos on a shared computer.

For a quick manual check, click Download before uploading to see the toast, then upload a photo, switch the units to pixels, download the resized JPEG and try Download again after a refresh.
