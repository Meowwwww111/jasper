# Jasper Ng · Portfolio

[Open the portfolio](https://meowwwww111.github.io/jasper/) or serve the repository root locally with `python3 -m http.server 8184 --bind 127.0.0.1`. The site runs directly from the static files with no build step.

## Exploring the site

- Move the pointer to look around, drag JN-01 to rotate, or tap for a greeting. With the robot focused, use the arrow keys to turn it, Home to reset and Enter to greet it. Touch devices support horizontal drag and normal vertical scrolling.
- Scroll past the introduction to bring JN-01 along. It projects a different hologram for each of the seven homepage sections. Hover, tap or focus projects, roles and links to get a reaction. On smaller screens it docks in the header and displays a miniature projection when there is room. The gallery, case studies and weather scenes keep a compact robot in their headers.
- Pause the animation beneath the robot or from the header. The pause setting stays in the current browser tab. The page respects reduced motion and uses a still of the model when WebGL 2 is unavailable. The waveform button enables optional synthesised sound effects.
- Expand featured projects or filter the [project directory](projects/index.html). Open a case study to enlarge its figure or follow the previous and next links.
- The Singapore clock opens a weather viewer. It checks Woodlands conditions through Open-Meteo on opening and every 15 minutes while open. Choosing a different location requires browser permission and uses coordinates rounded to two decimal places. Closing the dialog resets the location. The [six local video loops](weather-video-previews.html) can also be viewed offline.

## Files

- `index.html`, `style.css` and `portfolio.js` contain the homepage, navigation, motion and sound controls.
- `robot.js` builds the robot, lighting and textures in Three.js. The WebGL fallback lives in `assets/companion.webp`.
- `companion.js` and `companion.css` position the model, track section changes and connect page interactions. `projection.js` draws the wireframe objects on a transparent canvas.
- `projects/` contains the gallery, case studies and original SVG illustrations.
- `weather.js`, `weather.css` and `weather-video-previews.html` handle weather and video playback.
- `assets/vendor/` contains a local browser bundle of Three.js r180 with its geometry merging utility. Inter and Space Grotesk are served from `assets/fonts/`. Each library and font includes its license.

GitHub Pages serves the repository root on `main`. Keep links relative to support the `/jasper/` path.
