# MBlog

Personal blog built with [Hugo](https://gohugo.io/) and
[chirpy-hugo](https://github.com/cpalau/chirpy-hugo), a Hugo port of the
Chirpy theme. Deployed to GitHub Pages.

## Requirements

- Hugo 0.150 or newer (extended recommended)
- Git (for `enableGitInfo` / last-modified dates)

The theme ships precompiled CSS and vendor assets, so Dart Sass and Node are
not needed to build the site.

## Local development

```bash
hugo server -D
```

Production build:

```bash
hugo --gc --minify
```

## Content

- Posts: `content/posts/`
- About: `content/about.md`
- Archives: `content/archives.md`
- Avatar and site images: `static/assets/img/`
- Post images: `static/assets/img/posts/` (or `static/posts/`)

Post front matter uses Chirpy-compatible fields: `title`, `date`, `slug`,
`categories`, `tags`, `description`, `math`, `comments`, `pin`,
`media_subpath`, `draft`.

## Deployment

Push to `main`; `.github/workflows/pages-deploy.yml` builds the site with
Hugo and deploys `public/` to GitHub Pages. Pull requests run
`.github/workflows/ci.yml`, which builds the site but does not deploy.

## Writing with Obsidian + GitHub Desktop

Open the repository root as an Obsidian vault:

```text
F:\Program\Repos\Homepage\Nimbus2024.github.io
```

Obsidian settings:

- **Files & Links → Default location for new attachments**:
  `In the folder specified below` → `static/assets/img/posts`
- **New link format**: `Absolute path in vault`
- **Use [[Wikilinks]]**: off
- **Templates → Template folder location**: `templates`
- **Excluded files**: `themes/`, `public/`, `resources/`, `.github/`,
  `README.md`, `static/assets/lib/`

Create a note in `content/posts/`, apply `templates/post.md`, and set the
title, slug, date, categories, and tags. Pasted or dropped images are saved in
`static/assets/img/posts/` and Obsidian inserts a link such as
`static/assets/img/posts/foo.png`. The site's
`layouts/_markup/render-image.html` rewrites that to `/assets/img/posts/foo.png`
during the Hugo build, so images work both from Obsidian and Pages CMS.

Optional Obsidian community plugins such as **Paste Image As** or **Custom
Attachment Location** can rename pasted files and compress them to WebP/JPEG.

Publishing public posts without GitHub Desktop: double-click `publish.cmd`.
It stages only `content/posts/` and `static/assets/img/posts/` (plus
`static/posts/` if present), commits with the message `Update posts`, and
pushes to `origin`. Posts with `draft: true` are committed but stay out of
the built site until the flag is turned off. If the push fails, open GitHub
Desktop and click **Push origin**.

GitHub Desktop:

1. Install GitHub Desktop and sign in with GitHub.
2. **Add Existing Repository** → select the repository root above.
3. Before writing, click **Fetch origin → Pull origin**.
4. After editing, review **Changes**, write a summary, **Commit to main**,
   then **Push origin**. GitHub Actions rebuilds and deploys the site.

Do not edit the same post in Obsidian and Pages CMS at the same time. Pull in
GitHub Desktop before starting a local edit.

For a local Hugo preview, install Hugo 0.170.1 or newer on Windows and add it
to `PATH`, then run `preview.cmd` and open <http://localhost:1313>.

## Optional: Pages CMS (quick edits)

This repository also includes `.pages.yml` for
[Pages CMS](https://pagescms.org/). It edits `content/posts/`,
`content/about.md`, and `content/archives.md` directly in the GitHub
repository and uploads images to `static/assets/img/posts/`.

1. Open <https://app.pagescms.org> and sign in with GitHub.
2. Install the Pages CMS GitHub App on this repository only.
3. Open the repository in Pages CMS and start writing.
4. Saving creates a commit; GitHub Actions rebuilds and deploys the site.

Notes:

- `slug` becomes the filename (`content/posts/<slug>.md`) and therefore the
  URL (`/posts/<slug>/`). Avoid changing it after publishing.
- `draft: true` keeps a post out of the build until you turn it off.
- Use the rich-text Source mode for complex Markdown or LaTeX.
- Pages CMS writes dates with a fixed `+08:00` offset. A post dated in the
  future is excluded by Hugo until that time and the next build.
- Compress images and strip EXIF/GPS metadata before uploading; Pages CMS
  uploads the original file.

## Private password-protected posts

The public site includes a password-protected entry at `/private/`. Only the
encrypted bundle `static/private/data.enc.json` is committed; the private
Markdown source is not.

1. Keep private notes in the private Obsidian vault at
   `F:\Program\Repos\PrivateNotes` (or a gitignored `private-src/` folder).
   The vault has a ready template at `templates/private-post.md` and a
   Chinese workflow guide at `README.md`; enable the **Templates** core
   plugin and set its folder to `templates`.
2. Double-click `private-publish.cmd`; the source path is hardcoded to
   `F:\Program\Repos\PrivateNotes`. To use another folder, run:

   ```bash
   node tools/private-encrypt.mjs "F:\path\to\PrivateNotes"
   ```

   with no argument it uses `private-src/`.
3. Enter a password twice. The script writes `static/private/data.enc.json`.
4. `private-publish.cmd` then stages only that file, commits it as
   `Update private posts`, and pushes to `origin`. If the push fails, open
   GitHub Desktop and click **Push origin**.
5. Open <https://nimbus2024.github.io/private/> and enter the password.

Notes:

- Supported front matter: `title`, `date`, `description`, `tags`,
  `categories`. Missing title/date fall back to the filename and mtime.
- The private template (`templates/private-post.md`) creates title, date
  `+08:00`, description, `tags: [private]`, and `categories: [Notes]`.
- Images referenced from private Markdown or Obsidian wikilinks are embedded
  into the encrypted bundle (up to 5 MB each).
- The private vault's `templates/` directory, root `README.md`, and Markdown
  under `attachments/` are not published as posts.
- The password is never stored in the repository, and there is no recovery.
  Rerun `private-publish.cmd` with a new password to replace the bundle.
- This is client-side encryption: it is good for casual privacy, but anyone
  can download the ciphertext and try offline password guesses. Use a strong
  password; for real access control use Cloudflare Access or similar.
- The page uses `noindex`, is not in the sitemap, and the sidebar link can be
  removed from `config/_default/menus.toml` if you want it unlisted.

## Dependency updates

`.github/dependabot.yml` checks GitHub Actions weekly and the theme submodule
monthly. Review and merge those pull requests manually.

## License

- Site content: CC BY 4.0
- Theme: Chirpy Hugo, MIT
