// Sends typed changes one request at a time per record, so an earlier value never overwrites a later one.
export function createSaver({ delay = 400, onError }) {
  const records = new Map();

  const recordFor = (key, send) => {
    if (!records.has(key)) records.set(key, { pending: new Map(), failed: new Set(), timer: null, running: null, held: false });
    const record = records.get(key);
    if (send) record.send = send;
    return record;
  };

  const drain = async (record) => {
    let saved = true;
    while (record.pending.size && !record.held) {
      const [field, value] = record.pending.entries().next().value;
      record.pending.delete(field);
      try {
        await record.send({ [field]: value });
        record.failed.delete(field);
      } catch (error) {
        saved = false;
        record.failed.add(field);
        // An invalid value would fail forever, so drop it. It stays on screen.
        if (error.status === 422) continue;
        if (!record.pending.has(field)) record.pending.set(field, value);
        break;
      }
    }
    return saved;
  };

  // Runs work on a record once whatever is already running there has finished.
  const queue = (record, work) => {
    const run = Promise.resolve(record.running).then(work);
    const tail = run.finally(() => {
      if (record.running === tail) record.running = null;
    });
    record.running = tail;
    return tail;
  };

  const flush = (key) => {
    const record = records.get(key);
    if (!record) return Promise.resolve(true);
    clearTimeout(record.timer);
    return record.running ?? queue(record, () => drain(record));
  };

  return {
    change(key, send, field, value) {
      const record = recordFor(key, send);
      record.pending.set(field, value);
      record.failed.delete(field);
      clearTimeout(record.timer);
      record.timer = setTimeout(async () => {
        if (!(await flush(key))) onError();
      }, delay);
    },
    flush,
    // Runs a one-off save in turn with the record's edits: after those made before it, ahead of those made later.
    // It is not retried, and resolves to whether it was done.
    async exclusive(key, task) {
      const record = recordFor(key);
      clearTimeout(record.timer);
      let done = false;
      await queue(record, async () => {
        if (!(await drain(record))) return false;
        try {
          await task();
          done = true;
        } catch {
          // The caller reports it.
        }
        return drain(record);
      });
      return done;
    },
    isBusy: (key) => Boolean(records.get(key)?.running || records.get(key)?.pending.size),
    // Sends what is waiting and reports whether this field is now saved.
    async finish(key, field) {
      await flush(key);
      const record = records.get(key);
      return !record || !(record.failed.has(field) || record.pending.has(field));
    },
    isWaiting: (key, field) => Boolean(records.get(key)?.pending.has(field)),
    // For a record about to be deleted: stop sending, but keep what is waiting in case the deletion fails.
    async hold(key) {
      const record = records.get(key);
      if (!record) return;
      record.held = true;
      clearTimeout(record.timer);
      await record.running;
    },
    async release(key) {
      const record = records.get(key);
      if (!record) return;
      record.held = false;
      await flush(key);
    },
    forget(key) {
      clearTimeout(records.get(key)?.timer);
      records.delete(key);
    },
    unsaved: () => [...records.values()].some((record) => record.pending.size || record.running),
  };
}
