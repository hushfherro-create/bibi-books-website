import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const site = JSON.parse(await readFile(path.join(root, "data/site.json"), "utf8"));
const catalog = JSON.parse(await readFile(path.join(root, "data/books.json"), "utf8"));
const books = catalog.books;

const categories = [
  { id: "all", label: "All books" },
  { id: "love", label: "Love & self-worth" },
  { id: "work", label: "Work & career" },
  { id: "money", label: "Money" },
  { id: "life", label: "Life" }
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function bookPath(book) {
  return `/books/${book.slug}/`;
}

function priceHtml(book) {
  const compare = book.compareAtDisplay
    ? `<span class="compare">${escapeHtml(book.compareAtDisplay)}</span>`
    : "";
  return `<div class="price-row"><span class="price">${escapeHtml(book.priceDisplay)}</span>${compare}</div>`;
}

function renderBody(blocks) {
  return blocks
    .map((block) => {
      if (block.type === "h") return `<h2>${escapeHtml(block.text)}</h2>`;
      if (block.type === "ul") {
        return `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
      }
      return `<p>${escapeHtml(block.text)}</p>`;
    })
    .join("\n");
}

function layout({ title, description, canonicalPath, lang = "en", body, current = "" }) {
  const nav = [
    ["/", "Home"],
    ["/#books", "Books"],
    ["/#affiliate", "Affiliate"],
    ["/#about", "About"],
    ["/#contact", "Contact"]
  ]
    .map(([href, label]) => {
      const currentAttr = current === href ? ' aria-current="page"' : "";
      return `<a href="${href}"${currentAttr}>${label}</a>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="author" content="BIBI, Habeeb Adesola">
  <link rel="canonical" href="${escapeHtml(canonicalPath)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Honest Books">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:locale" content="${lang === "fr" ? "fr_FR" : "en_NG"}">
  <meta property="og:image" content="/og.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Honest Books">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="/og.jpg">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/">
        <strong>BIBI</strong>
        <span>${escapeHtml(site.tagline)}</span>
      </a>
      <button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">
        <span></span>
      </button>
      <nav class="site-nav" id="site-nav" data-nav>
        ${nav}
      </nav>
    </div>
  </header>
  ${body}
  <footer class="site-footer">
    <div class="wrap">
      <p>BIBI is the pen name of ${escapeHtml(site.legalName)}. Books are sold on <a href="${escapeHtml(site.storeUrl)}">Selar</a>.</p>
      <p>${escapeHtml(site.location)} · ${escapeHtml(site.secondaryTagline)}</p>
    </div>
  </footer>
  <script src="/js/site.js" defer></script>
</body>
</html>
`;
}

function isSquareCover(book) {
  return Math.abs(book.coverWidth - book.coverHeight) < 40;
}

function bookCard(book, lang = "en") {
  const frameClass = isSquareCover(book) ? "cover-frame is-square" : "cover-frame";
  const buy = lang === "fr" ? "Acheter sur Selar" : "Buy on Selar";
  const details = lang === "fr" ? "Détails" : "Details";
  return `<article class="book-card" data-category="${escapeHtml(book.category)}">
    <a class="${frameClass}" href="${bookPath(book)}">
      <img src="${escapeHtml(book.cover)}" alt="Cover of ${escapeHtml(book.title)}" width="${book.coverWidth}" height="${book.coverHeight}" loading="lazy" decoding="async">
    </a>
    <div>
      <h3><a href="${bookPath(book)}">${escapeHtml(book.shortTitle)}</a></h3>
      <p>${escapeHtml(book.cardBlurb)}</p>
      ${priceHtml(book)}
      <div class="card-actions">
        <a class="btn btn-ink" href="${escapeHtml(book.selarUrl)}" rel="noopener noreferrer">${buy}</a>
        <a class="btn btn-outline" href="${bookPath(book)}">${details}</a>
      </div>
    </div>
  </article>`;
}

function homePage() {
  const featured = books.filter((book) => book.featured).slice(0, 2);
  const chips = categories
    .map(
      (category, index) =>
        `<button class="chip" type="button" data-filter="${category.id}" aria-pressed="${index === 0 ? "true" : "false"}">${escapeHtml(category.label)}</button>`
    )
    .join("");

  const body = `
  <main id="main">
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <p class="eyebrow">Nigerian ebook author · ${escapeHtml(site.location)}</p>
          <h1>BIBI writes <em>honest books</em> for real life.</h1>
          <p class="lede">I am BIBI, the pen name of ${escapeHtml(site.legalName)}. ${escapeHtml(site.storeBio)} If you want sugar-coating, this is the wrong shelf. If you want the truth from an older brother who cares enough to say it plainly, start with a book.</p>
          <div class="hero-actions">
            <a class="btn btn-gold" href="#books">See the books</a>
            <a class="btn btn-ghost" href="${escapeHtml(site.storeUrl)}" rel="noopener noreferrer">Open the Selar store</a>
          </div>
        </div>
        <div class="hero-covers">
          ${featured
            .map(
              (book) => `<a href="${bookPath(book)}"><img src="${escapeHtml(book.cover)}" alt="Cover of ${escapeHtml(book.title)}" width="${book.coverWidth}" height="${book.coverHeight}"></a>`
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="section" id="french">
      <div class="wrap french-note">
        <h2>${escapeHtml(site.frenchNote.title)}</h2>
        <p>${escapeHtml(site.frenchNote.body)}</p>
        <p><a href="/books/au-dela-du-travail-acharne/">Lire la page du livre en français</a></p>
      </div>
    </section>

    <section class="section" id="books">
      <div class="wrap">
        <div class="section-head">
          <p class="eyebrow">The shelf</p>
          <h2>Books by BIBI</h2>
          <p>${escapeHtml(site.secondaryTagline)}. Every title below is listed on the public Selar store. Reader ratings, when they appear, live on each Selar product page.</p>
        </div>
        <div class="filters" role="toolbar" aria-label="Filter books">${chips}</div>
        <div class="book-grid">
          ${books.map(bookCard).join("\n")}
        </div>
        <p class="price-note">${escapeHtml(site.priceNote)}</p>
      </div>
    </section>

    <section class="section section-dark" id="affiliate">
      <div class="wrap split">
        <div>
          <p class="eyebrow">Earn as an affiliate</p>
          <h2>Share a book. Earn when someone buys.</h2>
          <p class="lede">Selar affiliates earn a commission on sales they refer. You send someone to a BIBI book, they buy through your Selar link, and Selar pays the commission the merchant set for that sale.</p>
          <div class="hero-actions">
            <a class="btn btn-gold" href="${escapeHtml(site.storeUrl)}" rel="noopener noreferrer">Start from the Selar store</a>
            <a class="btn btn-ghost" href="${escapeHtml(site.affiliate.selarAffiliatesUrl)}" rel="noopener noreferrer">How Selar affiliates work</a>
          </div>
        </div>
        <div class="panel">
          <h3>How it works</h3>
          <ol class="steps">
            <li>Open the BIBI store on Selar and choose a book you actually believe in.</li>
            <li>Get an affiliate link from Selar. A merchant can add an affiliate and set a commission, or you can use Selar’s affiliate network.</li>
            <li>Share the link. When a reader buys through it, Selar records the sale and pays the commission.</li>
          </ol>
          <p class="muted">Commission rates are set on Selar and were not published on the public product pages, so this site does not guess a percentage. Read Selar’s own notes before you join: <a href="${escapeHtml(site.affiliate.selarHelpUrl)}">Selar affiliate help</a>.</p>
        </div>
      </div>
    </section>

    <section class="section" id="about">
      <div class="wrap split">
        <div class="about-copy">
          <p class="eyebrow">About BIBI</p>
          <h2>Real talk from your older brother.</h2>
          <p>BIBI is the pen name of ${escapeHtml(site.legalName)}, a Nigerian ebook author based in Akure. The books cover love, self-worth, money, career and everyday life, written in a voice that is warm, direct and unwilling to dress up a hard truth.</p>
          <p>The Selar store puts it simply: honest ebooks on love, self-worth, money, career and everyday life. Real talk from your older brother.</p>
          <p>Some titles speak to women who are tired of giving everything. Others speak to beginners trying to earn, get hired, set money boundaries, or understand why hard work alone is not the whole story. One title, <a href="/books/au-dela-du-travail-acharne/">AU-DELÀ DU TRAVAIL ACHARNÉ</a>, is written for francophone readers.</p>
        </div>
        <aside class="panel">
          <h3>What you will find here</h3>
          <p>${escapeHtml(site.tagline)}.</p>
          <p>${escapeHtml(site.secondaryTagline)}.</p>
          <p>Every buy button opens the matching Selar product page. Checkout, payment and download happen there.</p>
        </aside>
      </div>
    </section>

    <section class="section" id="contact">
      <div class="wrap">
        <div class="section-head">
          <p class="eyebrow">Stay close</p>
          <h2>Newsletter and contact</h2>
          <p>There is no mailing-list backend on this site. If you want a note when a new book lands, or you simply need to reach BIBI, use one of the public channels from the Selar store.</p>
        </div>
        <ul class="contact-list">
          <li><a href="${escapeHtml(site.contact.whatsapp)}" rel="noopener noreferrer"><span>${escapeHtml(site.contact.whatsappLabel)}</span><span>WhatsApp</span></a></li>
          <li><a href="${escapeHtml(site.contact.emailForm)}" rel="noopener noreferrer"><span>Send a message through Selar</span><span>Email form</span></a></li>
          <li><a href="${escapeHtml(site.contact.twitter)}" rel="noopener noreferrer"><span>${escapeHtml(site.contact.twitterHandle)}</span><span>X / Twitter</span></a></li>
          <li><a href="${escapeHtml(site.storeUrl)}" rel="noopener noreferrer"><span>Browse every book</span><span>Selar store</span></a></li>
        </ul>
      </div>
    </section>
  </main>`;

  return layout({
    title: "BIBI · Honest books for real life",
    description:
      "BIBI, the pen name of Habeeb Adesola, writes honest ebooks on life, love and work. Browse the books and buy on Selar.",
    canonicalPath: "/",
    current: "/",
    body
  });
}

function bookPage(book) {
  const related = books.filter((item) => item.slug !== book.slug && item.category === book.category).slice(0, 3);
  const fallback = books.filter((item) => item.slug !== book.slug).slice(0, 3);
  const relatedBooks = related.length ? related : fallback;
  const whoNote = book.whoItsForNote ? `<p class="muted">${escapeHtml(book.whoItsForNote)}</p>` : "";
  const pagesAlreadyInFormat = book.pages && String(book.format).includes(String(book.pages));
  const pages = book.pages && !pagesAlreadyInFormat ? `<span>${book.pages} pages</span>` : "";
  const fr = book.language === "fr";
  const langLabel = fr ? "Français" : "English";
  const copy = fr
    ? {
        home: "Accueil",
        books: "Livres",
        about: "À propos de ce livre",
        who: "Ce livre est fait pour vous si…",
        more: "Autres livres",
        buy: "Acheter sur Selar",
        back: "Retour aux livres",
        sold: "Vendu sur Selar"
      }
    : {
        home: "Home",
        books: "Books",
        about: "About this book",
        who: "Who it is for",
        more: "More from BIBI",
        buy: "Buy on Selar",
        back: "Back to the shelf",
        sold: "Sold on Selar"
      };
  const frameClass = isSquareCover(book) ? "cover-frame is-square" : "cover-frame";

  const body = `
  <main id="main">
    <section class="book-hero">
      <div class="wrap">
        <p class="crumbs"><a href="/">${copy.home}</a> · <a href="/#books">${copy.books}</a> · ${escapeHtml(book.shortTitle)}</p>
        <div class="book-layout">
          <div>
            <p class="eyebrow">${escapeHtml(langLabel)} · BIBI</p>
            <h1>${escapeHtml(book.title)}</h1>
            <p class="subtitle">${escapeHtml(book.subtitle)}</p>
            <div class="meta-pills">
              <span>${escapeHtml(book.format)}</span>
              ${pages}
              <span>${copy.sold}</span>
            </div>
            ${priceHtml(book)}
            <div class="hero-actions">
              <a class="btn btn-gold" href="${escapeHtml(book.selarUrl)}" rel="noopener noreferrer">${copy.buy}</a>
              <a class="btn btn-ghost" href="/#books">${copy.back}</a>
            </div>
          </div>
          <div class="${frameClass}">
            <img src="${escapeHtml(book.cover)}" alt="Cover of ${escapeHtml(book.title)}" width="${book.coverWidth}" height="${book.coverHeight}">
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap split book-detail">
        <article class="prose">
          <h2>${copy.about}</h2>
          ${renderBody(book.body)}
          <p class="price-note">${escapeHtml(site.priceNote)}</p>
        </article>
        <aside class="panel">
          <h2>${copy.who}</h2>
          <ul class="who-list">
            ${book.whoItsFor.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
          ${whoNote}
          <div class="inline-actions">
            <a class="btn btn-ink" href="${escapeHtml(book.selarUrl)}" rel="noopener noreferrer">${copy.buy}</a>
          </div>
        </aside>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <h2>${copy.more}</h2>
        </div>
        <div class="related-grid">
          ${relatedBooks.map((item) => bookCard(item, book.language)).join("\n")}
        </div>
      </div>
    </section>
  </main>
  <div class="sticky-buy">
    <div>
      <strong>${escapeHtml(book.priceDisplay)}</strong>
      <div class="muted">${escapeHtml(book.shortTitle)}</div>
    </div>
    <a class="btn btn-ink" href="${escapeHtml(book.selarUrl)}" rel="noopener noreferrer">${copy.buy}</a>
  </div>`;

  const description = `${book.shortTitle}: ${book.subtitle}. ${book.cardBlurb}`;
  return layout({
    title: `${book.shortTitle} · BIBI`,
    description,
    canonicalPath: bookPath(book),
    lang: book.language,
    body
  });
}

function notFoundPage() {
  return layout({
    title: "Page not found · BIBI",
    description: "That page is not on the BIBI author site.",
    canonicalPath: "/404.html",
    body: `<main id="main" class="not-found"><div><h1>This page is not on the shelf.</h1><p>Try the books, or go back home.</p><p><a class="btn btn-ink" href="/">Back to BIBI</a></p></div></main>`
  });
}

await rm(path.join(root, "books"), { recursive: true, force: true });
await mkdir(path.join(root, "books"), { recursive: true });

await writeFile(path.join(root, "index.html"), homePage());
await writeFile(path.join(root, "404.html"), notFoundPage());

for (const book of books) {
  const dir = path.join(root, "books", book.slug);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "index.html"), bookPage(book));
}

const urls = ["/", ...books.map(bookPath)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>
`;
await writeFile(path.join(root, "sitemap.xml"), sitemap);
await writeFile(path.join(root, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n");

console.log(`Built ${books.length} book pages.`);
