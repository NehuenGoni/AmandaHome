import "@testing-library/jest-dom/vitest";

// jsdom no implementa matchMedia; ThemeContext lo usa para resolver la preferencia "system".
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
});

// jsdom no implementa IntersectionObserver; framer-motion lo usa en las animaciones `whileInView` de la home.
class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
Object.defineProperty(window, "IntersectionObserver", { writable: true, value: IntersectionObserverStub });

// Node 22+ trae un `localStorage` global experimental (webstorage) que, sin
// `--localstorage-file`, vale `undefined` y tapa al de jsdom. Pasar ese flag no
// sirve: Node 20 (el de .nvmrc) no lo reconoce. Si falta, se instala un Storage
// en memoria; donde jsdom ya lo provee (Node 20) no se toca.
class MemoryStorage implements Storage {
  private data = new Map<string, string>();

  get length(): number {
    return this.data.size;
  }
  clear(): void {
    this.data.clear();
  }
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
  setItem(key: string, value: string): void {
    this.data.set(key, String(value));
  }
}

for (const name of ["localStorage", "sessionStorage"] as const) {
  if (typeof window[name] === "undefined") {
    Object.defineProperty(window, name, { configurable: true, value: new MemoryStorage() });
  }
}
