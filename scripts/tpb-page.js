/**
 * /twopersonbusiness: cofounder call for salespeople.
 * Rendered by generate-projects.js into twopersonbusiness/index.html.
 * The form posts to /api/apply (functions/api/apply.js).
 */

const CAL_URL = 'https://cal.boardy.ai/zdeadex';
const SITE = 'https://zdeadex.com';

const TITLE = 'Two person business: Adrien Faguet';
const DESCRIPTION = 'Looking for sales angry enough to disrupt their market with me. I build the product, you sell it. 50/50.';

const BACKGROUND = [
  { name: 'Philidor', href: '/experience/philidor', logo: '/assets/logos/philidor.png', line: 'Founder. Institutional DeFi risk layer, building now.' },
  { name: 'StakeLab', href: '/experience/stakelab', logo: '/assets/logos/stakelab.png', line: 'Founder. Staking infrastructure managing $400M in assets.' },
  { name: 'Junction', href: '/experience/junction', logo: '/assets/logos/junction.png', line: 'Founder. Trading infrastructure across all blockchains and tokens.' },
  { name: 'Gymmy', href: '/projects/gymmy', logo: '/assets/logos/gymmy.png', line: 'Founder, built everything. Gym and studio software, live.' },
];

const SHIPPED = [
  { name: 'Paygram', href: '/projects/paygram' },
  { name: 'Struvo', href: '/projects/struvo' },
  { name: 'Mypump', href: '/projects/mypump' },
];

function field({ id, label, type = 'text', required = true, autocomplete, placeholder, textarea = false, rows = 3, max = 200, full = false }) {
  const req = required ? ' required' : '';
  const ac = autocomplete ? ` autocomplete="${autocomplete}"` : '';
  const ph = placeholder ? ` placeholder="${placeholder}"` : '';
  const control = textarea
    ? `<textarea id="${id}" name="${id}" rows="${rows}" maxlength="${max}"${req}${ph}></textarea>`
    : `<input id="${id}" name="${id}" type="${type}" maxlength="${max}"${req}${ac}${ph} />`;
  const opt = required ? '' : ' <span class="field__opt">optional</span>';
  return `<div class="field${full ? ' field--full' : ''}">
              <label for="${id}">${label}${opt}</label>
              ${control}
            </div>`;
}

function tpbPage({ head, atmosphere, ASSET_V }) {
  const extraHead = `
  <link rel="canonical" href="${SITE}/twopersonbusiness/" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${SITE}/twopersonbusiness/" />
  <meta property="og:title" content="${TITLE}" />
  <meta property="og:description" content="${DESCRIPTION}" />
  <meta property="og:image" content="${SITE}/me.jpg" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:site" content="@zdeadex" />
  <meta name="twitter:creator" content="@zdeadex" />
  <meta name="twitter:title" content="${TITLE}" />
  <meta name="twitter:description" content="${DESCRIPTION}" />
  <meta name="twitter:image" content="${SITE}/me.jpg" />
  <link rel="stylesheet" href="/tpb.css?v=${ASSET_V}" />
</head>`;

  const base = head(TITLE, DESCRIPTION, '/', false).replace(/\n<\/head>$/, extraHead);

  const background = BACKGROUND.map((b) => `
              <li>
                <a class="bg-item" href="${b.href}">
                  <span class="bg-item__logo"><img src="${b.logo}?v=${ASSET_V}" alt="" loading="lazy" /></span>
                  <span class="bg-item__text"><span class="bg-item__name">${b.name}</span><span class="bg-item__line">${b.line}</span></span>
                </a>
              </li>`).join('');

  const shipped = SHIPPED.map((s) => `<a href="${s.href}">${s.name}</a>`).join(', ');

  return `${base}
<body class="tpb">
  ${atmosphere()}
  <a class="skip" href="#content">Skip to content</a>
  <p class="home-link"><a href="/">zdeadex.com</a></p>
  <main id="content">
    <div class="wrap tpb__grid">
      <div class="tpb__main">
        <section class="pitch reveal">
          <h1>Are you the best salesperson in your field?</h1>
          <p class="pitch__sub">Or the best one at your company. You want to go out on your own, but you don't have time to do everything.</p>
          <p class="pitch__deal">I'm your cofounder. <span>50/50.</span></p>
          <div class="split">
            <div class="split__side">
              <p class="split__who">I build</p>
              <p>The product, the tech, and everything needed to sell it.</p>
            </div>
            <div class="split__side">
              <p class="split__who">You sell</p>
              <p>You sell the product and drive growth.</p>
            </div>
          </div>
        </section>

        <section class="apply reveal" id="apply" aria-labelledby="apply-title">
          <h2 id="apply-title">Apply</h2>
          <p class="apply__intro">Tell me what you sell and what you've closed. The rest we figure out on a call.</p>
          <form class="apply__form" id="apply-form" action="/api/apply" method="post" novalidate>
            <div class="apply__fields">
            ${field({ id: 'first_name', label: 'First name', autocomplete: 'given-name', max: 80 })}
            ${field({ id: 'last_name', label: 'Last name', autocomplete: 'family-name', max: 80 })}
            ${field({ id: 'email', label: 'Email', type: 'email', autocomplete: 'email', max: 160 })}
            ${field({ id: 'linkedin', label: 'LinkedIn', type: 'url', autocomplete: 'url', placeholder: 'https://linkedin.com/in/...', max: 200 })}
            ${field({ id: 'field', label: 'Field / industry', placeholder: 'SaaS, insurance, real estate, crypto...', max: 120 })}
            ${field({ id: 'company_role', label: 'Current company and role', placeholder: 'Acme, Account Executive', max: 160 })}
            ${field({ id: 'what_you_sell', label: 'What you sell', textarea: true, placeholder: 'The product, typical deal size, who you sell to', max: 1500, full: true })}
            ${field({ id: 'track_record', label: 'Track record', textarea: true, placeholder: 'Quota and attainment, revenue closed, best deals, rankings', max: 1500, full: true })}
            ${field({ id: 'idea', label: 'A market you want to disrupt', required: false, textarea: true, placeholder: 'What is broken in your market and why you would win', max: 1500, full: true })}
            </div>
            <div class="hp" aria-hidden="true"><label for="website">Website</label><input id="website" name="website" type="text" tabindex="-1" autocomplete="off" /></div>
            <div class="apply__actions">
              <button type="submit" class="tpb-btn tpb-btn--solid">Send application</button>
              <p class="apply__status" role="status" aria-live="polite"></p>
            </div>
          </form>
          <div class="apply__done" hidden tabindex="-1">
            <h2>Got it<span class="apply__done-name"></span>.</h2>
            <p>I will read it and get back to you. The fastest next step is a call, so grab a time on my calendar.</p>
            <a class="tpb-btn tpb-btn--solid" href="${CAL_URL}" target="_blank" rel="noopener">Book a call<span class="tpb-btn__arrow" aria-hidden="true">\u2197</span></a>
          </div>
        </section>
      </div>

      <aside class="tpb__side" aria-label="About Adrien">
        <div class="me reveal">
          <div class="me__top">
            <div class="me__photo"><img src="/me.jpg?v=${ASSET_V}" alt="Adrien Faguet" width="96" height="96" /></div>
            <div>
              <p class="me__name">Adrien Faguet</p>
              <p class="me__handle">Zdeadex</p>
              <p class="me__tag">Multi-founder. I build the product end to end.</p>
            </div>
          </div>
          <ul class="bg-list">${background}
          </ul>
          <p class="me__more">Also shipped ${shipped}.</p>
          <p class="me__more">Before that: blockchain developer at Ledger, head of integration at Ctrl Wallet, and a professional League of Legends player. I've helped scale startups from 1 to 900+ people.</p>
          <p class="me__more"><a href="/">See everything on zdeadex.com</a></p>
        </div>

        <div class="cal reveal" id="book">
          <p class="cal__title">Book a call</p>
          <p class="cal__text">Rather talk first? Pick a time on my calendar.</p>
          <a class="tpb-btn tpb-btn--solid cal__btn" href="${CAL_URL}" target="_blank" rel="noopener">Open my calendar<span class="tpb-btn__arrow" aria-hidden="true">\u2197</span></a>
          <p class="cal__note">Opens Boardy in a new tab.</p>
        </div>
      </aside>
    </div>
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <span>Adrien Faguet · Zdeadex</span>
      <nav class="site-footer__nav" aria-label="Socials">
        <a href="https://x.com/zdeadex" target="_blank" rel="noopener noreferrer">X</a>
        <a href="https://t.me/zdeadex" target="_blank" rel="noopener noreferrer">Telegram</a>
      </nav>
    </div>
  </footer>
  <script src="/tpb.js?v=${ASSET_V}"></script>
</body>
</html>
`;
}

module.exports = { tpbPage };
