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
  if (!mounts.length) return;

  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.append(style);
  }
  mounts.forEach(render);
}());
