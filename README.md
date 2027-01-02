# [Agentic System](https://ethansk.github.io/agentic-system/)

[![Agentic System’s map of apps](docs/media/preview.jpg)](https://ethansk.github.io/agentic-system/)

Point at your screen and tell your AI what you want. One press with Agentic Mouse starts Agent Flow. Select text or take a screenshot as you speak, and your agent gets the context alongside your words. Hey Mac lets you talk it through hands-free. The Magic Wand prototype brings the same controls across the room.

[Watch the overview](https://ethansk.github.io/agentic-system/#video/overview) · [Explore the controls](https://ethansk.github.io/agentic-system/#workflow/overview) · [Browse the directory](https://ethansk.github.io/agentic-system/#apps)

## Explore the setup

- Hover over a line or focus its square to see what connects two tools. On a phone, tap the square. Follow the link from Codex to [Codex Model Bar](https://ethansk.github.io/codex-model-bar/) to find the model and speed controls.
- [Search all connections](https://ethansk.github.io/agentic-system/#connections) by app or action. The map shows a selection. The [connection list](src/connections.ts) supplies the line explanations, both app panels, search and the full list. Apps used in the same task are listed separately.
- Select **Agent Flow** on the map. Open a workflow to jump to the step where it takes part. Follow the other apps, or use Back to return to the same example.
- In **Workflows**, select an app on a line to highlight every task that uses it. Select **Open app** to explore its role. Use the close button or press Escape in Workflows to clear the highlight.
- Compare [asking a remote agent](https://ethansk.github.io/agentic-system/#workflow/machines/2) with [sending a test run](https://ethansk.github.io/agentic-system/#workflow/machines/3). The first needs someone who can see the problem. The second needs a machine that can run the command.
- Try a task like “screenshot” in Search. Press `/` to open search, use the arrow keys to switch steps and press Escape to close a panel. Each film has English captions, a linked transcript and a written walkthrough.
- [Hear Codex over Spotify](https://ethansk.github.io/agentic-system/#workflow/music) and see [how Soundpost connects to the other apps](https://ethansk.github.io/agentic-system/#connections/soundpost). Compare a spoken reply with a [Gong Room send sound](https://ethansk.github.io/agentic-system/#workflow/gong) or try the optional [Chrome video pause](https://ethansk.github.io/agentic-system/#workflow/reply-pause).
- [Choose a review profile](https://ethansk.github.io/agentic-system/#review-profiles) and [review agent-written code in VS Code](https://ethansk.github.io/agentic-system/#workflow/wand-review). The choice changes the advice at each step and resets when the page reloads.
- [Recover missed speech](https://ethansk.github.io/agentic-system/#workflow/recording) if a dictation ends early. Follow the link in the workflow to see how to set up separate audio tracks in OBS++.
- [Daily Health Check](https://ethansk.github.io/agentic-system/#daily-health-check) is a side note under Apps & Skills. Try the public skill with sample data before choosing what to check on your own computer.
- [Try the purple and blue pointer](https://ethansk.github.io/agentic-system/#pointer). Copy the fill and outline codes into macOS yourself. The site only shows a preview.
- For the physical setup, see [Ethan’s desk and hardware](https://ethansk.github.io/ethan-setup/).

The site is a public illustrated guide. Examples use invented interface content. Some projects are experiments or need a particular build. Each entry links to the relevant public project. The site has no access to personal agents, messages, audio inputs or files. The map remembers a motion preference in the browser.

## Maintaining the site

Use Node.js 24 or later. The site is built from TypeScript, CSS and local media. Visitors need only a web browser.

```sh
npm ci --ignore-scripts
npm run build
npm test
npm run preview
```

Open [the local preview](http://127.0.0.1:43759/agentic-system/). The preview rebuilds on source edits and reloads an open tab when the output changes and playback is idle. See [testing](TESTING.md) for browser checks. The site is static. It uses the Microgramma font already hosted on Ethan’s GitHub Pages domain. The first build downloads that same font and verifies its checksum. Michroma is bundled and covers the headings too if the shared font is unavailable.

| Edit | What it drives |
| --- | --- |
| [Colour palette](src/palette.json) and [paint texture](studio/wash.ts) | The map, fallback symbols, workflow diagrams, sculpture, share image, films and posters |
| [Project artwork importer](scripts/artwork.ts) | App icons across the site and social cards in the project panels |
| [App records](src/apps.ts) | Names, colours, roles, public link keys, examples and the order of frequently used apps |
| [Narrated workflows](src/stories.ts) | The script for each scene, chapter labels, captions, transcripts and step panels |
| [Other workflows](src/examples.ts) | Written tasks, examples and extra detail |
| [Code review profiles](src/review.ts) | Review advice, the Magic Wand walkthrough and the gesture shown in Better Git’s connection |
| [Library](src/library.ts) | Mac pointer colours and previews, search, relationships, shared site identity and links between views |
| [Handoff descriptions](src/connections.ts) and [interactive map](src/map.ts) | Explanations shared by the lines and app guides |
| [Icon mosaic](scripts/brand.ts) | The S and both sizes of tab and home screen artwork |
| [App connections](src/wiring.ts), [map and diagrams](scripts/illustrations.ts) and [Blender model](studio/assembly.py) | The app positions, connecting wires, workflow illustrations and the central sculpture |
| [Typefaces](studio/typeface.ts) | Shared display font, bundled UI fonts and film lettering |
| [Page builder](scripts/build.ts), [interactions](src/main.ts) and [styles](src/style.css) | Page structure, navigation, media controls and responsive layout |

Edit `featuredApps` in the [app records](src/apps.ts) to change the first entries. The page, search results and category filters follow the same order. **Show all** includes occasional tools such as Agentic Air Frying.

The generated [public links](src/links.json) record the source revision. To refresh, run `node scripts/links.ts <full-commit-sha>` with a commit of [Ethan’s setup directory](https://github.com/EthanSK/ethan-setup). The same command imports the head and hardware photos from that revision. Inspect the new destinations and images, then rebuild. App records can also point directly to a project or marketplace listing.

### Website credits

[Site histories](src/credits.json) are the editable record for the [shared footer](src/footer.js). The last entry supplies both current lines. The same entries generate the history, newest first. “Written by” covers the code of the website. The models behind the featured apps, videos or articles may be different.

For a new site, add the following at the bottom. Replace `project-name` with the repository name, preserving case. Existing GitHub Pages sites can use the first path segment as their key. Custom domains need the explicit key.

```html
<div data-ethan-footer data-ethan-site="project-name"></div>
<script defer src="https://ethansk.github.io/agentic-system/footer.js"></script>
```

For a launch, substantial redesign or rewrite, verify the actual models and date from the work that produced the site. Run the command from this repository. The values below are placeholders. Supply both roles on launch and omit any unchanged role later. Pass `unknown` for an unverified role.

```sh
node scripts/credits.ts project-name YYYY-MM-DD --design "Design model" --writing "Coding model"
node scripts/credits.ts project-name YYYY-MM-DD --design "New design model"
npm run build
npm test
```

Optionally add `--source` with the full commit ID of that edition **only after verifying anonymous access to its public GitHub tree**. This is a source snapshot. Keep private evidence and private revisions out of all public files. Ordinary fixes, releases and rebuilds keep the existing credits.

Review and publish the changed history and generated footer together. Check the two lines below the last link and open the dated history at desktop and phone widths. For an offline copy such as What’s Next, refresh its existing site export from the same generated footer and verify it before publishing.

### App artwork

Run `npm run artwork` after refreshing the links or updating a project’s icon or social card. To update just one project, pass its app ID, for example `npm run artwork -- hey` for Hey Mac. The importer reads public project metadata and selected original app icons. Review the [generated image list](src/artwork.json) and [local WebP files](docs/media/apps/), then run `npm run build`. Each entry records the source URL, both file hashes and the displayed image dimensions. The build verifies the local files and writes their credits to [notices.txt](docs/notices.txt).

The [wand renderer](studio/wand.py) uses the original hardware model with a transparent background. Set `WAND_ROOT` to a checkout of [Magic Wand](https://github.com/EthanSK/magic-wand) at the revision pinned in the importer, and `BLENDER` to the Blender 5.3 executable. The Lights Action importer uses the icon from a verified Mac app release and needs macOS `iconutil`. These steps only apply when refreshing artwork.

The site serves the local files. Opening an app loads its wide preview if available. If an icon is unavailable, the app keeps its original symbol. The text link works independently of the preview.

### Sculpture

The [Blender script](studio/assembly.py) is the editable original. With Blender 5.3, run `blender --background --factory-startup --python-exit-code 1 --python studio/assembly.py` from the repository root. This regenerates the local scene and the transparent PNG. Run `npm run build` to make the WebP for the map and the JPEG for sharing. The ordinary website build uses the checked-in render. Keep the generated checksum alongside it. The build checks that the image, palette and Blender source still match. After changing the palette, render the sculpture and the films before building the site. A change to the wash needs a film render and a site build.

### Turn the sculpture

Drag on the model to rotate it, or focus it and use the arrow keys. Double-click the model, press **Home** or use the reset control to return to the original view. Dragging during a crunch holds the pose until release.

[Three.js](src/orbit.ts) draws the exported geometry from the same Blender scene. Each [app connection](src/wiring.ts) has a fixed position on a named part. The lines follow those points as the model turns and bends. The app links slide along the edges to stay clear of each other. [Pointer and keyboard controls](src/rotate.ts) load it on first hover, focus or touch. The poster, directory and tap interaction remain usable while the module loads or if WebGL is unavailable.

### Future

Edit the [masthead drawing](src/squidward.svg) to change the pose. Each build exports a [transparent PNG](docs/media/squidward.png) at the drawing’s dimensions. The caption stays separate so it uses the same lettering as the sculpture.

Press the central sculpture to see **FUTURE!**. Hold it to keep the motion going. Press it again or use Escape to return. With reduced motion or the map paused, it shows a still.

[The pose renderer](studio/crunch.py) imports the same model. Run `npm run poses` with Blender 5.3 on PATH or set `BLENDER` to its executable. The [packing script](studio/poses.ts) renders in a temporary directory, removes those frames, and updates the WebP sheet and its checksum. The renderer, packing script and player all read the [frame layout](src/crunch.json). Rerender after changing that layout, the sculpture or the palette. The [3D exporter](studio/turntable.py) applies the bevels, unwraps the 11 surfaces together and bakes the original Cycles lighting and paint. That same pose run writes the generated [mesh, UVs and transforms](studio/sculpture.json) and [texture](docs/media/paint.webp). Run the site build afterwards. Never edit those generated files by hand.

### Films

The overview illustrates how the main controls work together. The other three films use fictional examples in a local browser. To rebuild the films, install Chrome and FFmpeg with libx264 and ffprobe, run `npm run films`, then `npm run build`. To render a single film, use its ID, for example `npm run films -- review`. Rendering is local and uses the existing voice takes in `audio/`. These commands never call a speech service.

For a contact sheet and poster preview, run `npm run films -- overview --stills`. [Demo content](studio/demo.html), [the browser player](studio/screen.ts), [timing](studio/storyboard.ts), [the overview animation](studio/overview.ts) and [the detailed demonstrations](studio/scenes.ts) feed [the capture script](studio/capture.ts). The cursor and typing follow the narration. Text selection, scrolling and layout use browser behaviour.

The [renderer](studio/render.ts) measures each take, captures the scenes in Chrome, encodes H.264 and AAC, and exports chapter timings, captions and posters. A take is named with the first 16 hex characters of the SHA-256 digest of its UTF-8 narration. If the words change, supply a matching licensed recording and remove unused takes. The build checks the [film inputs](studio/fingerprint.ts) against each rendered timeline. Rebuild all films after changing shared drawing code.

### Publication

GitHub Pages serves `/docs` from `main`. Treat that directory and the film timing files as generated output. Rebuild, test and commit the sources and corresponding outputs together. After deployment, check the live files against the build as described in [testing](TESTING.md).

## Credits and licence

The guide uses Microgramma D Extended Bold, Michroma, IBM Plex Mono, Some Time Later, Three.js, Lucide icons and the GitHub Octicon. The films use normal-speed narration from ElevenLabs (Alice, eleven_v4, 1×). See [licence coverage](LICENSING.md), the [source-available terms](LICENSE) and [third-party notices](docs/notices.txt).
