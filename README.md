# MAV&CO studio portfolio

## Run locally

Use Node.js 22.12+ or 24. Run these commands from the extracted project directory.

```sh
npm ci
npm run dev
```

Open the URL that Vite prints. Run `npm test` for the mock server tests, `npm run build` for the type check and production bundle, and `npm run preview` to serve the generated dist folder locally.

## Content and artwork

- The studio, projects, reviews and contacts are in src/data/content.ts. Confirm the availability line in src/main.tsx, review quotes and contact details before a public launch.
- The digital stack in public/stack.webp is an original generated illustration. The project covers are illustrations in src/components/Work.tsx. Replace them with actual project captures if desired.
- The fonts are served locally via Fontsource. Technology glyphs come from Simple Icons. The app uses Lucide icons.
- The draft assumes the original mavandco.vercel.app hostname in public/robots.txt and public/sitemap.xml. Update both if you change domains. Keep the Google verification file only for your own verified domain.

## Deployment

Deploy the source folder to Vercel with the Vite preset, build command `npm run build` and output folder `dist`. The included vercel.json handles page refreshes. On static hosts, serve dist with SPA fallback to index.html. The static version uses a local FAQ assistant and prepares email or WhatsApp drafts. The visitor reviews and sends those messages in their chosen app.

### Optional server features on Vercel

1. Revoke any previously exposed Groq key. Add a fresh GROQ_API_KEY in Vercel project settings to enable api/chat.js. If the provider is offline the guide falls back to local responses. Update the model or studio facts there as needed.
2. Follow docs/apps-script/Code.gs to set up your form destination. Set GOOGLE_SCRIPT_URL on Vercel to the resulting deployment URL to enable api/enquiry.js. A successful response requires an explicit acknowledgement from Apps Script.
3. Keep both settings server-only. Never prefix them with VITE_ or put credentials in Git. Redeploy after changes so Vite sees the enabled features. Vercel Analytics loads only on Vercel production builds.
4. Before making the integrations public, configure rate limits for /api/chat and /api/enquiry at the host, set spending alerts and test with a controlled message. The included tests simulate provider responses and never send mail or use provider credentials.
