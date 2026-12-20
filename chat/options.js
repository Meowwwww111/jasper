import {modelAvailability, prepareModel} from './generate.js';
import {createSemanticSearch} from './semantic.js';
import {knowledge} from './knowledge.js';

// The first answer never waits on a model download. Both upgrades run locally.
export function configureAI(container) {
  const find = selector => container.querySelector(selector);
  const semanticButton = find('.jn-semantic');
  const writerButton = find('.jn-writer');
  const searchStatus = find('.jn-search-state');
  const writerStatus = find('.jn-writer-state');
  const mode = find('.jn-mode');
  let worker, preparing, searchReady = false, writerReady = false;

  function updateMode() {
    mode.textContent = writerReady
      ? (searchReady ? 'Hybrid search + local AI' : 'Local AI answers')
      : (searchReady ? 'Hybrid search' : 'Portfolio search');
  }
  function stopSearch(message) {
    worker?.dispose();
    worker = null;
    searchReady = false;
    searchStatus.textContent = message;
    semanticButton.textContent = 'Enable';
    updateMode();
  }
  semanticButton.addEventListener('click', async () => {
    if (worker) return stopSearch('Off. Keyword search is ready.');
    const current = worker = createSemanticSearch(knowledge);
    semanticButton.textContent = 'Cancel';
    searchStatus.textContent = 'Loading MiniLM. You can keep asking questions.';
    try {
      await current.ready;
      if (current !== worker) return;
      searchReady = true;
      searchStatus.textContent = 'On. Combining keyword and meaning matches.';
      semanticButton.textContent = 'Disable';
      updateMode();
    } catch {
      if (current === worker) stopSearch('Couldn’t load MiniLM. Keyword search is still available.');
    }
  });

  function writerMode(on) {
    writerReady = on;
    writerButton.textContent = on ? 'Disable' : 'Enable';
    writerStatus.textContent = on ? 'On. Answers use this device’s language model.' : 'Off. Verified portfolio answers are ready.';
    updateMode();
  }
  const downloadLabel = 'Requires a separate browser model download that may take several GB.';
  async function check() {
    const state = await modelAvailability();
    if (state === 'unavailable') {
      writerStatus.textContent = 'This browser has no compatible built-in model. Try supported desktop Chrome.';
      return;
    }
    writerButton.hidden = false;
    if (state === 'available') writerMode(true);
    else {
      writerStatus.textContent = downloadLabel;
      writerButton.textContent = 'Download';
    }
  }
  writerButton.addEventListener('click', async () => {
    if (preparing) {
      preparing.abort();
      return;
    }
    if (writerReady) return writerMode(false);
    const task = preparing = new AbortController();
    writerButton.textContent = 'Cancel';
    writerStatus.textContent = 'Preparing the browser model…';
    try {
      await prepareModel(task.signal, fraction => {
        writerStatus.textContent = 'Downloading browser model · ' + Math.round(fraction*100) + '%';
      });
      writerMode(true);
    } catch {
      writerButton.textContent = 'Retry';
      writerStatus.textContent = (task.signal.aborted ? 'Cancelled. ' : 'Model unavailable. ') + downloadLabel;
    } finally {
      preparing = null;
    }
  });
  window.addEventListener('pagehide', () => {
    preparing?.abort();
    if (worker) stopSearch('Off. Keyword search is ready.');
  });

  return {
    check,
    get writerReady() { return writerReady; },
    async scores(question) {
      if (!searchReady) return;
      const current = worker;
      try {
        const result = await current.search(question);
        if (worker === current) return result;
      } catch {
        if (worker === current) stopSearch('Search model unavailable. Keyword search is ready.');
      }
    }
  };
}
