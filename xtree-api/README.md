# xtree-api

Backend for the guestbook (messages and replies), private feedback form and admin view of the
Chinese Christmas tree at https://xylabai.com/christmas-tree/chinese.html. It runs as a
Cloudflare Pages project with one Pages Function and a D1 database.

- `functions/api/xtree/[[path]].js`: `GET/POST /api/xtree/comments`, `POST /api/xtree/feedback`, `POST /api/xtree/admin`
- `functions/s.js`: `GET /s?to=&from=&msg=&c=`, the share address. Its page title and og/twitter title read <sender>送<recipient>一个圣诞🎄祝福 (送你… without a recipient), `msg` is the sender's own blessing for the letter (up to 120 characters, 6 lines) so WeChat shows a named card, then it opens the tree at https://xylabai.com/christmas-tree/chinese.html with both names (`&hold=1` keeps the sender on it to forward from WeChat's ⋯ menu in links made before Dec 23). A sender coming from the tree's share form in WeChat (marked by a short-lived `xshare` cookie, never in the address) stays on the page and sees an arrow to WeChat's ⋯ menu and a preview of the card; the card picture is the square `card-thumb.jpg`. Names are cleaned, limited to 20 characters, escaped and not stored.
- `functions/c/[id].js`: `GET /c/<id>`, the short address in a greeting card's QR code; answers like `/s` with the saved names and blessing
- `functions/e/` with `lib/english.js`: the English edition's own share links, separate from the Chinese ones. `GET /e?to=&from=&msg=&c=` shows an English preview card with both names and opens https://xylabai.com/christmas-tree/english.html; `GET /e/<id>` still opens the few greeting cards made on that page earlier
- `public/`: a placeholder page (Pages needs an output folder)

## Cloudflare Pages settings

| Setting | Value |
|---|---|
| Repository | `sunny-xia-ada/claude` |
| Production branch | `claude/project-thread-sr0r8n` |
| Framework preset | None |
| Build command | *(empty)* |
| Build output directory | `public` |
| Root directory | `xtree-api` |
| D1 binding | variable name `DB`, database `xtree` (tables are created on first request) |
| Secret | `ADMIN_PASSWORD` (the password for `guestbook-admin.html`) |
| Custom domain | `tree.xylabai.com`, a CNAME at the DNS provider pointing to the project's `*.pages.dev` address |

Bindings and secrets take effect on the next deployment, so redeploy after adding them.
Requests are accepted from https://xylabai.com (CORS). Only a salted hash of the visitor's IP
is stored, to enforce a 15-second cooldown between posts.
