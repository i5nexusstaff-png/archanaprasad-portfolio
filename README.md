# Archana Prasad: portfolio

A simple one-page portfolio for Archana Prasad, Managing Director of SASA Digitals, SASA Party Hall and SASA Events (coming soon).

Plain HTML, CSS and a little JavaScript. There is no build step.

## Files

| Path | What it is |
|---|---|
| `site/index.html` | All the page content: text, links, phone number, email |
| `site/styles.css` | Colours, font (Mona Sans) and layout. Colours are at the top under `:root` |
| `site/main.js` | Intro, studio light, button animations, the page-turning book (large screens), ribbon, scroll-linked sections, service tabs, menu and the Quick overview slideshow (its slides are the `SLIDES` list) |
| `site/media/` | Photos and logos. `share-card.jpg` is the picture shown when the link is shared |
| `source/` | The original photo (not published) |
| `wrangler.jsonc` | Tells Cloudflare to publish the `site` folder |

## Common edits

- **Phone / WhatsApp:** search `index.html` for `6382647949` (links) and `63826 47949` (shown text).
- **Email:** search for `sasapartyhallofficial@gmail.com`.
- **SASA Events goes live:** in `index.html`, find the `SASA Events` panel (`id="season-2"`) and replace the "coming soon" card with a service list, the same as the other two ventures. Also update its arch in the SASA Group section (search for `class="arch"`, the third one) and the `SASA Events` slide in `SLIDES` in `main.js`.
- **See the intro again:** it plays once per browser tab. Use "Replay intro" at the bottom of the page, or open the site in a new tab.
- **Change a photo:** save it under a new file name and update the name in `index.html`. Visitors' browsers keep old photos for 30 days.

## Preview on your computer

```
python -m http.server 5180 --directory site
```

Then open http://localhost:5180.

## Publish on Cloudflare

1. Push this folder to its own GitHub repository.
2. In Cloudflare, go to **Workers & Pages → Create → Import a repository** and pick that repository.
3. Project name: `archanaprasad-portfolio` (it must match `name` in `wrangler.jsonc`).
4. Build command: leave empty. Deploy command: `npx wrangler deploy`.
5. The site will be at `https://archanaprasad-portfolio.<your-subdomain>.workers.dev`. If that address is different, update the `canonical`, `og:url` and `og:image` addresses at the top of `site/index.html`.
