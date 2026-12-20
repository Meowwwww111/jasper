// Nothing is downloaded until the visitor opts in. Keep the model and its
// working memory in a dedicated worker so that closing it frees both.
export function createSemanticSearch(knowledge) {
  let worker;
  let sequence = 0;
  const pending = new Map();

  function stop(error) {
    worker?.terminate();
    worker = null;
    for (const request of pending.values()) {
      clearTimeout(request.timer);
      request.reject(error);
    }
    pending.clear();
  }

  function request(payload, timeout) {
    return new Promise((resolve, reject) => {
      if (!worker) throw new Error('Semantic search is closed');
      if (pending.size >= 4) throw new Error('Semantic search is busy');
      const id = ++sequence;
      const timer = setTimeout(() => stop(new Error('Semantic search timed out')), timeout);
      pending.set(id, {resolve, reject, timer});
      try {
        worker.postMessage({id, ...payload});
      } catch (error) {
        stop(error);
      }
    });
  }

  const ready = (async () => {
    const groups = knowledge.map(({title, questions, answer}) => [...questions, title + '. ' + answer]);
    worker = new Worker(new URL('./semantic-worker.js', import.meta.url), {type: 'module'});
    worker.onerror = worker.onmessageerror = () => stop(new Error('Semantic search unavailable'));
    worker.onmessage = ({data}) => {
      const job = pending.get(data?.id);
      if (!job || data.error) return stop(new Error('Semantic search failed'));
      clearTimeout(job.timer);
      pending.delete(data.id);
      job.resolve(data.scores);
    };
    await request({groups}, 60_000);
  })();

  async function search(question) {
    await ready;
    const scores = await request({question: question.trim().slice(0, 400)}, 3_000);
    if (!Array.isArray(scores) || scores.length !== knowledge.length || !scores.every(Number.isFinite)) {
      const error = new Error('Invalid search result');
      stop(error);
      throw error;
    }
    return scores;
  }

  return {ready, search, dispose: () => stop(new Error('Semantic search closed'))};
}
