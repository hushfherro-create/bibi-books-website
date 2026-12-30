# BIBI books website

Author website for **BIBI**, the pen name of **Habeeb Adesola**, a Nigerian ebook author based in Akure. The books are sold on Selar.

Built with Grok.

**Live site:** the published URL will be added here once the site is live.

**Source:** [github.com/hushfherro-create/bibi-books-website](https://github.com/hushfherro-create/bibi-books-website)

## What the site is

This is a fast, mobile-first author site. Readers get a short introduction in BIBI’s older-brother voice, browse the real Selar catalog, open a book page, and buy on Selar.

The site does not invent titles, prices, covers, or reviews. Catalog facts were taken from the public store at [selar.com/m/habeeb-adesola1](https://selar.com/m/habeeb-adesola1) on 30 December 2026.

Taglines used on the site:

- Honest books for real life
- Unfiltered books on life, love & work

Pages and sections:

- Hero with an author introduction
- Book grid with covers and Buy on Selar buttons
- Individual book pages with the description, who the book is for, and a buy button
- Earn as an affiliate, with a link to the Selar store
- About BIBI
- Contact links from the public Selar store
- A French note for francophone readers, plus the French edition *Au-delà du travail acharné*

## Screenshots

![Mobile homepage](docs/screenshots/home-mobile.png)

![Desktop homepage](docs/screenshots/home-desktop.png)

![Mobile book page](docs/screenshots/book-mobile.png)

## Run locally

You need Node.js 18 or newer.

```bash
npm run build
npm start
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173).

`npm run check` confirms that every book in the data file has a cover and a built page.

## How to add a new book

1. Copy the Selar product link, title, description, price, and cover from the public listing. Do not guess.
2. Save a WebP cover in `covers/`, for example `covers/new-book.webp`.
3. Add one object to the `books` array in [`data/books.json`](data/books.json).
4. If a fact is missing, leave a clear TODO in [`data/site.json`](data/site.json) instead of filling it in.
5. Run `npm run build`.

Site-wide copy, contact links, and the French note live in `data/site.json`.

## Tech stack

- Static HTML generated from JSON
- Plain CSS, mobile first
- A little JavaScript for the menu and book filters
- Node.js only for the build and local server
- Self-hosted fonts and WebP covers

No framework, no database, and no email backend.

## Licence

The site code is under the [MIT License](LICENSE). Book titles, descriptions, and cover art belong to Habeeb Adesola.
