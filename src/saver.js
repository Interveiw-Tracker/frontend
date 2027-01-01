// Sends typed changes one request at a time per record, so an earlier value never overwrites a later one.
export function createSaver({ delay = 400, onError }) {
  const records = new Map();

  const recordFor = (key, send) => {
    if (!records.has(key)) records.set(key, { pending: new Map(), failed: new Set(), timer: null, running: null });
    const record = records.get(key);
    if (send) record.send = send;
    return record;
  };

  const drain = async (record) => {
    let saved = true;
    while (record.pending.size) {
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

  const flush = (key) => {
    const record = records.get(key);
    if (!record) return Promise.resolve(true);
    clearTimeout(record.timer);
    record.running ??= drain(record).finally(() => (record.running = null));
    return record.running;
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
    // Sends what is waiting and reports whether this field is now saved.
    async finish(key, field) {
      await flush(key);
      const record = records.get(key);
      return !record || !(record.failed.has(field) || record.pending.has(field));
    },
    // For a record about to be deleted: forget what is waiting and let the request in flight finish.
    async discard(key) {
      const record = records.get(key);
      if (!record) return;
      clearTimeout(record.timer);
      record.pending.clear();
      await record.running;
      records.delete(key);
    },
    unsaved: () => [...records.values()].some((record) => record.pending.size || record.running),
  };
}
