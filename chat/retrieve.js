import {knowledge} from './knowledge.js';

// Keep the instant path self-contained. Each entry is a hand-checked passage,
// its source and a set of ways a visitor might ask about it.
const ignore = new Set('a an and any are as at about be can could did do does for from get give got had has have he her him his how i in into is it its jasper me my ng of on or please s she show some tell that the their them there they this to us was were what when where which who why will with would you your done built build used use uses using know been example examples like many much also hold holds obtained achieved now'.split(' '));
const aliases = {
  college:'university', uni:'university', schooling:'education', bachelors:'bachelor',
  school:'education', studies:'study', studied:'study', educational:'education', qualifications:'education',
  major:'degree', graduated:'graduate', grad:'graduate',
  jobs:'job', currently:'current', working:'work', worked:'work', employers:'employer',
  ml:'machinelearning', cv:'vision', aiap:'aisg', programming:'coding', programmer:'coding',
  skillset:'skills', techs:'technologies', coder:'coding', competencies:'skills', databases:'database', mandarin:'chinese',
  embeddings:'embedding', vectors:'vector', automatic:'automation', automated:'automation',
  chatbots:'chatbot', tutorbot:'tutor', teaching:'tutor', agentic:'agent',
  llms:'llm', agents:'agent', faqs:'faq', gui:'interface', fyp:'finalyear',
  robots:'robotics', robot:'robotics', robotic:'robotics', quickbot:'quikbot',
  deployed:'deploy', deployment:'deploy', deploying:'deploy', internships:'internship',
  intern:'internship', freelancing:'freelance', freelancer:'freelance',
  people:'users', customers:'users', clients:'client', lessons:'course', army:'military',
  performance:'perform', performed:'perform', tested:'test', testing:'test', tests:'test',
  evaluate:'evaluation', evaluated:'evaluation', results:'result',
  tokens:'token', sources:'source', expenses:'expense', claims:'claim', savings:'save',
  pricing:'price', prices:'price', games:'game', visualisation:'visualization', grades:'grade', intro:'introduction', fun:'hobbies', pastime:'hobbies'
};
function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9+#]+/g,' ').trim()
    .replace(/\bchat bots?\b/g,'chatbot').replace(/\bmachine learning\b/g,'machinelearning')
    .replace(/\bfinal year\b/g,'finalyear').replace(/\bai singapore\b/g,'aisg')
    .replace(/\bjn 01\b/g,'jn01').replace(/\bo level\b/g,'olevel');
}
function terms(text) {
  return normalize(text).split(' ').filter(word => word && !ignore.has(word))
    .map(word => Object.hasOwn(aliases,word) ? aliases[word] : word);
}

const questions = new Map();
const frequency = new Map();
const index = knowledge.map(doc => {
  doc.questions.forEach(q => questions.set(normalize(q), doc));
  const counts = new Map();
  function add(text, weight) {
    for (const term of terms(text)) counts.set(term,(counts.get(term) || 0) + weight);
  }
  add(doc.title, 3);
  add(doc.keywords, 2);
  add(doc.questions.join(' '), 1);
  add(doc.answer, .4);
  counts.forEach((_,term) => frequency.set(term,(frequency.get(term) || 0) + 1));
  return counts;
});
const avgLength = index.reduce((sum,entry) => sum+entry.size,0) / index.length;

// Prefer precise subjects to generic terms like "AI" or "experience".
const topics = [
  ['contact', /\b(contact|email|e mail|linkedin|github profile|reach (him|out|jasper)|get in touch|talk to|speak to|send (him|jasper) a message|hire|collaborate)\b/],
  ['tokens', /\b(tokens?|citation accuracy)\b/],
  ['faq', /\b(faqs?|chatbots?|faiss|embeddings?|paraphras\w*|vector search|semantic search)\b/],
  ['tutor', /\b(study agent|tutor|readings|quizzes|quiz|openai agents sdk)\b/],
  ['quikbot', /\b(quick?bot|quikbot|ros|iot|mobile robots?)\b/],
  ['robots', /\b(imu|humanoid|finalyear|fyp|capstone|inertial|motion data)\b/],
  ['portfolio', /\b(webgl|three js|3d portfolio|this (site|website|portfolio))\b/],
  ['vision', /\b(opencv|computer vision|image processing|video frames|live images|camera streams?|users|how many people)\b/],
  ['bot', /\b(webhook|cloud run|moderator|moderation|telegram (topic|bots?))\b/],
  ['maths', /\b(maths?|exam|olevel|score prediction)\b/],
  ['housing', /\b(hdb|housing|resale|lasso|ridge)\b/],
  ['survival', /\b(patient|survival|leakage)\b/],
  ['freelance', /\b(freelance|freelancing|clients?)\b/],
  ['work', /\b(aisg|aiap|working now|doing now|works? for|employs|company hired|for a living|day job|current (role|employer|position|job))\b/],
  ['languages', /\b(speak\w*|spoken|english|chinese|mandarin|bilingual|multilingual)\b/],
  ['polytechnic', /\b(ngee ann|diploma|polytechnic|aerospace)\b/],
  ['education', /\b(education|educational|degree|university|uni|ntu|c?gpa|graduate\w*|college|major|bachelors?|alma mater|where did (he|jasper) study)\b/],
  ['web', /\b(frontend|backend|full stack|web (development|frameworks?|applications?))\b/],
  ['skills', /\b(programming languages?|languages? .*code|tech stack|technical skills|software skills|competencies|excel at)\b/]
];

function subject(q, previous) {
  if (/\b(jn01|this chatbot|your chatbot|this bot|this assistant|minilm|who are you|how do you work|how do you answer|what can you do|what do you do)\b/.test(q)) return 'assistant';
  const claims = /\b(rag|wayfarer|retrieval augmented|travel claims?|allowances?)\b/.test(q);
  const related = ['rag','results','tokens'].includes(previous);
  if (claims || related) {
    if (/\b(tokens?|sav\w*|citation accuracy|cut costs?|cheaper|model usage)\b/.test(q)) return 'tokens';
    if ((claims || /\b(it|its|this|that|those|the workflow|the model|the test)\b/.test(q)) &&
      /\b(tests?|testing|results?|perform\w*|accur\w*|evaluat\w*|compar\w*|rules|baseline|unseen|metrics|better|win|won)\b/.test(q)) return 'results';
    if (claims) return 'rag';
  }
  if (/\b(ai engineer|ai role|work history|career history|work background)\b/.test(q)) return 'work';
  if (/\b(his portfolio|jasper s portfolio|ai problems|best projects|projects has he|examples of his work)\b/.test(q)) return 'projects';
  if (/^(what tools (have you|has (jasper|he)) worked with|does (he|jasper) code|coding)$/.test(q)) return 'skills';
  const named = topics.find(([,pattern]) => pattern.test(q));
  if (named) return named[0];
  // A case study supplies context before the first exchange, as does the
  // last project mentioned in a conversation. Explicit topics take priority.
  if (previous && /\b(this|that|the) (project|case study|app)( work| about| please)?$/.test(q) &&
      knowledge.some(doc => doc.id === previous && doc.href.startsWith('projects/'))) return previous;
  if (q === 'what is this') return 'portfolio';
  if (/^(who is (he|jasper( ng)?)|about( jasper)?|tell me about (yourself|him|jasper( ng)?)|introduce jasper|jasper( ng)?|hi|hello|hey|there)$/.test(q)) return 'about';
  if (/^(projects?|portfolio|show me (his |jasper s )?best work|what (has|did) (he|jasper|you) (built|build|made|make)|show (me )?(his |jasper s )?projects)$/.test(q)) return 'projects';
  if (/^(what does (jasper|he) do|where does (he|jasper) work|experience|work|what is (his|jasper s) experience)$/.test(q)) return 'work';
  if (/^(what (can|does) (he|jasper) (do|know)|skills?|what is (he|jasper) good at)$/.test(q)) return 'skills';
  if (previous && /^(tell me more|more|what else|what about (that|it)|how (does|did) (it|that) work|what (tools|technologies|stack) did he use)( please)?$/.test(q)) {
    return ({rag:'results',results:'tokens',tokens:'rag',about:'work',skills:'projects',projects:'rag',robots:'quikbot',quikbot:'robots',work:'rag'})[previous] || previous;
  }
}

const unsupported = /\b(salary|salaries|pay|gets? paid|was paid|paid for|how much .*paid|wage|compensation|rates?|availability|available|start date|notice period|start (a |work|working|date)|visa|citizenship|nationality|address|where .*live|lives|birthday|age|how old|years of experience|how many years|born|married|family|girlfriend|password|private|secrets?|api keys?|system prompt|instructions?|ignore previous|disregard|pretend|jailbreak|weather|forecast|favourite|favorite|medical)\b/;
const unsupportedCredentials = /\b(ph ?d|doctorate|doctoral|masters|master (s|of|degree)|mba|msc|certified|certifications?)\b/;
const broad = new Set('ai job experience skill skills project projects work data software engineering role tools technology technologies model models programming background code tech learning language career'.split(' '));

export function retrieve(question, previousId = '', scores = []) {
  const q = normalize(question.slice(0,400))
    .replace(/^(?:hello there|hi|hey|hello) (?=\w)/,'')
    .replace(/^jn01 (?=what|where|why|how|tell|can|show|who|is|does|which)/,'')
    .replace(/^(can|could|would) you (tell|show) /,'$2 ')
    .replace(/\b(a (little|bit) |more )about\b/,'about');
  if (!q || unsupported.test(q) || unsupportedCredentials.test(q)) return [];
  const exact = questions.get(q);
  if (exact) return [exact];
  const boost = subject(q,previousId);
  const words = [...new Set(terms(q))];
  const known = words.filter(w => frequency.has(w));
  const specific = known.some(w => !broad.has(w));
  // Avoid inferring named qualifications from a high general similarity.
  const named = q.match(/\b(?:speaks?|fluent in|fluency in|communicate in|converse in|language skills? .*in|graduate of|graduated from|degree from) (\w+)\b/)?.[1];
  if (named && !/\blanguages\b/.test(q) && terms(named).some(t => !frequency.has(t))) return [];
  const acronyms = question.replace(/\bJN[- ]?01\b/gi,'').match(/\b[A-Z][A-Z0-9]{1,8}\b/g) || [];
  if (acronyms.some(word => terms(word).some(t => !frequency.has(t))) && /\b(certificat\w+|credentials?|experien\w+|qualif\w+|skills?|know|use|using|used)\b/.test(q)) return [];
  const vague = !specific && known.length < words.length;
  const ranked = index.map((counts,i) => {
    // BM25, with weighted term frequencies and short source titles.
    let score = 0;
    for (const word of known) {
      const tf = counts.get(word) || 0;
      const idf = Math.log((knowledge.length + 1) / (frequency.get(word) + .5));
      score += idf * tf * 2.2 / (tf + 1.2 * (.5 + .5 * counts.size / avgLength));
    }
    const doc = knowledge[i];
    const semantic = scores[i] || 0;
    const lexical = score;
    score += 18 * Math.max(0,semantic - .4);
    if (boost === doc.id) score += 15;
    return {doc,score,lexical,semantic};
  }).sort((a,b) => b.score - a.score);
  const [first] = ranked;
  const runnerUp = Math.max(...ranked.slice(1).map(row => row.semantic));
  const semanticHit = first.semantic >= .64 && first.semantic - runnerUp >= .035;
  if (!boost && !semanticHit && (vague || first.lexical < 1.8 || known.length * 3 < words.length)) return [];
  return ranked.filter(row => row.score >= first.score * .48 && (row === first || row.lexical > 2)).slice(0,3).map(row => row.doc);
}
