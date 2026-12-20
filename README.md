# Jasper Ng · Portfolio

[Open the portfolio](https://meowwwww111.github.io/jasper/) or serve the repository root locally with `python3 -m http.server 8184 --bind 127.0.0.1`. The site runs directly from the static files with no build step.

## Exploring the site

- Click JN-01 in the bottom right of any page or press Enter when the robot has focus. The same 3D model greets you inside the chat. Drag to rotate, use the arrow keys to turn, or press Home to reset the pose.
- The homepage displays an orbital network and seven section holograms. Hover, tap or focus projects, roles and links to get a reaction.
- Pause motion beneath the orbital scene or in the header. The pause setting stays in the current browser tab. The page respects reduced motion and uses a still of the model when WebGL 2 is unavailable. The waveform button enables optional synthesised sound effects.
- Expand featured projects or filter the [project directory](projects/index.html). Open a case study to enlarge its figure or follow the previous and next links.
- The Singapore clock opens a weather viewer. It checks Woodlands conditions through Open-Meteo on opening and every 15 minutes while open. Choosing a different location requires browser permission and uses coordinates rounded to two decimal places. Closing the dialog resets the location. The [six local video loops](weather-video-previews.html) can also be viewed offline.

## Ask JN-01

Try “Where has Jasper used RAG?” and then “How well did it perform?” Expand the source below a reply to see the original wording and open the relevant section. On project pages the first suggestion comes from the current case study. Clear the chat with the reset button. Escape closes the window.

The site has no chat server, provider key, billing account or scheduled job. Each visitor runs the following steps in the browser.

1. Search the curated public passages in `chat/knowledge.js` using weighted BM25, topic matches and short follow-up rules. Unmatched questions get a contact link. Questions and the last 12 exchanges stay in page memory.
2. Under **AI options**, semantic search adds MiniLM cosine scores. This opt-in worker fetches about 30 MB on first use from jsDelivr and Hugging Face. It runs [Transformers.js 3.8.1](https://github.com/huggingface/transformers.js/tree/3.8.1) and the [quantised English MiniLM model](https://huggingface.co/Xenova/all-MiniLM-L6-v2/tree/751bff37182d3f1213fa05d7196b954e230abad9) with single-threaded WebAssembly. The worker sends no questions to those hosts. Disable it to release its memory.
3. If the [browser Prompt API](https://developer.chrome.com/docs/ai/prompt-api) already has an English model, it can write a response from up to three retrieved passages. A separate model download requires a visitor click and may be several GB. Generated text is labelled. Each sentence must cite a retrieved ID and pass vocabulary and number checks. These checks cannot guarantee accuracy. Failed checks, unsupported browsers, download errors and an eight-second generation timeout leave reviewed answers available.

Keep the index public. Update a record when changing or removing its source. From the repository root, run these checks with Node 22.12+.

```sh
node tests/verify-sources.mjs
node tests/chat-eval.mjs
node tests/semantic.mjs
node --test tests/generate.mjs
```

The generation tests use a simulated browser API. For a release, also check a real question, its source link, the unknown-answer path and both AI controls in a browser. There is no remote chat logging. To roll back the integration, revert the chatbot commit and republish the static files.

## Files

- `index.html`, `style.css` and `portfolio.js` contain the homepage, navigation, motion and sound controls.
- `robot.js` builds the robot, lighting and textures in Three.js. The WebGL fallback lives in `assets/companion.webp`.
- `companion.js` and `companion.css` position the model, track section changes and connect page interactions. `projection.js` draws the wireframe objects on a transparent canvas.
- `projects/` contains the gallery, case studies and original SVG illustrations.
- `weather.js`, `weather.css` and `weather-video-previews.html` handle weather and video playback.
- `assets/vendor/` contains a local browser bundle of Three.js r180 with its geometry merging utility. Inter and Space Grotesk are served from `assets/fonts/`. Each library and font includes its license.

GitHub Pages serves the repository root on `main`. Keep links relative to support the `/jasper/` path.
