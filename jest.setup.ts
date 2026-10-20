import { randomUUID } from "node:crypto";

import "@testing-library/jest-dom";

if (!globalThis.crypto.randomUUID) {
  Object.defineProperty(globalThis.crypto, "randomUUID", {
    configurable: true,
    value: () => randomUUID(),
  });
}
