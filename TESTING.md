# Testing Agentic System

Run the [build and preview commands](README.md#maintaining-the-site) first. `npm run build` type-checks the sources, checks the film inputs and exports the Pages files. `npm test` checks the connected app directory, search, links, local assets, metadata, chapter timings and captions.

## Browser tests

Use an installed Chrome with the preview running in a second terminal. The tests use fresh browser contexts and muted audio. Add `HEADED=1` for a visible test window and optionally set `WINDOW_POSITION=x,y` to place it.

```sh
npm run test:browser
npm run test:hints
npm run test:visual
npm run test:3d
```

- The 3D suite uses desktop Chrome and an emulated touch screen. It holds back the Three.js module, checks navigation during the wait, checks all wire ends against the rotated 3D points, verifies that the app targets move without overlap, tests keyboard controls, holds a pose during a drag, resets and checks a failed texture request.
- App artwork checks cover the original source links, local hashes, decoded dimensions and credits. The browser opens each app, checks its project link and images, then blocks Agent Flow’s icon and card to verify that its symbol and link remain usable.
- Check the initial app order on desktop and mobile. Search for an app by its full name, check the first match, clear the search and confirm the shortcuts return in the same order. Check **Show all** focuses the next app.
- Select an app in a workflow. Check the count against the distinct tasks that use it, including tasks outside the featured list. Open the app and return. Escape in the directory should leave the highlight in place. Escape in Workflows should clear it and return focus to the selected app.
- The browser suite follows the actual controls, checks every app and expanded step at a narrow width, verifies history and focus, and plays each movie. Clipboard writes use a test substitute. The unavailable-video case blocks one request inside the test browser.
- Follow each line onto both icons and labels. Its explanation should stay at full contrast. Test repeated taps, a click followed by Escape, and a return to the same app. In All connections, search for Hey Mac, open one of its apps and go Back. The filter, focus and scroll position should return. Open a shared app filter directly and check it matches the app panel.
- Choose a code review profile and follow the Magic Wand link. Check the advice changes for both profiles on every step, and the same profile stays selected after visiting Better Git and going Back. A fresh page load should start on Agentic engineer.
- Find the pointer colours through Search and the Agentic Mouse panel. Check both copy buttons send six digits without the leading #. Simulate blocked clipboard access, select a code manually and retry the button.
- The hint checks hover over the directory, menus and detail controls in different states. Native video controls belong to Chrome.
- The visual checks verify both display fonts, simulate a failed Microgramma request, check reduced motion, run axe and write screenshots to `.tmp/` or `CAPTURE_DIR`. Inspect the phone, tablet and desktop captures. Check that map labels stay distinct, the title has room, posters load, and the current step stays legible.

## Manual pass

1. Select an app, follow a workflow and expand **More detail**. Switch to an app and go back. Check the current step, scroll position and open disclosure. In **Check another Mac**, switch between steps while the page is scrolled. The dialog controls and the page behind them should stay in place.
2. Pause the map, reload and confirm it stays still. Check keyboard focus, mobile navigation, a search with no matches and resetting filters.
3. Start a film, check narration against the scene and captions, jump to a chapter and select **Step by step**. Confirm the relevant step opens and the sound stops.
4. Try opening a shared step in a fresh tab. Close the details and check the page remains usable.
5. Press the sculpture, then press Escape or wait for the three crunches to finish. Check that focus stays on the button. With the map paused or reduced motion enabled, expect a single still. Check that the pose sheet only loads after activation. The heading already uses the lettering.
6. Drag the sculpture, rotate it with the arrow keys and reset with Home and double-click. Hover a connection with the mouse, focus it with the keyboard and select it using touch. Check the explanation identifies the handoff. Check that each wire follows its block, including the blue block connected to Agentic Mouse. Turn the model around and resize to a phone width. Drag it during a crunch, release and check that it finishes at the angle you chose.

## Shared website footer

Run `npm test` to check role changes, dates, public fields and the generated script. In the preview, activate the two-line credit with Enter and with a tap. Check the current edition, the order of earlier editions and each public source link. Escape and Close should return focus to the credit. On sites with their own link layout, verify one credit below the final row. On both Docusaurus sites, follow an internal link to a documentation page and go back without reloading. Check that both pages have one working footer. On custom domains, check the explicit site key on a second page as well.

## After deployment

Set `SITE_URL=https://ethansk.github.io/agentic-system/` for the browser tests to check the public site. Compare the built files against their exact live URLs, including the cache keys for scripts, styles, movie assets and the social preview. Check a missing page returns HTTP 404 with a working home link. The site never drives the featured apps or real hardware.
