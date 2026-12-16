// The HTML for the home page and the 404 page.
import { site, person, work, projects, caches, games, kit } from './content.mjs';
import { mapSvg } from './map.mjs';
import { sign, poiPictogram } from './symbols.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ext = '<svg class="ext" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 2.5h6v6M9.5 2.5l-7 7"/></svg>';
// The coordinate links to Östersund on Google Maps.
const mapsUrl = 'https://www.google.com/maps/place/%C3%96stersund,+Sweden';
const coordLink = (cls) =>
  `<a class="${cls}" href="${mapsUrl}" target="_blank" rel="noopener" aria-label="Östersund on Google Maps (opens in a new tab)">${person.coords}</a>`;
const isExternal = (url) => /^https?:/.test(url);
const link = (url, text, cls = '') =>
  `<a href="${esc(url)}"${cls ? ` class="${cls}"` : ''}${isExternal(url) ? ' rel="noopener"' : ''}>${text}${isExternal(url) ? ext : ''}</a>`;


function head({ css, title, description, canonical, preload }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.name,
    jobTitle: person.role,
    url: site.url,
    email: `mailto:${person.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Östersund', addressCountry: 'SE' },
    worksFor: { '@type': 'Organization', name: work.employer, url: work.employerUrl },
    sameAs: [person.github, person.linkedin],
  };
  return `<!DOCTYPE html>
<html lang="en">
<!--email_off-->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${canonical ? `<link rel="canonical" href="${canonical}">` : ''}
<meta name="theme-color" content="#F3F4EF">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${site.url}/">
<meta property="og:image" content="${site.url}/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${preload.map((f) => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<style>${css}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>`;
}

function hero() {
  return `<header class="hero" id="top">
<div class="cartouche">
<span class="stamp" lang="ja" title="Yōkoso: welcome">ようこそ</span>
<h1>Pontus<br>Persson</h1>
<p>${esc(person.bio)}</p>
<div class="scale" aria-hidden="true"><i></i><span>1 : 16 years</span></div>
</div>
<div class="mapwrap">
${mapSvg('wide')}
${mapSvg('narrow')}
${coordLink('coord')}
</div>
<nav class="legend" aria-label="Sections">
<h2>Legend ${coordLink('coord-lg')}</h2>
<ul>
<li><a href="#work" data-f="work"><svg viewBox="0 0 32 12" aria-hidden="true"><path d="M1 6H31" class="lg-trail"/></svg>Work trail</a></li>
<li><a href="#projects" data-f="poi">${sign('viewpoint', 'lg-sym')}Side projects</a></li>
<li><a href="#games" data-f="lake"><svg viewBox="0 0 32 20" aria-hidden="true"><ellipse cx="16" cy="10" rx="13" ry="7" class="lg-lake"/></svg>Games &amp; playground</a></li>
<li><a href="#kit" data-f="kit"><svg viewBox="0 0 32 20" aria-hidden="true"><path d="M3 15 Q16 -2 29 15" class="lg-contour"/></svg>Kit list</a></li>
<li class="cta"><a href="mailto:${person.email}"><svg viewBox="0 0 32 20" aria-hidden="true"><circle cx="16" cy="10" r="7" class="lg-dot"/></svg>${person.email}</a></li>
</ul>
</nav>
</header>`;
}

function workSection() {
  const items = [...work.waypoints]
    .reverse()
    .map(
      (w) => `<li id="wp-${w.id}">
<span class="when">${esc(w.years)}</span>
<span class="marker" aria-hidden="true"></span>
<div class="body">
<h3>${esc(w.name)}${w.client ? ` <span class="client">${esc(w.client)}</span>` : ''}</h3>
<p>${esc(w.text)}</p>
${w.parts ? `<dl class="parts">${w.parts.map((x) => `<div><dt>${esc(x.name)}</dt><dd>${esc(x.note)}</dd></div>`).join('')}</dl>` : ''}
${w.stack.length ? `<p class="stack">${w.stack.map(esc).join(' · ')}</p>` : ''}
</div>
</li>`,
    )
    .join('\n');
  return `<section id="work" class="sheet" aria-labelledby="work-h">
<div class="work-intro">
<div>
<div class="sheet-head">
<h2 id="work-h">The work trail</h2>
<p class="sub">${esc(person.role)} at ${link(work.employerUrl, esc(work.employer))}, ${work.since} to today</p>
</div>
<div class="prose">${work.intro.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
</div>
<figure class="inset">
<picture>
<source type="image/avif" srcset="assets/img/portrait-480.avif 480w, assets/img/portrait-960.avif 960w" sizes="(min-width: 960px) 320px, 60vw">
<source type="image/webp" srcset="assets/img/portrait-480.webp 480w, assets/img/portrait-960.webp 960w" sizes="(min-width: 960px) 320px, 60vw">
<img src="assets/img/portrait-480.jpg" width="480" height="480" alt="Pontus Persson by a lake, in a dark jacket" loading="lazy" decoding="async">
</picture>
</figure>
</div>
<ol class="log" reversed>
<li class="now"><span class="when">Today</span><span class="marker summit" aria-hidden="true"></span><div class="body"><p>Still on the trail. ${link(`mailto:${person.email}`, 'Say hello')} if you have a project.</p></div></li>
${items}
<li class="start"><span class="when">2010</span><span class="marker" aria-hidden="true"></span><div class="body"><p>Start at Mina Bästa Polare.</p></div></li>
</ol>
</section>`;
}

function projectsSection() {
  const items = projects
    .map(
      (p) => `<li id="poi-${p.id}">
${sign(poiPictogram[p.id])}
<div class="body">
<h3>${esc(p.name)}</h3>
<p>${esc(p.text)}</p>
<p class="meta">${p.url ? link(p.url, esc(p.urlLabel)) : `<span class="status">${esc(p.status)}</span>`}<span class="stack">${p.stack.map(esc).join(' · ')}</span></p>
</div>
</li>`,
    )
    .join('\n');
  return `<section id="projects" class="sheet" aria-labelledby="projects-h">
<div class="sheet-head">
<h2 id="projects-h">Points of interest</h2>
<p class="sub">Side projects, built after hours</p>
</div>
<ul class="pois">
${items}
</ul>
<p class="caches">${sign('cache')}<span>${esc(caches)}</span></p>
</section>`;
}

function gamesSection() {
  const row = (title, ref, url) =>
    `<li><a href="${esc(url)}"${isExternal(url) ? ' rel="noopener"' : ''}><span class="name">${esc(title)}</span><span class="lead" aria-hidden="true"></span><span class="ref">${ref}</span></a></li>`;
  return `<section id="games" class="sheet" aria-labelledby="games-h">
<div class="sheet-head">
<h2 id="games-h">Games &amp; playground</h2>
<p class="sub">Playable, mostly finished</p>
</div>
<div class="gazetteer">
<div>
<h3>Ludum Dare</h3>
<p>${esc(games.intro).replace('the Ludum Dare group in Östersund', link(games.groupUrl, 'the Ludum Dare group in Östersund'))}</p>
<ul>${games.ludumDare.map((g) => row(g.title, `${g.jam} · ${g.year}`, g.url)).join('')}</ul>
</div>
<div>
<h3>Playground</h3>
<p>Small experiments, kept for posterity. Some are far from finished.</p>
<ul>${games.playground.map((g) => row(g.title, esc(g.note), g.url)).join('')}</ul>
</div>
</div>
</section>`;
}

function kitSection() {
  return `<section id="kit" class="sheet" aria-labelledby="kit-h">
<div class="sheet-head">
<h2 id="kit-h">Kit list</h2>
<p class="sub">What I carry on most trips</p>
</div>
<dl class="kit">
${kit.map((g) => `<div><dt>${esc(g.group)}</dt><dd>${g.items.map(esc).join('<br>')}</dd></div>`).join('\n')}
</dl>
</section>`;
}

function contact() {
  return `<section id="contact" class="contact" aria-labelledby="contact-h">
<h2 id="contact-h">Get in touch</h2>
<p>A project, an idea, or a puzzle you cannot solve. I read everything.</p>
<a class="mail" href="mailto:${person.email}">${person.email}</a>
<p class="elsewhere">${link(person.github, 'GitHub')} ${link(person.linkedin, 'LinkedIn')}</p>
</section>`;
}

function footer() {
  return `<footer class="margin">
<span>${esc(person.name)} · Östersund ${coordLink('coord-ft')}</span>
<span>© ${new Date().getFullYear()}</span>
</footer>`;
}

export function homePage(opts) {
  return `${head({ ...opts, title: site.title, description: site.description, canonical: `${site.url}/` })}
<body>
<a class="skip" href="#work">Skip to the content</a>
${hero()}
<main>
${workSection()}
${projectsSection()}
${gamesSection()}
${kitSection()}
${contact()}
</main>
${footer()}
</body>
<!--email_on-->
</html>
`;
}

export function notFoundPage(opts) {
  return `${head({ ...opts, title: 'Off the map · Pontus Persson', description: 'This page does not exist.', canonical: '' })}
<body class="lost">
<main class="contact">
<h1>Off the map</h1>
<p>No trail leads to this page. It moved, or it never existed.</p>
<a class="mail" href="/">Back to the map</a>
</main>
</body>
<!--email_on-->
</html>
`;
}
