#!/usr/bin/env node
/**
 * Renders the home page and one static page per project from data/projects.json.
 * Run from the repo root: node scripts/generate-projects.js
 *
 * Add a project by appending an object to data/projects.json, putting screenshots
 * in assets/projects/<slug>/, then re-running this script.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const projects = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'projects.json'), 'utf8'));

const FONTS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Instrument+Serif&display=swap';
const ASSET_V = '19';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function todo(message) {
  return `<div class="callout"><p class="callout__label">TODO</p><p>${escapeHtml(message)}</p></div>`;
}

const WHY_TODO = 'Why I built it is not stated in this portfolio or on the product site. Replace this note with the problem and the motivation.';
const ROLE_TODO = 'A personal role is not stated in this portfolio or on the product site.';
const STACK_TODO = 'Languages and frameworks are not stated in this portfolio or on the product site.';

function head(title, description, prefix, detail) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="${escapeHtml(description)}" />
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="${FONTS}" rel="stylesheet" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%231a1a18'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-family='Georgia,serif' font-size='16' fill='%23f3f2ee'%3EA%3C/text%3E%3C/svg%3E" />
  <link rel="stylesheet" href="${prefix}styles.css?v=${ASSET_V}" />
  ${detail ? `<link rel="stylesheet" href="${prefix}experience.css?v=${ASSET_V}" />\n  ` : ''}<script>document.documentElement.classList.add('js')</script>
</head>`;
}

function atmosphere() {
  return `<div class="noise" aria-hidden="true"></div>
  <div class="glow" aria-hidden="true"></div>`;
}

function nav(showHomeLink) {
  const skip = `<a class="skip" href="#content">Skip to content</a>`;
  if (!showHomeLink) return skip;
  return `${skip}
  <p class="home-link"><a href="index.html">zdeadex.com</a></p>`;
}

function logo(item, prefix) {
  if (!item.logo) {
    return `<span class="logo-tile logo-tile--empty">${escapeHtml(item.initials)}</span>`;
  }
  return `<span class="logo-tile"><img class="logo" src="${prefix}${escapeHtml(item.logo)}" alt="" /></span>`;
}

function badge(item) {
  return `<span class="badge badge--${escapeHtml(item.statusKind)}">${escapeHtml(item.status)}</span>`;
}

const BADGE_LABELS = { live: 'Live', building: 'Building', retired: 'Retired', side: 'Side project', experience: 'Experimenting', preview: 'Building' };

function badges(item) {
  const order = ['live', 'building', 'preview', 'retired', 'side', 'experience'];
  const tokens = filterTokens(item).split(' ');
  const seen = new Set();
  const out = [];
  for (const t of order) {
    if (!tokens.includes(t)) continue;
    const label = BADGE_LABELS[t];
    if (seen.has(label)) continue;
    seen.add(label);
    out.push(`<span class="badge badge--${t}">${label}</span>`);
  }
  return `<span class="vcard__badges">${out.join('')}</span>`;
}

function hrefFor(item) {
  return `${item.dir}/${item.slug}.html`;
}

function bullets(items) {
  return `<ul>\n${items.map((item) => `            <li>${escapeHtml(item)}</li>`).join('\n')}\n          </ul>`;
}

function pills(items) {
  return `<div class="pills pills--stack">\n${items.map((item) => `            <span class="pill pill--static">${escapeHtml(item)}</span>`).join('\n')}\n          </div>`;
}

function shots(item, prefix) {
  if (!item.shots || item.shots.length === 0) {
    const reason = item.shotPlaceholder || 'No reachable public URL for this project.';
    return `<figure class="shot">
          <div class="shot__placeholder">
            <div>
              <strong>Screenshot unavailable</strong>
              <p>${escapeHtml(reason)}</p>
            </div>
          </div>
        </figure>`;
  }
  return item.shots.map((shot, index) => {
    const src = `${prefix}assets/projects/${item.slug}/${shot.file}`;
    return `<figure class="shot">
          <a href="${escapeHtml(src)}">
            <img src="${escapeHtml(src)}" alt="${escapeHtml(shot.alt)}" width="1440" height="900" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async" />
          </a>
          <figcaption>${escapeHtml(shot.caption)}</figcaption>
        </figure>`;
  }).join('\n        ');
}

function projectPage(item) {
  const prefix = '../';
  const paragraphs = (item.paragraphs || []).map((p) => `          <p>${escapeHtml(p)}</p>`).join('\n');
  const why = item.why
    ? [].concat(item.why).map((t) => `<p>${escapeHtml(t)}</p>`).join('\n        ')
    : todo(item.whyTodo || WHY_TODO);
  const role = item.role
    ? `<p>${escapeHtml(item.role)}</p>`
    : todo(item.roleTodoDetail ? `${ROLE_TODO} ${item.roleTodoDetail}` : ROLE_TODO);

  const sections = [
    `<section class="block reveal">
        <h2>Why I built it</h2>
        ${why}
      </section>`,
    `<section class="block reveal">
        <h2>Role</h2>
        ${role}
      </section>`,
    paragraphs
      ? `<section class="block reveal">
        <h2>What it does</h2>
${paragraphs}
      </section>`
      : '',
    item.features && item.features.length
      ? `<section class="block reveal">
        <h2>Key features</h2>
        ${bullets(item.features)}
      </section>`
      : (item.featuresTodo ? `<section class="block reveal"><h2>Key features</h2>${todo(item.featuresTodo)}</section>` : ''),
    item.implemented && item.implemented.length
      ? `<section class="block reveal">
        <h2>What was implemented</h2>
        ${bullets(item.implemented)}
      </section>`
      : '',
    item.stack && item.stack.length
      ? `<section class="block reveal">
        <h2>Stack</h2>
        ${pills(item.stack)}
      </section>`
      : (item.stackTodo ? `<section class="block reveal"><h2>Stack</h2>${todo(STACK_TODO)}</section>` : ''),
    item.services && item.services.length
      ? `<section class="block reveal">
        <h2>Third-party services and APIs</h2>
        ${pills(item.services)}
      </section>`
      : '',
    `<section class="block reveal">
        <h2>Gallery</h2>
        <div class="gallery">
        ${shots(item, prefix)}
        </div>
      </section>`,
  ].filter(Boolean).join('\n\n      ');

  const links = item.links && item.links.length
    ? item.links
    : [{ href: item.url, label: item.urlLabel || item.url }];
  const linkHtml = links.map((link) => `          <a class="ext" href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} <span class="ext__arrow" aria-hidden="true">↗</span></a>`).join('\n');

  return `${head(`${item.name}: Adrien Faguet`, item.pitch, prefix, true)}
<body>
  ${atmosphere()}
  ${nav(false)}
  <main id="content" class="case-wrap">
    <div class="wrap">
      <a class="back" href="${prefix}index.html"><span class="back__arrow" aria-hidden="true">←</span> Portfolio</a>
      <header class="case">
        <div class="case__id">
          ${logo(item, prefix)}
          <h1>${escapeHtml(item.name)}</h1>
        </div>
        <p class="case__pitch">${escapeHtml(item.pitch)}</p>
        <div class="case__meta">
          ${badge(item)}
${linkHtml}
        </div>
      </header>
      <div class="blocks">
      ${sections}
      </div>
    </div>
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <span>Adrien Faguet · Zdeadex</span>
      <nav class="site-footer__nav" aria-label="Sections">
        <a href="${prefix}index.html#work">Work</a>
        <a href="${prefix}index.html#investments">Investments</a>
        <a href="${prefix}index.html#holdings">Holdings</a>
        <a href="${prefix}index.html#rentals">Rentals</a>
        <a href="${prefix}index.html#media">Media</a>
      </nav>
      <nav class="site-footer__nav" aria-label="Socials">
        <a href="https://x.com/zdeadex" target="_blank" rel="noopener noreferrer">X</a>
        <a href="https://t.me/zdeadex" target="_blank" rel="noopener noreferrer">Telegram</a>
      </nav>
    </div>
  </footer>
  <script src="${prefix}script.js?v=${ASSET_V}"></script>
</body>
</html>
`;
}

function filterTokens(item) {
  const tokens = new Set();
  if (item.statusKind) tokens.add(item.statusKind);
  if (item.alsoLive) tokens.add('live');
  if (item.projectGroup === 'side') tokens.add('side');
  if (item.experimental) tokens.add('experience');
  if (item.statusKind === 'preview') tokens.add('building');
  if (item.kind === 'investment') tokens.add('investment');
  return [...tokens].join(' ');
}

function tagLabel(item) {
  if (item.kind === 'investment') return 'Investment';
  if (item.projectGroup === 'side') return 'Side project';
  if (item.experimental) return 'Experimenting';
  return '';
}

function media(item) {
  const shot = (item.shots || [])[0];
  const mark = logo(item, '');
  if (!shot) {
    return `<span class="vcard__media vcard__media--mark">${mark}</span>`;
  }
  const src = `assets/projects/${item.slug}/${shot.file}`;
  return `<span class="vcard__media"><img src="${escapeHtml(src)}" alt="" /><span class="vcard__logo">${mark}</span></span>`;
}

function markCard(item) {
  const external = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
  const filters = item.group ? ` data-filters="${escapeHtml(item.group)}"` : '';
  return `        <li>
          <${item.href ? 'a' : 'div'} class="mark"${item.href ? ` href="${escapeHtml(item.href)}"` : ''}${filters}${external}>
            ${logo(item, '')}
            <span class="mark__body">
              <span class="mark__top">
                <span class="mark__name">${escapeHtml(item.name)}</span>
                ${item.status ? badge(item) : ''}
              </span>
              <span class="mark__note">${escapeHtml(item.card)}</span>
              ${item.rental ? (item.image ? `<span class="mark__photo"><img src="${escapeHtml(item.image)}" alt="" /></span>` : `<span class="mark__photo mark__photo--empty"></span>`) : ''}
              ${item.entry ? `<span class="mark__prices"><span class="mark__price"><span>Entry</span><span>${escapeHtml(item.entry)}</span></span><span class="mark__price"><span>Exit</span><span>${escapeHtml(item.exit || '-')}</span></span></span>` : ''}
            </span>
          </${item.href ? 'a' : 'div'}>
        </li>`;
}

function showcaseCard(item) {
  const external = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
  const role = item.experienceNote && item.experienceNote !== item.card
    ? `<span class="vcard__role">${escapeHtml(item.experienceNote)}</span>`
    : '';
  const tag = tagLabel(item);
  return `        <li>
          <a class="vcard" href="${escapeHtml(item.href || hrefFor(item))}" data-filters="${escapeHtml(filterTokens(item))}"${external}>
            ${media(item)}
            <span class="vcard__body">
              <span class="vcard__top">
                <span class="vcard__name">${escapeHtml(item.name)}</span>
                ${badges(item)}
              </span>
              <span class="vcard__note">${escapeHtml(item.card)}</span>
              ${!item.external && item.urlLabel ? `<span class="vcard__url">${escapeHtml(item.urlLabel)}</span>` : ''}
              ${role}
            </span>
          </a>
        </li>`;
}

function homePage() {
  const order = ['philidor', 'junction', 'stakelab', 'mypump', 'paygram', 'gymmy', 'struvo', 'ctrl', 'ledger', 'league-of-legends'];
  const bySlug = new Map(projects.map((item) => [item.slug, item]));
  const showcase = order.map((slug) => bySlug.get(slug)).filter(Boolean);
  const investments = [
    { name: 'Travala', initials: 'T', logo: 'assets/logos/travala.png', href: 'https://www.travala.com', card: 'Active', status: 'Active', statusKind: 'investment', group: 'active', external: true },
    { name: 'Delicity', initials: 'D', logo: 'assets/logos/delicity.png', href: 'https://delicity.com', card: 'Active', status: 'Active', statusKind: 'investment', group: 'active', external: true },
    { name: 'Frachtis', initials: 'F', logo: 'assets/logos/frachtis.png', href: 'https://frachtis.com', card: 'Active', status: 'Active', statusKind: 'investment', group: 'active', external: true },
    { name: '50 Partners', initials: '50', logo: 'assets/logos/50partners.png', href: 'https://www.50partners.fr', card: 'Active', status: 'Active', statusKind: 'investment', group: 'active', external: true },
    { name: 'Rain.fi', initials: 'R', logo: 'assets/logos/rain.png', href: 'https://rain.fi', card: 'By Jupiter', status: 'Acquired', statusKind: 'investment', group: 'acquired', external: true },
    { name: 'Skip', initials: 'Sk', logo: 'assets/logos/skip.png', href: 'https://go.skip.build', card: 'By ICF', status: 'Acquired', statusKind: 'investment', group: 'acquired', external: true },
  ];
  const holdings = [
    { name: 'Hyperliquid', initials: 'HYPE', logo: 'assets/logos/hype.png', href: 'https://hyperliquid.xyz', card: 'HYPE', entry: '~$30', exit: '', status: 'Active', statusKind: 'live', group: 'active', external: true },
    { name: 'pump.fun', initials: 'PUMP', logo: 'assets/logos/pump.png', href: 'https://pump.fun', card: 'PUMP', entry: '~$0.002', exit: '', status: 'Active', statusKind: 'live', group: 'active', external: true },
    { name: 'Ethena', initials: 'ENA', logo: 'assets/logos/ena.svg', href: 'https://ethena.fi', card: 'ENA', entry: '~$0.07', exit: '', status: 'Active', statusKind: 'live', group: 'active', external: true },
    { name: 'Aave', initials: 'AAVE', logo: 'assets/logos/aave.svg', href: 'https://aave.com', card: 'AAVE', entry: '~$65', exit: '', status: 'Active', statusKind: 'live', group: 'active', external: true },
    { name: 'Theta Network', initials: 'THETA', logo: 'assets/logos/theta.png', href: 'https://www.thetatoken.org', card: 'THETA', entry: '$0.09 (Feb 2018)', exit: '$9 (Mar 2021)', status: 'Past', statusKind: 'retired', group: 'past', external: true },
    { name: 'Travala', initials: 'AVA', logo: 'assets/logos/ava.png', href: 'https://www.travala.com', card: 'AVA', entry: '$0.07 (Sep 2018)', exit: '$4 (Sep 2021)', status: 'Past', statusKind: 'retired', group: 'past', external: true },
    { name: 'Stellar', initials: 'XLM', logo: 'assets/logos/xlm.png', href: 'https://stellar.org', card: 'XLM', entry: '$0.03 (Nov 2017)', exit: '$0.50 (Jan 2018)', status: 'Past', statusKind: 'retired', group: 'past', external: true },
  ];

  const rentals = [
    { name: 'France - Nice', initials: 'FR', logo: 'assets/logos/flag-fr.svg', card: 'Nice', rental: true, image: '' },
    { name: 'Portugal - Lisbon', initials: 'PT', logo: 'assets/logos/flag-pt.svg', card: 'Lisbon', rental: true, image: '' },
  ];

  const interviews = [
    { title: 'Ledger 4 Developers, episode 1', meta: 'Ledger · Rio de Janeiro', href: 'https://youtu.be/fltKAIgh228', photo: 'l4d1' },
    { title: 'Ledger 4 Developers, episode 2', meta: 'Ledger · Rio de Janeiro', href: 'https://youtu.be/_OnkirU5ty0', photo: 'l4d2' },
    { title: 'Ledger 4 Developers, episode 3', meta: 'Ledger · Barcelona', href: 'https://youtu.be/ysDL4otHlGU', photo: 'l4d3' },
    { title: 'Ledger 4 Developers, Dubai', meta: 'Ledger · Dubai', href: 'https://youtu.be/R4rY_xYI1J4', photo: 'l4d4' },
    { title: 'How to connect your project with Ledger', meta: 'ETHDubai · talk', href: 'https://youtu.be/H81eteJQEFU', photo: 'p07' },
    { title: 'Boost your dApp adoption with Ledger', meta: 'Cosmoverse 2022 · Medellín · with Roman Beyon', href: 'https://youtu.be/cNRrTuf3XBY', photo: 'p12' },
    { title: 'Does Cosmos have an identity problem?', meta: 'Nebular Summit 2023 · panel with Jelena Djuric and Charles d\'Haussy', href: 'https://youtu.be/_xE_Vqy7T_Y', photo: 'p19' },
    { title: 'Managing a validator node on Cosmos', meta: 'Paris P2P Festival #1 · talk', href: 'https://youtu.be/-WMXR8rwlVA', photo: 'p16' },
  ];

  const gallery = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '11', '12', '13', '14', '15', '16', '17', '19', '20'];

  const interviewCard = (it) => `          <li>
            <a class="talk" href="${escapeHtml(it.href)}" target="_blank" rel="noopener noreferrer">
              <span class="talk__photo"><img src="assets/interviews/${it.photo}.jpg?v=${ASSET_V}" alt="" loading="lazy" /></span>
              <span class="talk__title">${escapeHtml(it.title)}</span>
              <span class="talk__meta">${escapeHtml(it.meta)}</span>
            </a>
          </li>`;

  return `${head('Adrien Faguet: Zdeadex', 'Adrien Faguet (Zdeadex). Operation, Product, Engineering, AI, Advisor.', '', false)}
<body>
  ${atmosphere()}
  ${nav(true)}
  <main id="content">
    <div class="wrap">
      <section class="hero" id="top">
        <div class="photo-container reveal">
          <img class="photo" src="me.jpg?v=${ASSET_V}" alt="Adrien Faguet" width="200" height="200" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />
          <span class="photo-fallback">AF</span>
        </div>
        <div class="reveal">
          <h1>Adrien Faguet</h1>
          <p class="hero__handle">Zdeadex</p>
          <p class="hero__tagline">Operation, Product, Engineering, AI, Advisor</p>
        </div>
        <div class="hero__body">
        <div class="prose reveal">
          <p class="lead">Hi, I'm Adrien, better known as <strong>Zdeadex</strong>, a retired professional League of Legends player with a background in Engineering and Economics.</p>
          <p>I've spent the last few years building products and leading teams to production-ready infrastructure in the crypto ecosystem (staking, DeFi, exchanges).</p>
          <p>Experienced in scaling startups from 1 to 900+ people, fostering growth and engineering excellence.</p>
        </div>
        <aside class="book reveal" aria-label="Book a meeting">
          <a class="book__link" href="https://cal.boardy.ai/zdeadex" target="_blank" rel="noopener">Book a meeting<span class="book__arrow" aria-hidden="true">↗</span></a>
          <p class="book__note">Pick a time on my calendar.</p>
        </aside>
        </div>
      </section>

      <div class="section-tabs" role="tablist" aria-label="Portfolio">
        <a class="section-tab is-on" id="tab-work" href="#work" role="tab" aria-selected="true" aria-controls="work">Work</a>
        <a class="section-tab" id="tab-investments" href="#investments" role="tab" aria-selected="false" aria-controls="investments">Investments</a>
        <a class="section-tab" id="tab-holdings" href="#holdings" role="tab" aria-selected="false" aria-controls="holdings">Holdings</a>
        <a class="section-tab" id="tab-rentals" href="#rentals" role="tab" aria-selected="false" aria-controls="rentals">Rentals</a>
        <a class="section-tab" id="tab-media" href="#media" role="tab" aria-selected="false" aria-controls="media">Media</a>
      </div>

      <section class="panel is-on" id="work" role="tabpanel" aria-labelledby="tab-work">
        <div class="filters" role="toolbar" aria-label="Filter projects">
          <button type="button" class="chip is-on" data-filter="all" aria-pressed="true">All</button>
          <button type="button" class="chip" data-filter="live" aria-pressed="false">Live</button>
          <button type="button" class="chip" data-filter="building" aria-pressed="false">Building</button>
          <button type="button" class="chip" data-filter="retired" aria-pressed="false">Retired</button>
          <button type="button" class="chip" data-filter="side" aria-pressed="false">Side projects</button>
          <button type="button" class="chip" data-filter="experience" aria-pressed="false">Experimenting</button>
          <span class="filters__count" aria-live="polite">${showcase.length} projects</span>
        </div>
        <ul class="showcase">
${showcase.map(showcaseCard).join('\n')}
        </ul>
      </section>

      <section class="panel" id="investments" role="tabpanel" aria-labelledby="tab-investments">
        <div class="filters" role="toolbar" aria-label="Filter investments">
          <button type="button" class="chip is-on" data-filter="all" aria-pressed="true">All</button>
          <button type="button" class="chip" data-filter="active" aria-pressed="false">Active</button>
          <button type="button" class="chip" data-filter="acquired" aria-pressed="false">Acquired</button>
          <span class="filters__count" aria-live="polite">${investments.length} investments</span>
        </div>
        <ul class="marks">
${investments.map(markCard).join('\n')}
        </ul>
      </section>

      <section class="panel" id="holdings" role="tabpanel" aria-labelledby="tab-holdings">
        <div class="filters" role="toolbar" aria-label="Filter holdings">
          <button type="button" class="chip is-on" data-filter="all" aria-pressed="true">All</button>
          <button type="button" class="chip" data-filter="active" aria-pressed="false">Active</button>
          <button type="button" class="chip" data-filter="past" aria-pressed="false">Past</button>
          <span class="filters__count" aria-live="polite">${holdings.length} coins</span>
        </div>
        <ul class="marks">
${holdings.map(markCard).join('\n')}
        </ul>
      </section>

      <section class="panel" id="rentals" role="tabpanel" aria-labelledby="tab-rentals">
        <ul class="marks">
${rentals.map(markCard).join('\n')}
        </ul>
      </section>

      <section class="panel" id="media" role="tabpanel" aria-labelledby="tab-media">
        <ul class="talks">
${interviews.map(interviewCard).join('\n')}
        </ul>
        <h2 class="gallery__heading">Behind the scenes</h2>
        <div class="gallery">
${gallery.map((n) => `          <button type="button" class="gallery__item" data-full="assets/interviews/p${n}.jpg?v=${ASSET_V}"><img src="assets/interviews/p${n}.jpg?v=${ASSET_V}" alt="" loading="lazy" /></button>`).join('\n')}
        </div>
        <div class="lightbox" hidden><div class="lightbox__backdrop"></div><div class="lightbox__halo"></div><div class="lightbox__frame"><img alt="" /></div></div>
      </section>
    </div>
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <span>Adrien Faguet · Zdeadex</span>
      <nav class="site-footer__nav" aria-label="Sections">
        <a href="#work">Work</a>
        <a href="#investments">Investments</a>
        <a href="#holdings">Holdings</a>
        <a href="#rentals">Rentals</a>
        <a href="#media">Media</a>
      </nav>
      <nav class="site-footer__nav" aria-label="Socials">
        <a href="https://x.com/zdeadex" target="_blank" rel="noopener noreferrer">X</a>
        <a href="https://t.me/zdeadex" target="_blank" rel="noopener noreferrer">Telegram</a>
      </nav>
    </div>
  </footer>
  <script src="script.js?v=${ASSET_V}"></script>
</body>
</html>
`;
}

function write(file, html) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  console.log('Wrote', path.relative(ROOT, file));
}

function redirectPage(target) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Redirect</title>
  <meta http-equiv="refresh" content="0; url=${target}" />
  <link rel="canonical" href="${target}" />
  <script>location.replace(${JSON.stringify(target)});</script>
</head>
<body>
  <p><a href="${target}">Home</a></p>
</body>
</html>
`;
}

write(path.join(ROOT, 'index.html'), homePage());
for (const item of projects) {
  write(path.join(ROOT, item.dir, `${item.slug}.html`), projectPage(item));
}
write(path.join(ROOT, 'projects', 'winnie.html'), redirectPage('../index.html'));
write(path.join(ROOT, 'projects', 'winnieswap.html'), redirectPage('../index.html'));

const { tpbPage } = require('./tpb-page');
write(path.join(ROOT, 'twopersonbusiness', 'index.html'), tpbPage({ head, atmosphere, ASSET_V }));
