// Shared footer links for Ethan's sites. Put this mount at the foot of a page:
//   <div data-ethan-footer></div>
//   <script defer src="https://ethansk.github.io/agentic-system/footer.js"></script>
(function () {
  "use strict";

  // The only place these links are edited. Every site picks up changes from here.
  const LABEL = "More from Ethan S-K";
  const LINKS = [
    ["Ethan’s setup", "https://ethansk.github.io/ethan-setup/"],
    ["Agentic System", "https://ethansk.github.io/agentic-system/"],
    ["Portfolio", "https://portosaurus.github.io/ethansk/"],
    ["GitHub", "https://github.com/EthanSK"],
    ["LinkedIn", "https://www.linkedin.com/in/ethansk/"],
  ];

  const CREDITS = {};
  const STYLE_ID = "ethan-footer-style";
  const FOOTER = "footer, [role='contentinfo']";

  // :not(#_) always matches and adds ID-level specificity, so host rules such as
  // "footer a:hover" can't restyle the row. "all: unset" then leaves only inherited
  // values, which is how the row takes on the host's font and ink in light or dark.
  const ROOT = "[data-ethan-footer]:not(#_)";
  const PARTS = `${ROOT} :is(nav, ul, li, a)`;
  const CSS = `
${ROOT}, ${PARTS} { all: unset; box-sizing: border-box; }
${ROOT}::before, ${ROOT}::after, ${PARTS}::before, ${PARTS}::after { all: unset; content: none; }

/* Keeps its own height in flex, grid and fixed-height layouts, and stays in the flow. */
${ROOT} {
  display: block;
  position: relative;
  clear: both;
  flex: none;
  align-self: stretch;
  justify-self: stretch;
  grid-column: 1 / -1;
  min-width: 0;
  max-width: 100%;
}
${ROOT}:empty, ${ROOT}[hidden] { display: none; }

${ROOT} nav {
  display: block;
  padding: 14px max(16px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
  font-size: clamp(13px, 0.9em, max(16px, 1rem));
  line-height: 1.4;
  letter-spacing: normal;
  word-spacing: normal;
  text-indent: 0;
  text-transform: none;
  white-space: normal;
  pointer-events: auto;
}
${ROOT} nav::before {
  content: "";
  display: block;
  height: 1px;
  max-width: 480px;
  margin: 0 auto 10px;
  background: linear-gradient(90deg, transparent, currentColor, transparent);
  opacity: 0.3;
}

${ROOT} ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0 clamp(18px, 3vw, 30px);
  list-style: none;
}
${ROOT} li { display: block; max-width: 100%; }

${ROOT} a {
  display: block;
  padding: 7px 0;
  cursor: pointer;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, currentColor 32%, transparent);
  text-decoration-thickness: 1px;
  text-underline-offset: 0.3em;
}
${ROOT} a:hover { text-decoration-color: currentColor; }
${ROOT} a:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
  border-radius: 3px;
  text-decoration-color: currentColor;
}

@media (any-pointer: coarse) {
  ${ROOT} a { padding: 13px 0; }
}
@media (max-height: 480px) {
  ${ROOT} nav { padding-top: 4px; padding-bottom: max(4px, env(safe-area-inset-bottom)); }
  ${ROOT} nav::before { margin-bottom: 2px; }
}
`;

  // Treats http/https, www, letter case and a trailing slash as the same address.
  // Queries and fragments still count, so a deep link doesn't hide the main link.
  function addressOf(href) {
    try {
      const url = new URL(href, document.baseURI);
      const host = url.host.replace(/^www\./, "");
      const path = url.pathname.replace(/\/(index\.html)?$/, "");
      return (host + path).toLowerCase() + url.search + url.hash;
    } catch {
      return "";
    }
  }

  function footerFor(mount) {
    const around = mount.closest(FOOTER);
    if (around) return around;
    const before = mount.previousElementSibling;
    return before && before.matches(FOOTER) ? before : null;
  }

  function render(mount) {
    if (mount.firstElementChild) return; // Already rendered by an earlier run.

    const footer = footerFor(mount);
    const present = new Set(
      footer ? Array.from(footer.querySelectorAll("a[href]"), (a) => addressOf(a.getAttribute("href"))) : []
    );
    const links = LINKS.filter(([, href]) => !present.has(addressOf(href)));
    if (!links.length) return;

    const nav = document.createElement("nav");
    nav.setAttribute("aria-label", LABEL);
    const list = document.createElement("ul");
    for (const [text, href] of links) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = href;
      link.textContent = text;
      item.append(link);
      list.append(item);
    }
    nav.append(list);
    mount.append(nav);
  }

  // A host can supply its own link layout while keeping this same set of destinations.
  for (const list of document.querySelectorAll("[data-ethan-links]")) {
    const template = list.querySelector("template");
    if (!template || !template.content.querySelector("a [data-label]")) continue;
    const items = LINKS.map(([text, href]) => {
      const item = template.content.cloneNode(true);
      item.querySelector("a").href = href;
      item.querySelector("[data-label]").textContent = text;
      return item;
    });
    list.replaceChildren(...items);
  }

  const mounts = document.querySelectorAll("div[data-ethan-footer]");
  if (mounts.length && !document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.append(style);
  }
  mounts.forEach(render);
  // A page may provide all five links itself. Credits still go below the last row.
  // Use the project path on Pages, including subpages, and an explicit key for custom domains. — GPT-6.3 Astra
  function showCredits() {
    const custom = document.querySelector('[data-ethan-site]');
    const name = custom?.dataset.ethanSite || location.pathname.split('/')[1];
    const key = name.toLowerCase();
    if (!Object.hasOwn(CREDITS, key) || document.querySelector('[data-ethan-credits]')) return;
    const links = document.querySelector('[data-ethan-links]');
    const container = Array.from(document.querySelectorAll('div[data-ethan-footer]')).at(-1)
      || links?.closest(FOOTER) || links;
    if (!container) return;
    const { label, history } = CREDITS[key];
    const host = document.createElement('div');
    host.setAttribute('data-ethan-credits', '');
    // Keep both lines legible across the game's rainbow footer. — GPT-6.3 Astra
    if (key === 'ye-olde-meme-game-2-public') host.setAttribute('data-gradient', '');
    if (key === 'gong-room') host.setAttribute('data-player-clearance', '');
    const root = host.attachShadow({ mode: 'open' });
    // Site styles range from a mock desktop to a theatre. Keep the host's ink and
    // font, with a private layout and a native modal for focus, Escape and scrolling. — GPT-6.3 Astra
    const styles = `
      :host { display:block; flex:0 0 auto; grid-column:1/-1; width:100%; min-width:0;
        position:relative; text-align:center; pointer-events:auto; text-transform:none;
        letter-spacing:normal; white-space:normal; line-height:1.4; text-indent:0; }
      button { font:inherit; color:inherit; background:none; border:0; cursor:pointer; }
      button:focus-visible,a:focus-visible { outline:2px solid currentColor; outline-offset:3px; }
      #by { font-size:max(12px,.75rem); line-height:1.45; padding:5px 14px; min-height:46px;
        max-width:100%; overflow-wrap:anywhere; margin:0 auto max(10px,env(safe-area-inset-bottom));
        text-decoration:underline dotted color-mix(in srgb,currentColor 55%,transparent);
        text-underline-offset:3px; }
      :host([data-gradient]) #by { color:white; background:#151122e6; border-radius:10px; }
      :host([data-player-clearance]) { padding-bottom:24px; }
      :host([data-theme-credit]) { padding-top:16px; }
      #by:hover,#by:focus-visible { text-decoration:underline; text-underline-offset:3px; }
      dialog { width:min(25rem,calc(100% - 32px)); max-height:80vh; max-height:80dvh;
        box-sizing:border-box; border:1px solid #8886; border-radius:18px; padding:0;
        background:Canvas; color:CanvasText; color-scheme:light dark;
        text-align:left; font:400 15px/1.5 system-ui,sans-serif; overflow:auto;
        box-shadow:0 22px 80px #0005; overscroll-behavior:contain; overflow-wrap:anywhere; }
      dialog::backdrop { background:rgb(10 12 18 / 58%); }
      header { display:flex; align-items:center; justify-content:space-between; gap:10px;
        position:sticky; top:0; padding:10px 14px 10px 22px; background:Canvas; border-bottom:1px solid #8885; }
      h2 { font-size:18px; margin:0; letter-spacing:-.02em; }
      #close { min-height:44px; padding:0 10px; border-radius:12px; font-size:14px; font-weight:600; }
      #close:hover { background:#8882; }
      p { margin:16px 22px 0; font-size:14px; }
      ol { margin:0; padding:0 22px; list-style:none; }
      li { padding:16px 0; }
      li+li { border-top:1px solid #8885; }
      strong { display:inline-block; margin-bottom:5px; font-size:14px; }
      a { display:block; width:fit-content; padding:9px 0; font-size:14px; color:inherit; text-underline-offset:3px; }
    `;
    if ('adoptedStyleSheets' in root && 'replaceSync' in CSSStyleSheet.prototype) {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(styles);
      root.adoptedStyleSheets = [sheet];
    } else {
      const style = document.createElement('style');
      style.textContent = styles;
      root.append(style);
    }
    // These fragments are generated only from checked public fields at build time. — GPT-6.3 Astra
    const button = document.createElement('button');
    button.id = 'by';
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-describedby', 'heading');
    button.innerHTML = label;
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-labelledby', 'heading');
    dialog.innerHTML = `<header><h2 id="heading">Website history</h2><button type="button" id="close" autofocus>Close</button></header><p>Credits cover the design and code of this website.</p>${history}`;
    button.addEventListener('click', () => {
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    dialog.querySelector('#close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', event => event.stopPropagation());
    root.append(button, dialog);
    // The setup directory keeps its disclaimer after the links. — GPT-6.3 Astra
    const disclaimer = container.parentElement?.querySelector(':scope > .beta-disclaimer');
    // Cayman inserts its own credit after the Markdown. Keep the links beside
    // the existing setup link and the model credit after the theme's last line.
    const themeCredit = key === 'menu-bar-dock' && document.querySelector('footer .site-footer-credits');
    if (themeCredit) {
      host.setAttribute('data-theme-credit', '');
      themeCredit.closest('footer').after(host);
    } else if (disclaimer) disclaimer.after(host);
    else container.append(host);
  }

  showCredits();

  // Docusaurus replaces the whole footer during client-side navigation. Only
  // watch those sites and leave a mounted footer alone. — GPT-6.3 Astra
  const docs = document.getElementById('__docusaurus');
  if (docs) {
    const observer = new MutationObserver(() => {
      if (docs.querySelector('[data-ethan-credits]')) return;
      const mount = docs.querySelector('div[data-ethan-footer]');
      if (!mount) return;
      render(mount);
      showCredits();
    });
    observer.observe(docs, { childList: true, subtree: true });
  }
}());
