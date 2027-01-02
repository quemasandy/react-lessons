import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadFavorites, saveFavorites } from "./storageFavorites";

function createInMemoryStorage() {
  const items = new Map<string, string>();

  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      items.set(key, value);
    },
  };
}

describe("storageFavorites", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createInMemoryStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("devuelve una lista vacía si nunca se guardó nada", () => {
    expect(loadFavorites()).toEqual([]);
  });

  it("recupera los mismos favoritos, en el mismo orden", () => {
    saveFavorites([3, 1, 2]);

    expect(loadFavorites()).toEqual([3, 1, 2]);
  });

  it("reemplaza la lista anterior en vez de acumularla", () => {
    saveFavorites([1, 2]);
    saveFavorites([3]);

    expect(loadFavorites()).toEqual([3]);
  });

  it("queda vacía al quitar el último favorito", () => {
    saveFavorites([1]);
    saveFavorites([]);

    expect(loadFavorites()).toEqual([]);
  });

  it("lee los favoritos ya guardados en el navegador", () => {
    localStorage.setItem("favorites", "[1,2]");

    expect(loadFavorites()).toEqual([1, 2]);
  });

  it("guarda como JSON en la clave «favorites»", () => {
    saveFavorites([1, 2]);

    expect(localStorage.getItem("favorites")).toBe("[1,2]");
  });
});
