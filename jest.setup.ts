import "@testing-library/jest-dom";

// jsdom doesn't do layout, so it has no ResizeObserver.
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
