# CMS publish to GitHub

Admins sign into `/admin` with `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
They do **not** need a GitHub account.

On **Publish**, the server writes `content/catalog.json` and any new files under `public/assets/`, then commits them to GitHub with a **GitHub App**. Your host (Vercel/Railway) deploys that commit.

## Flow

1. Admin edits homepage, categories, products, FAQs, or uploads images in `/admin`.
2. Uploads are saved under `public/assets/` and referenced in the catalog JSON.
3. Publish calls `PUT /api/catalog` → save file → GitHub App commit on `GITHUB_PUBLISH_BRANCH`.
4. Deployment picks up the commit; live pages refresh via revalidation when available.

## GitHub App setup

1. GitHub → Settings → Developer settings → GitHub Apps → New GitHub App.
2. Permissions: **Repository permissions → Contents: Read and write**.
3. Install the app on `GITHUB_REPO`.
4. Copy App ID, Installation ID, and generate a private key (PEM).
5. Set env vars from `.env.example`:
   - `GITHUB_APP_ID`
   - `GITHUB_APP_INSTALLATION_ID`
   - `GITHUB_APP_PRIVATE_KEY` (PEM; use `\n` for newlines in one line)
   - `GITHUB_REPO` (`owner/repo`)
   - `GITHUB_PUBLISH_BRANCH` (`main` by default)

Optional fallback: `GITHUB_TOKEN` with contents write (still server-side only).

## What the admin can manage

- Homepage SEO, hero copy, desktop/mobile hero images, industries copy + mobile banner image, FAQs
- Categories (copy, image, FAQs)
- Products (description, images, FAQs, specs)

Section order on the homepage stays fixed in code for now (no drag-reorder).
