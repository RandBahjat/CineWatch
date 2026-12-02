globalThis.window = globalThis;
globalThis.self = globalThis;

if (!globalThis.performance || typeof globalThis.performance.now !== 'function') {
  const t0 = Date.now();
  globalThis.performance = { now: () => Date.now() - t0 };
}

if (!globalThis.document) {
  globalThis.document = {
    createElement: () => ({}),
    body: { append: () => {}, appendChild: () => {} },
  };
}
