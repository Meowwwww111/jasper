// Offline regression checks for score fusion, confidence and context.
import assert from 'node:assert/strict';
import {knowledge} from '../chat/knowledge.js';
import {retrieve} from '../chat/retrieve.js';

function top(question, scores = {}, previous = '') {
  const values = knowledge.map(doc => scores[doc.id] ?? 0);
  return retrieve(question, previous, values)[0]?.id;
}

// Similarity alone must clear both the absolute and relative thresholds.
const phrase = 'Has he worked with moving pictures?';
assert.equal(top(phrase, {vision: .78, robots: .55}), 'vision');
assert.equal(top(phrase, {vision: .78, robots: .77}), undefined);
assert.equal(top(phrase, {vision: .35}), undefined);
assert.equal(top('Can you tell me about this project?', {projects: .82}, 'faq'), 'faq');
assert.equal(top('What did he do at QuikBot?', {faq: .9}, 'faq'), 'quikbot');
assert.equal(top('What did he do for paying clients?'), 'freelance');
assert.equal(top('Can he speak Mandarin?'), 'languages');
assert.equal(top('Can he speak german?', {languages: .92}), undefined);
assert.equal(top('Does he hold a PhD in robotics?', {robots: .9}), undefined);
assert.equal(top('Is he Google Cloud certified?', {bot: .95}), undefined);
assert.equal(top('Hi JN-01, what are Jasper’s skills?'), 'skills');
assert.equal(top('JN-01 can you tell me where he used RAG?'), 'rag');
console.log('Semantic fusion and context checks passed.');
