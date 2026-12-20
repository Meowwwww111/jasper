import {knowledge} from './knowledge.js';
import {retrieve} from './retrieve.js';
import {generate} from './generate.js';
import {configureAI} from './options.js';

const base = new URL('../', import.meta.url);
const home = document.querySelector('.scene-controls');
const currentPage = location.pathname.replace(/\/$/,'/index.html');
const page = knowledge.find(item => item.href.startsWith('projects/') && new URL(item.href,base).pathname === currentPage);
const robot = document.querySelector('.companion') || document.createElement('button');
const canvas = robot.querySelector('canvas');
const byId = new Map(knowledge.map(doc => [doc.id,doc]));
const suggestions = {
  rag:['results','tokens','faq'], results:['tokens','rag','maths'], tokens:['results','tutor','skills'],
  about:['work','skills','education'], projects:['rag','tutor','robots'], work:['rag','vision','quikbot'],
  robots:['quikbot','education','vision'], quikbot:['robots','work','skills'],
  faq:['tutor','rag','bot'], tutor:['faq','rag','skills'], skills:['vision','web','data'],
  vision:['bot','freelance','maths'], education:['robots','polytechnic','work'],
  maths:['survival','housing','results'], contact:['work','projects','skills']
};
const icon = path => '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
const bubble = icon('M7 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-6l-6 4zM7 10h.1m4.8 0h.1m4.8 0h.1');
const arrow = icon('M5 12h14m-6-6 6 6-6 6');
const dialog = document.createElement('dialog');
dialog.id = 'jn-chat';
dialog.setAttribute('aria-labelledby','jn-heading');
// Static markup only. All visitor input, quotes and model replies use textContent.
dialog.innerHTML = [
  '<div class="jn-panel">',
  '<div class="jn-top">',
  '<img alt="" width="68" height="68" src="' + new URL('assets/companion.webp',base) + '">',
  '<div class="jn-title"><p>Jasper Ng · Portfolio</p><h2 id="jn-heading">Ask JN-01<span>.</span></h2></div>',
  '<button class="jn-reset" type="button" aria-label="Clear conversation" title="Clear conversation" hidden>' + icon('M3 4v6h6M3 10a9 9 0 1 1 1 7') + '</button>',
  '<button class="jn-close" type="button" aria-label="Close chat" title="Close chat">' + icon('M5 5l14 14M5 19 19 5') + '</button></div>',
  '<div class="jn-scroll" tabindex="0" role="region" aria-label="Conversation">',
  '<p class="jn-intro">Hi, I’m JN-01. Ask me about Jasper’s work and I’ll show you the source for each answer.</p>',
  '<div class="jn-log" role="log" aria-label="Messages" aria-live="polite"></div>',
  '<div class="jn-ideas" aria-label="Suggested questions"></div>',
  '</div>',
  '<div class="jn-options" id="jn-options" hidden>',
  '<h3>How JN-01 answers</h3><p>I search Jasper’s public portfolio and link to the matching passages. Your questions stay on this device. Reloading the page clears the conversation.</p>',
  '<section><div><h4 id="jn-search-title">Semantic search</h4><p>Match similar meanings with MiniLM. The first download is about 30 MB from Hugging Face and jsDelivr.</p>',
  '<p class="jn-search-state" role="status"></p></div><button type="button" class="jn-semantic" aria-describedby="jn-search-title">Enable</button></section>',
  '<section><div><h4 id="jn-write-title">On-device writing</h4><p>A compatible browser can draft answers from the retrieved passages. If a check fails, I’ll use a reviewed answer.</p>',
  '<p class="jn-writer-state" role="status">Checking this browser…</p></div><button type="button" class="jn-writer" aria-describedby="jn-write-title" hidden></button></section>',
  '<button type="button" class="jn-done">Back to chat ' + arrow + '</button></div>',
  '<div class="jn-bottom"><form class="jn-entry"><input maxlength="400" type="text" enterkeyhint="send" spellcheck="false" aria-label="Ask a question about Jasper" placeholder="Ask about Jasper’s work…" autocomplete="off" required>',
  '<button type="submit" aria-label="Send question" disabled>' + icon('M12 20V4M5 11l7-7 7 7') + '</button></form>',
  '<div class="jn-meta"><span class="jn-mode">Portfolio search</span><button class="jn-settings" type="button" aria-expanded="false" aria-controls="jn-options">',
  icon('M4 7h4m4 0h8M4 17h8m4 0h4M8 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m4 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0') + ' AI options</button></div></div></div>'
].join('');
document.body.append(dialog);

const find = s => dialog.querySelector(s);
const input = find('input');
const send = find('form button');
const reset = find('.jn-reset');
const settings = find('.jn-settings');
const scroll = find('.jn-scroll');
const log = find('.jn-log');
const ideas = find('.jn-ideas');
const ai = configureAI(dialog);
let checked = false, previous = '', pending;
function el(tag, cls, text) {
  const node = document.createElement(tag);
  node.className = cls;
  if (text) node.textContent = text;
  return node;
}
function displayOptions(visible) {
  settings.setAttribute('aria-expanded',String(visible));
  find('.jn-options').hidden = !visible;
  scroll.hidden = visible;
  find('.jn-entry').hidden = visible;
  if (visible) find('.jn-options').scrollTop = 0;
}
settings.addEventListener('click', () => displayOptions(find('.jn-options').hidden));
find('.jn-done').addEventListener('click', () => {
  displayOptions(false);
  settings.focus();
});

function offer(ids) {
  ideas.replaceChildren();
  for (const id of ids) {
    const prompt = byId.get(id).questions[0];
    const option = el('button','jn-prompt',prompt);
    option.type = 'button';
    option.insertAdjacentHTML('beforeend',arrow);
    option.addEventListener('click',() => ask(prompt));
    ideas.append(option);
  }
}
function updateInput() {
  send.disabled = Boolean(pending) || !input.value.trim();
}
function clear() {
  pending?.abort();
  pending = null;
  displayOptions(false);
  reset.hidden = true;
  previous = page?.id || '';
  input.value = '';
  log.replaceChildren();
  scroll.scrollTop = 0;
  offer([...new Set([page?.id || 'rag','skills','tutor','robots'])].slice(0,3));
  updateInput();
}
clear();
reset.addEventListener('click', () => { clear(); input.focus(); });
input.addEventListener('input', updateInput);
find('form').addEventListener('submit', event => {
  event.preventDefault();
  ask(input.value.trim());
});

function sourceCard(source) {
  const details = el('details','jn-source');
  const summary = el('summary','',source.title);
  summary.insertAdjacentHTML('afterbegin',icon('M5 3h10l4 4v14H5zM14 3v6h5M9 13h6M9 17h5'));
  summary.insertAdjacentHTML('beforeend',icon('M6 9l6 6 6-6'));
  summary.setAttribute('aria-label','Source · ' + source.title);
  const quote = el('blockquote','','“' + source.quote + '”');
  const link = el('a','',source.href.startsWith('#') ? 'View section' : 'Read case study');
  if (source.id === 'projects') link.textContent = 'View all projects';
  link.insertAdjacentHTML('beforeend',arrow);
  const samePage = source.href.startsWith('#') && home;
  link.href = samePage ? source.href : new URL(source.href,base);
  if (source.id === 'assistant') link.hash = 'jn01';
  link.addEventListener('click', () => {
    dialog.close();
    if (samePage) {
      const target = document.querySelector(source.href);
      const job = [...target.querySelectorAll('.job')].find(item => item.textContent.includes(source.quote));
      if (job) job.open = true;
      const focus = job || target;
      requestAnimationFrame(() => {
        focus.scrollIntoView({block:job ? 'center':'start'});
        focus.classList.add('jn-highlight');
        setTimeout(() => focus.classList.remove('jn-highlight'),2200);
      });
    }
  });
  details.append(summary,quote,link);
  return details;
}

async function ask(question) {
  if (!question || pending) return;
  const turn = pending = new AbortController();
  const row = el('div','jn-turn');
  const reply = el('div','jn-reply');
  row.append(el('p','jn-question',question),reply);
  log.append(row);
  if (log.children.length > 12) log.firstChild.remove();
  reset.hidden = false;
  input.value = '';
  updateInput();
  if (matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true});
  ideas.replaceChildren();
  reply.textContent = 'Searching the portfolio…';
  scroll.scrollTop = scroll.scrollHeight;
  const scores = await ai.scores(question);
  if (turn.signal.aborted) return;
  const matches = retrieve(question,previous,scores);
  const best = matches[0];
  let draft;
  if (best && best.id !== 'assistant' && ai.writerReady) {
    reply.textContent = 'Writing on this device…';
    draft = await generate(question,matches,turn.signal);
  }
  if (turn.signal.aborted) return;
  reply.replaceChildren();
  if (best) {
    const sources = draft?.sources || [best];
    previous = sources[0].id;
    reply.append(el('p','',draft?.text || best.answer));
    for (const source of sources) reply.append(sourceCard(source));
    if (draft || ai.writerReady || scores) {
      reply.append(el('p','jn-method',draft ? 'AI draft · Check the source' :
        ai.writerReady ? 'Using a reviewed answer' : 'Hybrid search · Reviewed answer'));
    }
  } else {
    previous = '';
    reply.append(el('p','','I couldn’t find that in Jasper’s public portfolio. Try another question or ask Jasper directly.'));
    const contact = el('a','jn-contact','Contact Jasper →');
    contact.href = home ? '#contact' : new URL('#contact',base);
    contact.addEventListener('click',()=>dialog.close());
    reply.append(contact);
  }
  document.dispatchEvent(new Event('jn-reply'));
  offer((suggestions[previous] || ['projects','work','contact']).slice(0,2));
  pending = null;
  updateInput();
  // Start at the latest question when a long answer fills the chat window.
  scroll.scrollTop = Math.min(row.offsetTop,scroll.scrollHeight - scroll.clientHeight);
}

function openChat() {
  if (dialog.open) return;
  if (canvas && robot.classList.contains('rendered')) {
    find('.jn-top img').hidden = true;
    find('.jn-top').prepend(canvas);
  }
  dialog.showModal();
  document.dispatchEvent(new Event('jn-reply'));
  if (matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true});
  if (!checked) { checked = true; ai.check(); }
}
find('.jn-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  if (canvas && !robot.contains(canvas)) robot.prepend(canvas);
  find('.jn-top img').hidden = false;
  if (pending) {
    pending.abort();
    pending = null;
    log.lastChild?.remove();
    offer(suggestions[previous] || ['rag','skills','tutor']);
    updateInput();
  }
  displayOptions(false);
});

// Keep one interactive model. The fallback still opens chat without WebGL.
const interactive = robot.closest('.flight, .perch');
robot.classList.add('companion','jn-launch');
robot.type = 'button';
robot.setAttribute('aria-label','Ask JN-01 about Jasper');
robot.setAttribute('aria-haspopup','dialog');
robot.setAttribute('aria-controls','jn-chat');
robot.title = 'Ask JN-01 about Jasper';
if (!robot.querySelector('.poster')) {
  const poster = new Image();
  poster.src = new URL('assets/companion.webp',base);
  poster.className = 'poster';
  poster.alt = '';
  robot.prepend(poster);
}
if (interactive) {
  // A pointer drag rotates the robot. Only a tap or keyboard greeting opens chat.
  document.addEventListener('robot-greeting',openChat);
  canvas.addEventListener('webglcontextlost', () => {
    robot.disabled = false;
    find('.jn-top img').hidden = false;
    canvas.hidden = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    canvas.hidden = false;
    find('.jn-top img').hidden = dialog.open;
  });
} else {
  robot.disabled = false;
  robot.addEventListener('click',openChat);
  if (home && window.createProjection) {
    const still = el('canvas','jn-still');
    still.width = still.height = 720;
    still.setAttribute('aria-hidden','true');
    home.before(still);
    window.createProjection(still)('network',0);
  }
}
const label = el('span','jn-label');
label.innerHTML = bubble + '<span>Ask JN-01</span>';
robot.append(label);
document.body.append(robot);
document.documentElement.classList.add('has-chat');
window.dispatchEvent(new Event('resize'));
