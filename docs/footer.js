// Generated from src/footer.js and src/credits.json by scripts/credits.ts.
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

  const CREDITS = {"3000ad-alignment-course":{"label":"Designed by Unknown<br>Written by Unknown","history":"<ol><li><strong><time datetime=\"2026-03-15\">15 Mar 2026</time> · Current</strong><br>Designed by Unknown<br>Written by Unknown</li></ol>"},"agent-bridge":{"label":"Designed by Claude Opus 4.6<br>Written by Claude Opus 4.6","history":"<ol><li><strong><time datetime=\"2026-04-15\">15 Apr 2026</time> · Current</strong><br>Designed by Claude Opus 4.6<br>Written by Claude Opus 4.6<a href=\"https://github.com/EthanSK/agent-bridge/tree/c5b0c37529a23503a957367a860e024cd0c9b012\">Source code</a></li><li><strong><time datetime=\"2026-04-12\">12 Apr 2026</time></strong><br>Designed by Claude Opus 4.6<br>Written by Claude Opus 4.6<a href=\"https://github.com/EthanSK/agent-bridge/tree/888de105b59cb15480177f420a961a39375b06a3\">Source code</a></li></ol>"},"agentflow":{"label":"Designed by Claude Fable 5.2<br>Written by Claude Opus 5.5","history":"<ol><li><strong><time datetime=\"2026-12-10\">10 Dec 2026</time> · Current</strong><br>Designed by Claude Fable 5.2<br>Written by Claude Opus 5.5<a href=\"https://github.com/EthanSK/AgentFlow/tree/42d58b2b2407be98bc4a7e17cfea828520b8a8c3\">Source code</a></li><li><strong><time datetime=\"2026-10-22\">22 Oct 2026</time></strong><br>Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5<a href=\"https://github.com/EthanSK/AgentFlow/tree/c917724147a70a1b96020bee4370de05e4e89845\">Source code</a></li></ol>"},"agentic-air-frying":{"label":"Designed by Claude Fable 5.2<br>Written by GPT-6.2 Sol","history":"<ol><li><strong><time datetime=\"2026-12-10\">10 Dec 2026</time> · Current</strong><br>Designed by Claude Fable 5.2<br>Written by GPT-6.2 Sol<a href=\"https://github.com/EthanSK/agentic-air-frying/tree/af5032dd98d049dd55cd1fb24c8c8cfac2c31913\">Source code</a></li><li><strong><time datetime=\"2026-11-18\">18 Nov 2026</time></strong><br>Designed by GPT-6.2 Sol<br>Written by GPT-6.2 Sol<a href=\"https://github.com/EthanSK/agentic-air-frying/tree/283d593c35e796c08bd354f796d10afcdb11ee44\">Source code</a></li></ol>"},"agentic-dj":{"label":"Designed by GPT-5.6 Sol<br>Written by GPT-5.6 Sol","history":"<ol><li><strong><time datetime=\"2026-09-18\">18 Sept 2026</time> · Current</strong><br>Designed by GPT-5.6 Sol<br>Written by GPT-5.6 Sol<a href=\"https://github.com/EthanSK/agentic-dj/tree/b86566f32e60d573afee3f601bcaf61edd75ca7e\">Source code</a></li></ol>"},"agentic-mouse":{"label":"Designed by Claude Opus 5.6<br>Written by Claude Opus 5.6","history":"<ol><li><strong><time datetime=\"2026-12-21\">21 Dec 2026</time> · Current</strong><br>Designed by Claude Opus 5.6<br>Written by Claude Opus 5.6<a href=\"https://github.com/EthanSK/agentic-mouse/tree/82f0c326a46d9afba29555308c6ea95279a08c0a\">Source code</a></li><li><strong><time datetime=\"2026-09-05\">5 Sept 2026</time></strong><br>Designed by GPT-6 Astra<br>Written by GPT-6 Astra<a href=\"https://github.com/EthanSK/agentic-mouse/tree/5d3ba2406584f62541ac9f27adb617f4f022c0f4\">Source code</a></li><li><strong><time datetime=\"2026-08-14\">14 Aug 2026</time> · Edition 2</strong><br>Designed by GPT-5.6 Sol<br>Written by GPT-5.6 Sol<a href=\"https://github.com/EthanSK/agentic-mouse/tree/25ffc470754a3546af1d3dc2f644ab3db2512e49\">Source code</a></li><li><strong><time datetime=\"2026-08-14\">14 Aug 2026</time> · Edition 1</strong><br>Designed by GPT-5.6 Sol<br>Written by GPT-5.6 Sol<a href=\"https://github.com/EthanSK/agentic-mouse/tree/5198226244850bc6ad1369adcf381cc0640778d9\">Source code</a></li><li><strong><time datetime=\"2026-08-06\">6 Aug 2026</time></strong><br>Designed by GPT-5.6 Terra<br>Written by GPT-5.6 Terra<a href=\"https://github.com/EthanSK/agentic-mouse/tree/a925dd04dfb60e54a42ed84fec08dada334de50f\">Source code</a></li></ol>"},"agentic-system":{"label":"Designed by Claude Opus 5.6<br>Written by Claude Opus 5.6","history":"<ol><li><strong><time datetime=\"2026-12-21\">21 Dec 2026</time> · Current</strong><br>Designed by Claude Opus 5.6<br>Written by Claude Opus 5.6<a href=\"https://github.com/EthanSK/agentic-system/tree/21e95da2349708b8040d7c7ce31b0f8747297b66\">Source code</a></li><li><strong><time datetime=\"2026-12-19\">19 Dec 2026</time> · Edition 2</strong><br>Designed by GPT-6.3 Astra<br>Written by GPT-6.3 Astra<a href=\"https://github.com/EthanSK/agentic-system/tree/e994a2f9f99426dd1b8671a9416898923d5a1aa7\">Source code</a></li><li><strong><time datetime=\"2026-12-19\">19 Dec 2026</time> · Edition 1</strong><br>Designed by GPT-6.3 Astra<br>Written by GPT-6.3 Astra<a href=\"https://github.com/EthanSK/agentic-system/tree/a095be3d3e5de067bdf3e9ba0bc20875f69957e8\">Source code</a></li></ol>"},"codex-backup-info":{"label":"Designed by GPT-6.1 Sol<br>Written by GPT-6.1 Sol","history":"<ol><li><strong><time datetime=\"2026-11-11\">11 Nov 2026</time> · Current</strong><br>Designed by GPT-6.1 Sol<br>Written by GPT-6.1 Sol<a href=\"https://github.com/EthanSK/codex-backup-info/tree/eecbf340d6c22e32d50c428dbacc61acd2ff1b67\">Source code</a></li></ol>"},"codex-model-bar":{"label":"Designed by GPT-6.2 Sol<br>Written by GPT-6.2 Sol","history":"<ol><li><strong><time datetime=\"2026-11-22\">22 Nov 2026</time> · Current</strong><br>Designed by GPT-6.2 Sol<br>Written by GPT-6.2 Sol<a href=\"https://github.com/EthanSK/codex-model-bar/tree/3235b3d66f832e13ea81a17a9c2ae2e564162667\">Source code</a></li><li><strong><time datetime=\"2026-09-24\">24 Sept 2026</time></strong><br>Designed by GPT-6 Sol<br>Written by GPT-6 Sol<a href=\"https://github.com/EthanSK/codex-model-bar/tree/ceace976bfb13bf4c4357b792e8a33ecfdca340e\">Source code</a></li></ol>"},"control-hand":{"label":"Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5","history":"<ol><li><strong><time datetime=\"2026-12-06\">6 Dec 2026</time> · Current</strong><br>Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5<a href=\"https://github.com/EthanSK/control-hand/tree/a7e8b604138d0bb3b686912a077ee9cdbe047c44\">Source code</a></li></ol>"},"ethan-setup":{"label":"Designed by GPT-6 Astra<br>Written by GPT-6 Astra","history":"<ol><li><strong><time datetime=\"2026-09-08\">8 Sept 2026</time> · Current</strong><br>Designed by GPT-6 Astra<br>Written by GPT-6 Astra<a href=\"https://github.com/EthanSK/ethan-setup/tree/3b4fa8769e7cd5868822538c5cb28ab1a67ef7eb\">Source code</a></li></ol>"},"ethans-delivery-rankings":{"label":"Designed by Claude Opus 5<br>Written by Claude Opus 5","history":"<ol><li><strong><time datetime=\"2026-09-01\">1 Sept 2026</time> · Edition 2 · Current</strong><br>Designed by Claude Opus 5<br>Written by Claude Opus 5<a href=\"https://github.com/EthanSK/ethans-delivery-rankings/tree/01952c97b11148326a3734a39d8bf2bf679e345f\">Source code</a></li><li><strong><time datetime=\"2026-09-01\">1 Sept 2026</time> · Edition 1</strong><br>Designed by Claude Opus 5<br>Written by Claude Opus 5<a href=\"https://github.com/EthanSK/ethans-delivery-rankings/tree/ea1ceb915fa464504d4631b0c4e63e02847cf4e3\">Source code</a></li></ol>"},"gong-room":{"label":"Designed by Claude Opus 5.6<br>Written by Claude Opus 5.6","history":"<ol><li><strong><time datetime=\"2026-12-24\">24 Dec 2026</time> · Current</strong><br>Designed by Claude Opus 5.6<br>Written by Claude Opus 5.6<a href=\"https://github.com/EthanSK/gong-room/tree/462d67a8b0b00799ce0fbf254cc8ac5be5e3417b\">Source code</a></li></ol>"},"hey-mac":{"label":"Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5","history":"<ol><li><strong><time datetime=\"2026-10-28\">28 Oct 2026</time> · Current</strong><br>Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5<a href=\"https://github.com/EthanSK/hey-mac/tree/aa07ee95acf7000b468f3a1268a912f08624c8cf\">Source code</a></li></ol>"},"honest-comments":{"label":"Designed by Claude Opus 4.8<br>Written by Claude Opus 4.8","history":"<ol><li><strong><time datetime=\"2026-06-19\">19 Jun 2026</time> · Current</strong><br>Designed by Claude Opus 4.8<br>Written by Claude Opus 4.8<a href=\"https://github.com/EthanSK/honest-comments/tree/bd342a76fd2ccd3c2684aac39cdf78d32808421c\">Source code</a></li></ol>"},"lights-action":{"label":"Designed by GPT-6.3 Astra<br>Written by GPT-6.3 Astra","history":"<ol><li><strong><time datetime=\"2026-12-18\">18 Dec 2026</time> · Current</strong><br>Designed by GPT-6.3 Astra<br>Written by GPT-6.3 Astra<a href=\"https://github.com/EthanSK/lights-action/tree/7bc0c7b9c81406729fb144e04c82584559045b42\">Source code</a></li><li><strong><time datetime=\"2026-12-13\">13 Dec 2026</time></strong><br>Designed by GPT-6.3 Astra<br>Written by GPT-6.3 Astra<a href=\"https://github.com/EthanSK/lights-action/tree/8ef7bb5d192ce309eb66a26ab0352a38c6459517\">Source code</a></li></ol>"},"magic-wand":{"label":"Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5","history":"<ol><li><strong><time datetime=\"2026-10-27\">27 Oct 2026</time> · Current</strong><br>Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5<a href=\"https://github.com/EthanSK/magic-wand/tree/263e2982faed068166a128dd9edba2bdfea20bc9\">Source code</a></li><li><strong><time datetime=\"2026-10-16\">16 Oct 2026</time></strong><br>Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5<a href=\"https://github.com/EthanSK/magic-wand/tree/f109b44ca96811bb736deebce678b9fd2c9e1995\">Source code</a></li></ol>"},"master-agent-instructions":{"label":"Designed by Claude Opus 5.6<br>Written by Claude Opus 5.6","history":"<ol><li><strong><time datetime=\"2026-12-27\">27 Dec 2026</time> · Edition 2 · Current</strong><br>Designed by Claude Opus 5.6<br>Written by Claude Opus 5.6<a href=\"https://github.com/EthanSK/master-agent-instructions/tree/3a448149bb460cfbc2cd9a08150b152b0eb4b43a\">Source code</a></li><li><strong><time datetime=\"2026-12-27\">27 Dec 2026</time> · Edition 1</strong><br>Designed by Claude Opus 5.6<br>Written by Claude Opus 5.6<a href=\"https://github.com/EthanSK/master-agent-instructions/tree/d3c9059ca74570bf8213fcfa86c7f75386fc635a\">Source code</a></li></ol>"},"menu-bar-dock":{"label":"Designed by Unknown<br>Written by Unknown","history":"<ol><li><strong><time datetime=\"2021-04-10\">10 Apr 2021</time> · Current</strong><br>Designed by Unknown<br>Written by Unknown<a href=\"https://github.com/EthanSK/Menu-Bar-Dock/tree/4b55c35c302503b756e183726b8cc3974ef57d39\">Source code</a></li></ol>"},"obscene":{"label":"Designed by Unknown<br>Written by Unknown","history":"<ol><li><strong><time datetime=\"2026-04-10\">10 Apr 2026</time> · Current</strong><br>Designed by Unknown<br>Written by Unknown<a href=\"https://github.com/EthanSK/OBScene/tree/31b72187d045adb07aa5188877bd61c503786f89\">Source code</a></li></ol>"},"outstanding-items":{"label":"Designed by Unknown<br>Written by Unknown","history":"<ol><li><strong><time datetime=\"2026-08-07\">7 Aug 2026</time> · Edition 2 · Current</strong><br>Designed by Unknown<br>Written by Unknown<a href=\"https://github.com/EthanSK/outstanding-items/tree/842aad3624e6c453278b180126083542ae9403fe\">Source code</a></li><li><strong><time datetime=\"2026-08-07\">7 Aug 2026</time> · Edition 1</strong><br>Designed by Claude Opus 5<br>Written by Claude Opus 5<a href=\"https://github.com/EthanSK/outstanding-items/tree/7ac874a1b71211df2cef1f3cd68dc879b226953f\">Source code</a></li></ol>"},"producer-player":{"label":"Designed by Unknown<br>Written by Unknown","history":"<ol><li><strong><time datetime=\"2026-03-16\">16 Mar 2026</time> · Current</strong><br>Designed by Unknown<br>Written by Unknown<a href=\"https://github.com/EthanSK/producer-player/tree/2736269121d3d5f486e3b9e0b08bcfef3acfc7fe\">Source code</a></li><li><strong><time datetime=\"2026-03-09\">9 Mar 2026</time></strong><br>Designed by Unknown<br>Written by Unknown<a href=\"https://github.com/EthanSK/producer-player/tree/d754c3b81d8fe605ea274055b35644d50ea04963\">Source code</a></li></ol>"},"repost-with-agent":{"label":"Designed by GPT-5.5<br>Written by GPT-5.5","history":"<ol><li><strong><time datetime=\"2026-05-05\">5 May 2026</time> · Current</strong><br>Designed by GPT-5.5<br>Written by GPT-5.5<a href=\"https://github.com/EthanSK/Repost-with-agent/tree/b783d035ede109e59a4e6156dd474a821d6fc1f1\">Source code</a></li></ol>"},"response-preferences":{"label":"Designed by GPT-6 Astra<br>Written by GPT-6 Astra","history":"<ol><li><strong><time datetime=\"2026-09-07\">7 Sept 2026</time> · Current</strong><br>Designed by GPT-6 Astra<br>Written by GPT-6 Astra<a href=\"https://github.com/EthanSK/response-preferences/tree/a09aade5647b264f0e58246d90b479fa2d7a3d2a\">Source code</a></li><li><strong><time datetime=\"2026-09-06\">6 Sept 2026</time></strong><br>Designed by GPT-6 Astra<br>Written by GPT-6 Astra<a href=\"https://github.com/EthanSK/response-preferences/tree/a76bb5f0092633683420315857113308484e587a\">Source code</a></li></ol>"},"restream-chat-plus-plus":{"label":"Designed by Unknown<br>Written by Unknown","history":"<ol><li><strong><time datetime=\"2026-05-15\">15 May 2026</time> · Current</strong><br>Designed by Unknown<br>Written by Unknown<a href=\"https://github.com/EthanSK/restream-chat-plus-plus/tree/cbac66bb282275ea1aad21742033224d70ec6e5c\">Source code</a></li></ol>"},"scarlett-headset-relay":{"label":"Designed by GPT-6.3 Astra<br>Written by GPT-6.3 Astra","history":"<ol><li><strong><time datetime=\"2026-12-15\">15 Dec 2026</time> · Current</strong><br>Designed by GPT-6.3 Astra<br>Written by GPT-6.3 Astra<a href=\"https://github.com/EthanSK/scarlett-headset-relay/tree/88daea9fc6d270ced179b7d61c512639d13a0716\">Source code</a></li></ol>"},"soundpost":{"label":"Designed by Claude Opus 5.6<br>Written by Claude Opus 5.6","history":"<ol><li><strong><time datetime=\"2026-12-26\">26 Dec 2026</time> · Current</strong><br>Designed by Claude Opus 5.6<br>Written by Claude Opus 5.6<a href=\"https://github.com/EthanSK/soundpost/tree/67edf36361b24081ee47c4c38da1d348b6d3d99f\">Source code</a></li></ol>"},"stats-widget-from-website":{"label":"Designed by Unknown<br>Written by Unknown","history":"<ol><li><strong><time datetime=\"2026-04-29\">29 Apr 2026</time> · Current</strong><br>Designed by Unknown<br>Written by Unknown<a href=\"https://github.com/EthanSK/stats-widget-from-website/tree/25cc85ef34252d504d63bcc4ee5abe8fc0f750d9\">Source code</a></li></ol>"},"tame-impala-agentic-training":{"label":"Designed by Claude Fable 5.1<br>Written by Claude Fable 5.1","history":"<ol><li><strong><time datetime=\"2026-09-08\">8 Sept 2026</time> · Current</strong><br>Designed by Claude Fable 5.1<br>Written by Claude Fable 5.1<a href=\"https://github.com/EthanSK/tame-impala-agentic-training/tree/5e4da4461983081c371c7d80f894a7c66f3d5940\">Source code</a></li></ol>"},"the-fleet":{"label":"Designed by GPT-6.3 Astra<br>Written by GPT-6.3 Astra","history":"<ol><li><strong><time datetime=\"2026-12-14\">14 Dec 2026</time> · Current</strong><br>Designed by GPT-6.3 Astra<br>Written by GPT-6.3 Astra<a href=\"https://github.com/EthanSK/the-fleet/tree/d1c15794a6d29c51e14604d2290e0dd328397b3c\">Source code</a></li><li><strong><time datetime=\"2026-12-13\">13 Dec 2026</time></strong><br>Designed by GPT-6.3 Astra<br>Written by GPT-6.3 Astra<a href=\"https://github.com/EthanSK/the-fleet/tree/b79cdc897f5c120beff36f0bbfac189d68f498a3\">Source code</a></li></ol>"},"voice-mode-skill":{"label":"Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5","history":"<ol><li><strong><time datetime=\"2026-12-08\">8 Dec 2026</time> · Current</strong><br>Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5<a href=\"https://github.com/EthanSK/voice-mode-skill/tree/6571c49b8525580d5faef1013a193a28ca171434\">Source code</a></li><li><strong><time datetime=\"2026-12-07\">7 Dec 2026</time> · Edition 2</strong><br>Designed by Claude Fable 5.2<br>Written by Claude Fable 5.2<a href=\"https://github.com/EthanSK/voice-mode-skill/tree/7226f50afa0d84099cba921a91affefa9d15f203\">Source code</a></li><li><strong><time datetime=\"2026-12-07\">7 Dec 2026</time> · Edition 1</strong><br>Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5<a href=\"https://github.com/EthanSK/voice-mode-skill/tree/7deb0395f1ffef257277d57617f7551e20d6e422\">Source code</a></li></ol>"},"whats-next":{"label":"Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5","history":"<ol><li><strong><time datetime=\"2026-12-07\">7 Dec 2026</time> · Edition 2 · Current</strong><br>Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5<a href=\"https://github.com/EthanSK/whats-next/tree/fa740e3fdceb3f74edd74ecd0fc438b2595495f8\">Source code</a></li><li><strong><time datetime=\"2026-12-07\">7 Dec 2026</time> · Edition 1</strong><br>Designed by Claude Opus 5.5<br>Written by Claude Opus 5.5<a href=\"https://github.com/EthanSK/whats-next/tree/f006f25e74e524ab92878d482f4d10932b6db24d\">Source code</a></li></ol>"},"ye-olde-meme-game-2-public":{"label":"Designed by Unknown<br>Written by Unknown","history":"<ol><li><strong><time datetime=\"2023-11-08\">8 Nov 2023</time> · Current</strong><br>Designed by Unknown<br>Written by Unknown<a href=\"https://github.com/EthanSK/Ye-Olde-Meme-Game-2-Public/tree/fb61e58c006891cebcaa4b58a008e20799c996a5\">Source code</a></li></ol>"}};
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
