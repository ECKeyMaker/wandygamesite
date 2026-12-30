# Wandy: game website

A one-page landing site for **Wandy**, built with [Astro](https://astro.build) and hosted on **Cloudflare Pages**.

The hero has a full-screen gameplay video background. Below it are About, Features (with looping clips), a Gameplay trailer, Screenshots, and an email signup with "Coming soon" store badges.

> The hero video and logo are real. The feature clips, trailer and screenshots are still **placeholders** (colour gradients). Swap them for real footage before launch (see below).
>
> The original hero video is kept in `source-assets/`. That folder is not deployed.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4321  (fast; the email form won't work here)
npm run cf:dev     # http://localhost:8788  (runs on Cloudflare's runtime, so the signup form works)
```

## Edit text and links

All copy, links and media paths are in **[src/content/site.ts](src/content/site.ts)**. Search for `TODO`.

- Brand colours and fonts are set in [src/styles/global.css](src/styles/global.css) (`:root` variables). The colours were sampled from the logo and the hero video.
- The logo (`public/images/wandy-logo-*`) appears in the header, the hero and the footer through [src/components/Wordmark.astro](src/components/Wordmark.astro). To update it, replace those files and keep the same names and sizes.
- `public/images/og-image.png` (1200×630) is the preview image that appears when the link is shared. It shows the logo and the wizard.
- The browser-tab icons (`public/favicon.ico`, `favicon-96.png` and `apple-touch-icon.png`) are cropped from the logo's W.

## Add your gameplay videos

Install ffmpeg (`brew install ffmpeg`), then run each recording through the compress script:

```bash
#                          input              name       mode   start     seconds
scripts/compress-video.sh  ~/Desktop/rec.mov  hero       loop   00:00:05  12
scripts/compress-video.sh  ~/Desktop/rec.mov  feature-1  loop   00:01:10  8
scripts/compress-video.sh  ~/Desktop/rec.mov  feature-2  loop   00:02:00  8
scripts/compress-video.sh  ~/Desktop/rec.mov  feature-3  loop   00:03:30  8
scripts/compress-video.sh  ~/Desktop/trailer.mov trailer trailer
```

Each run writes `public/videos/<name>.mp4`, `.webm` and `.jpg` (the poster frame).

**Replacing a video by hand?** The `.mp4` is the only file that's required, and browsers use it first. If you swap in a new `.mp4` yourself, **regenerate or delete the `.webm` and `.jpg` of the same name**. Otherwise the poster still image will show the old video.

**Keep a `.webm` for videos with sound (the trailer).** Some browsers, such as VS Code's built-in browser, can show H.264 video but can't play AAC audio. The site tells those browsers the MP4's exact codecs, so they switch to the `.webm` (VP9 + Opus) and play with sound. The `trailer` mode of the compress script creates both files.

You don't need to rename files to get around browser caching. Every build adds a fingerprint of each file's contents to its URL (`hero.mp4?v=…`), so visitors always get the new version.

- **loop** removes the audio and scales the video to 720p. For detailed art, add `CRF=23` before the command for higher quality (the hero uses this).
- The hero video is set up for footage on a **black background**. The page blends the black away, so the character floats over the page with no visible edges.
- Use **loop** for the hero and feature clips. Aim for 8–15 seconds so each file stays at a few MB.
- **trailer** keeps the audio and scales to 1080p. Nothing downloads until the visitor presses play.
- Cloudflare Pages rejects any file over **25 MB**, and the script warns you if a file gets too big.
- The placeholders are portrait phone footage. If your trailer is landscape (16:9), set `trailer.aspect: 'landscape'` in `site.ts`.
- Tips: record at 60 fps on the device and let the script bring it down to 30 fps. Pick hero moments that loop cleanly and show lots of movement.

To add screenshots, put portrait images at `public/images/screenshot-1.jpg` to `screenshot-4.jpg`, or change the list in `site.ts`.

### How the videos behave

- **Desktop:** the hero video plays to the right of the logo, over a soft glow.
- **Phones:** the hero video plays across the top of the screen, with the logo and buttons below it.
- Feature clips only download when the visitor scrolls near them, and they only play while they are on screen.
- Visitors who have *reduced motion* or *data saver* turned on see the still poster instead. A pause button sits in the bottom-right corner of the hero.

## Deploy to Cloudflare Pages

1. Push this folder to a GitHub repository.
2. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages → Connect to Git** and choose the repository.
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
3. **Email signups.** Go to **Storage & Databases → KV → Create namespace** and name it `wandy-subscribers`. Then, in your Pages project, open **Settings → Bindings → Add → KV namespace**. Set the variable name to `SUBSCRIBERS` and pick the namespace. Redeploy.
4. **Custom domain.** In the Pages project, open **Custom domains** and add `wandygame.com` (or your own domain). Then update `url` in `site.ts`.

After that, every push to `main` deploys the site automatically.

### Optional: bot protection with Turnstile

Cloudflare Turnstile is free and blocks fake signups.

1. In the dashboard, go to **Turnstile → Add widget** and add your domain.
2. Paste the **site key** into `signup.turnstileSiteKey` in `site.ts`.
3. In the Pages project, add the **secret key** as an environment variable named `TURNSTILE_SECRET` (**Settings → Variables and Secrets**).

### See who signed up

Go to **Storage & Databases → KV → wandy-subscribers** in the dashboard. Or run this command:

```bash
npx wrangler kv key list --namespace-id <your-namespace-id> --remote
```

To send signups to Mailchimp, Buttondown or another email service instead, edit [functions/api/subscribe.ts](functions/api/subscribe.ts).

## At launch

- Put the real store URLs in `stores.appStore` and `stores.googlePlay` in `site.ts`. The "Coming soon" badges then become live links.
- Apple and Google require their **official** badge artwork. Before launch, download it from the [App Store marketing guidelines](https://developer.apple.com/app-store/marketing/guidelines/) and the [Google Play badge generator](https://play.google.com/intl/en_us/badges/), then use it in [src/components/Signup.astro](src/components/Signup.astro).
- Update `status` in `site.ts` (for example, "Out now on iOS & Android").

## Project layout

```
src/content/site.ts          all text, links and media paths
src/components/              Hero, About, Features, Trailer, Gallery, Signup, Footer…
src/styles/global.css        colours, fonts and shared styles
public/videos, public/images media files
public/_headers              Cloudflare cache and security headers
functions/api/subscribe.ts   email-signup endpoint (a Cloudflare Pages Function)
scripts/compress-video.sh    turns raw recordings into web-ready video files
```
