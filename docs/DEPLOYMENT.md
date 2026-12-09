# Deployment (GitHub Pages)

```bash
cd apps/ielts && npm run deploy
```
Builds and copies the site into `<repo>/docs/` (keeping the `.md` documentation there), writes `.nojekyll` and `CNAME` = `ielts.skilldev.org`. Commit and push.

GitHub → Settings → Pages: branch `main`, folder `/docs`, custom domain `ielts.skilldev.org`, then Enforce HTTPS. DNS (Namecheap): CNAME `ielts` → `mahbub06ru4.github.io`.
