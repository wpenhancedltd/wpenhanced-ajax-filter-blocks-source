# WPEnhanced Ajax Filter Blocks — public source

This repository holds the **human-readable JavaScript/CSS sources and build configuration** for [**WPEnhanced Ajax Filter Blocks**](https://wordpress.org/plugins/wpenhanced-ajax-filter-blocks/) (WordPress.org). The plugin zip intentionally ships **compiled** assets (`*.min.js`, `blocks/build/`, `includes/settings/dist/`); this repo is the place to **review, study, or rebuild** those assets.

**Maintainers:** after changing sources in your private plugin checkout, copy the paths below into this repo and push so the readme link on WordPress.org stays accurate.

---

## What to copy (from canonical `divi-ajax-filter` checkout)

Use the **repository root** of your internal **Divi Ajax Filter** plugin checkout (`divi-ajax-filter`) as `SOURCE`. The **root of this repo** is `DEST` (this folder).

### Root webpack bundle (`js/*.min.js`, etc.)

| Copy into this repo | From `SOURCE` |
|---------------------|----------------|
| `package.json` | `package.json` |
| `package-lock.json` | `package-lock.json` |
| `webpack.config.js` | `webpack.config.js` |
| `src/` (entire directory) | `src/` |

### Gutenberg blocks (free — `blocks/build/`)

| Copy into this repo | From `SOURCE` |
|---------------------|----------------|
| `blocks/package.json` | `blocks/package.json` |
| `blocks/package-lock.json` | `blocks/package-lock.json` |
| `blocks/src/` (entire directory) | `blocks/src/` |

### Settings admin UI (`includes/settings/dist/`)

| Copy into this repo | From `SOURCE` |
|---------------------|----------------|
| `includes/settings/package.json` | `includes/settings/package.json` |
| `includes/settings/package-lock.json` | `includes/settings/package-lock.json` |
| `includes/settings/vite.config.js` | `includes/settings/vite.config.js` |
| `includes/settings/vite.plugin.config.js` | `includes/settings/vite.plugin.config.js` |
| `includes/settings/tailwind.config.js` | `includes/settings/tailwind.config.js` |
| `includes/settings/postcss.config.js` | `includes/settings/postcss.config.js` |
| `includes/settings/src/` (entire directory) | `includes/settings/src/` |

### Gutenberg blocks (Pro — optional, for Pro builds)

If you publish Pro artifacts from the same tree:

| Copy into this repo | From `SOURCE` |
|---------------------|----------------|
| `blocks-pro/package.json` | `blocks-pro/package.json` |
| `blocks-pro/package-lock.json` | `blocks-pro/package-lock.json` |
| `blocks-pro/src/` (entire directory) | `blocks-pro/src/` |

### Example (Bash, from your machine)

Adjust `SOURCE` to your local `divi-ajax-filter` path and `DEST` to this repo’s root.

```bash
SOURCE="/path/to/divi-ajax-filter"
DEST="/path/to/wpenhanced-ajax-filter-blocks-source"

# Root + webpack
cp "$SOURCE/package.json" "$SOURCE/package-lock.json" "$SOURCE/webpack.config.js" "$DEST/"
rsync -a --delete "$SOURCE/src/" "$DEST/src/"

# Blocks (free)
mkdir -p "$DEST/blocks"
cp "$SOURCE/blocks/package.json" "$SOURCE/blocks/package-lock.json" "$DEST/blocks/"
rsync -a --delete "$SOURCE/blocks/src/" "$DEST/blocks/src/"

# Settings UI
mkdir -p "$DEST/includes/settings"
cp "$SOURCE/includes/settings/package.json" "$SOURCE/includes/settings/package-lock.json" "$DEST/includes/settings/"
cp "$SOURCE/includes/settings/vite.config.js" "$SOURCE/includes/settings/vite.plugin.config.js" \
   "$SOURCE/includes/settings/tailwind.config.js" "$SOURCE/includes/settings/postcss.config.js" "$DEST/includes/settings/"
rsync -a --delete "$SOURCE/includes/settings/src/" "$DEST/includes/settings/src/"

# Optional: Pro blocks
# mkdir -p "$DEST/blocks-pro"
# cp "$SOURCE/blocks-pro/package.json" "$SOURCE/blocks-pro/package-lock.json" "$DEST/blocks-pro/"
# rsync -a --delete "$SOURCE/blocks-pro/src/" "$DEST/blocks-pro/src/"
```

Do **not** commit `node_modules/`. Add them to `.gitignore` if needed.

---

## Build (regenerate compiled assets)

Requires [Node.js](https://nodejs.org/) (LTS **v18** or **v20**).

This repository is **not** a full WordPress plugin tree. Webpack is configured to emit **`js/`** and **`css/` at the root of this repo** when you run the steps below. Copy those folders (plus `blocks/build/` and `includes/settings/dist/`) into your full `divi-ajax-filter` checkout when you need to align compiled files with the private plugin.

**Do not** run `npm run build` or `npm start` at the repo root here — those scripts point at `divi-scripts` / `dev/` paths that exist only in the full plugin project. Only the commands below apply to this slim tree.

From **this repository root**:

1. `npm install` then **`npm run build:assets`** — webpack → writes `./js/*.min.js` and related CSS outputs under `./css/` (see `webpack.config.js`).
2. `cd blocks && npm install && npm run build` — `@wordpress/scripts` → `./blocks/build/`.
3. `cd includes/settings && npm install && npm run build` — Vite → `./includes/settings/dist/`.

Use **Node 20** for root + blocks and **Node 18** for `includes/settings` if you mirror CI (`divi-ajax-filter/.github/workflows/package-blocks-free.yaml`).

`.gitignore` excludes `node_modules/` and typical build output folders so they are not committed by mistake.

---

## License

Source in this repository is released under the **GPLv2 (or later)**, in line with the WordPress plugin distribution.
