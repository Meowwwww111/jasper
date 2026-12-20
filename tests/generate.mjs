// Run with node --test tests/generate.mjs. No browser, download or API key.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { modelAvailability, prepareModel, generate } from '../chat/generate.js';
import { knowledge } from '../chat/knowledge.js';

const [rag, tutor, maths, vision] = ['rag', 'tutor', 'maths', 'vision'].map(id => knowledge.find(x => x.id === id));
const question = 'Where has Jasper used RAG?';
const sentence = {source: 'rag', text: 'Jasper built Wayfarer’s RAG workflow.'};
const output = (...sentences) => JSON.stringify({sentences});

function mockModel(prompt) {
  const calls = {created: 0, destroyed: 0};
  globalThis.LanguageModel = {
    async availability(options) {
      calls.checked = options;
      return 'available';
    },
    async create(options) {
      calls.created++;
      calls.options = options;
      return {prompt, destroy() { calls.destroyed++; }};
    }
  };
  return calls;
}
afterEach(() => { delete globalThis.LanguageModel; });

test('feature detection and generation never start a download', async () => {
  assert.equal(await modelAvailability(), 'unavailable');
  const calls = mockModel();
  for (const state of ['unavailable', 'downloadable', 'downloading']) {
    LanguageModel.availability = async () => state;
    assert.equal(await modelAvailability(), state);
    assert.equal(await generate(question, [rag]), null);
  }
  LanguageModel.availability = async () => { throw new Error('blocked'); };
  assert.equal(await modelAvailability(), 'unavailable');
  assert.equal(calls.created, 0);
});

test('explicit preparation starts in the click, reports fractional progress and frees the session', async () => {
  const calls = mockModel();
  const progress = [];
  const controller = new AbortController();
  const ready = prepareModel(controller.signal, value => progress.push(value));
  assert.equal(calls.created, 1);
  assert.equal(calls.options.signal, controller.signal);
  calls.options.monitor({addEventListener(type, listener) {
    assert.equal(type, 'downloadprogress');
    for (const loaded of [0, .5, 1]) listener({loaded});
  }});
  assert.equal(await ready, true);
  assert.deepEqual(progress, [0, .5, 1]);
  assert.equal(calls.destroyed, 1);
  controller.abort();
  await assert.rejects(prepareModel(controller.signal), {name: 'AbortError'});
  assert.equal(calls.created, 1);
});

test('only retrieved public passages reach the model and source IDs resolve to trusted records', async () => {
  const second = {source: 'tutor', text: 'Jasper built the LLM Study Agent with React and FastAPI.'};
  let input, schema;
  const calls = mockModel((body, options) => {
    input = JSON.parse(body);
    schema = options.responseConstraint;
    return output(sentence, second);
  });
  assert.equal(await generate(question, []), null);
  assert.equal(await generate(question, [{...rag, answer:'Forged content'}]), null);
  assert.equal(calls.created, 0);
  const result = await generate(question, [rag, tutor, maths, vision]);
  assert.deepEqual(result, {text: sentence.text + ' ' + second.text, sources: [rag, tutor]});
  assert.equal(calls.created, 1);
  assert.equal(calls.destroyed, 1);
  assert.deepEqual(calls.checked.expectedInputs, calls.options.expectedInputs);
  assert.deepEqual(calls.checked.expectedOutputs, calls.options.expectedOutputs);
  assert.equal(calls.options.initialPrompts[0].role, 'system');
  assert.equal(input.question, question);
  assert.equal(input.excerpts[0].quote, rag.quote);
  assert.deepEqual(input.excerpts.map(x => x.id), ['rag', 'tutor', 'maths']);
  assert.deepEqual(schema.properties.sentences.items.properties.source.enum, ['rag', 'tutor', 'maths']);
});

test('reject malformed, ungrounded, misattributed or unsafe replies', async () => {
  const cases = [
    'not JSON', 'null', output(), output(sentence, sentence, sentence, sentence),
    output({...sentence, source: 'vision'}), output({...sentence, source: 'maths'}),
    output({...sentence, url: 'https://example.com'}), output({...sentence, text: 'Built'.repeat(80)}),
    output({source: 'maths', text: 'The mean absolute error was 7.99 marks.'}),
    ...['Jasper built the agent and the rules-only baseline.', 'Jasper built Wayfarer at Google.',
      'Jasper built <b>Wayfarer</b>.', 'Jasper built Wayfarer. https://example.com',
      'Jasper built Wayfarer. jasper@website.com', 'Jasper built Wayfarer. +65 1234 5678'
    ].map(text => output({source: 'rag', text}))
  ];
  let response;
  const calls = mockModel(() => response);
  for (response of cases) assert.equal(await generate(question, [rag, maths]), null, response);
  assert.equal(calls.destroyed, cases.length);
});

test('quoted measurements must preserve the direction of the comparison', async () => {
  const tokens = knowledge.find(x => x.id === 'tokens');
  const summary = 'Token use fell from 7,695 to 4,019.';
  let text = summary;
  mockModel(() => output({source: 'tokens', text}));
  const answer = await generate(tokens.questions[0], [tokens]);
  assert.equal(answer.text, summary);
  text = 'Token use fell from 4,019 to 7,695.';
  assert.equal(await generate(tokens.questions[0], [tokens]), null);
});

test('prompt failure or caller cancellation restores retrieval and releases the model', async () => {
  const first = mockModel(async () => { throw new Error('quota exceeded'); });
  assert.equal(await generate(question, [rag]), null);
  assert.equal(first.destroyed, 1);
  const controller = new AbortController();
  const calls = mockModel(() => { controller.abort(); return new Promise(() => {}); });
  assert.equal(await generate(question, [rag], controller.signal), null);
  assert.equal(calls.options.signal.aborted, true);
  assert.equal(calls.destroyed, 1);
  assert.equal(await generate(question, [rag], controller.signal), null);
  assert.equal(calls.created, 1);
});

test('the eight-second deadline also covers a stalled availability check', async t => {
  let timeout, delay;
  t.mock.method(globalThis, 'setTimeout', (fn, ms) => { timeout = fn; delay = ms; });
  const calls = mockModel();
  LanguageModel.availability = () => new Promise(() => {});
  const result = generate(question, [rag]);
  assert.equal(delay, 8000);
  timeout();
  assert.equal(await result, null);
  assert.equal(calls.created, 0);
});
