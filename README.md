# Sebastian Pasker — Portfolio

Static portfolio for Sebastian Pasker, focused on backend engineering, Linux automation and geospatial/WebGIS work.

**Live:** https://sebaspasker.github.io/

## Stack

- Plain HTML, CSS and JavaScript
- No framework, dependency install or build step
- Archivo loaded from Google Fonts

## Features

- Bilingual EN/ES interface with `localStorage` persistence
- Light/dark theme with saved preference and system color-scheme detection
- Project screenshot lightbox
- Keyboard-accessible navigation and gallery controls
- SEO, Open Graph metadata, sitemap and robots file

## Structure

```text
.
├── index.html
├── styles.css
├── script.js
├── favicon.svg
├── 404.html
├── robots.txt
├── sitemap.xml
├── .nojekyll
└── imgs/
    ├── og.png
    └── *.webp
```

## Serve locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000/.

## Image optimization

Project images are stored as `.webp`. Optimize source images with ImageMagick:

```sh
magick IN -resize 1600x1600\> -strip -quality 80 OUT.webp
```

## License

MIT
