# Archana Prasad: portfolio

A simple one-page portfolio for Archana Prasad, Managing Director of SASA Digitals, SASA Party Hall and SASA Events (coming soon).

Plain HTML, CSS and a little JavaScript. There is no build step.

## Files

| Path | What it is |
|---|---|
| `site/index.html` | All the page content: text, links, phone number, email |
| `site/styles.css` | Colours, fonts and layout. Colours are at the top under `:root` |
| `site/main.js` | Welcome screen, hero parallax, venture tabs, the Quick Overview slideshow (its slides are the `SLIDES` list) and scroll reveals |
| `site/media/` | Photo and logos |
| `source/` | The original photo (not published) |
| `wrangler.jsonc` | Tells Cloudflare to publish the `site` folder |

## Common edits

- **Phone / WhatsApp:** search `index.html` for `6382647949` (links) and `63826 47949` (shown text).
- **Email:** search for `sasapartyhallofficial@gmail.com`.
- **SASA Events goes live:** in `index.html`, find the `SASA Events` panel (`id="season-2"`) and replace the "Launching soon" card with service cards and a link, the same as the other two ventures. Also update the `SASA Events` slide in `SLIDES` in `main.js`.
- **See the welcome screen again:** it plays once per browser tab. Use "Replay welcome screen" at the bottom of the page, or open the site in a new tab.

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
