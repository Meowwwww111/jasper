import {env, pipeline} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';

// GitHub Pages does not supply cross-origin isolation for shared memory.
env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;
const options = {pooling: 'mean', normalize: true};
let embed, index;

async function build(groups) {
  embed = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
    revision: '751bff37182d3f1213fa05d7196b954e230abad9',
    device: 'wasm',
    dtype: 'q8'
  });
  index = groups.map(() => []);
  // Group similar lengths to limit padding and peak memory on mobile.
  const rows = groups.flatMap((texts, id) => texts.map(text => ({id, text})));
  rows.sort((a, b) => a.text.length - b.text.length);
  for (let i = 0; i < rows.length; i += 8) {
    const batch = rows.slice(i, i + 8);
    const vectors = await embed(batch.map(row => row.text), options);
    batch.forEach(({id}, j) => index[id].push(vectors[j].data));
  }
}

async function rank(question) {
  const query = (await embed(question, options)).data;
  // Each source gets its best cosine match across its questions and passage.
  return index.map(group => Math.max(...group.map(vector =>
    vector.reduce((sum, value, i) => sum + value * query[i], 0)
  )));
}

// Serialise inference on the single WASM session.
let queue = Promise.resolve();
self.onmessage = ({data: {id, groups, question}}) => {
  queue = queue.then(async () => {
    if (groups) await build(groups);
    self.postMessage({id, scores: groups ? undefined : await rank(question)});
  }).catch(() => self.postMessage({id, error: true}));
};
