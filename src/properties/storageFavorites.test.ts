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

  it("devuelve true si pudo guardar los favoritos", () => {
    expect(saveFavorites([1, 2])).toBe(true);
  });

  it("devuelve false, sin lanzar un error, si no pudo guardarlos", () => {
    vi.stubGlobal("localStorage", {
      setItem: () => {
        throw new Error("Acceso denegado");
      },
    });

    expect(saveFavorites([1, 2])).toBe(false);
  });

  it("devuelve una lista vacía si lo guardado no es JSON válido", () => {
    localStorage.setItem("favorites", "[1,2");

    expect(loadFavorites()).toEqual([]);
  });

  it.each(["null", "5", '"1,2"', '{"id":1}'])(
    "devuelve una lista vacía si lo guardado no es una lista: %s",
    (stored) => {
      localStorage.setItem("favorites", stored);

      expect(loadFavorites()).toEqual([]);
    },
  );

  it.each(['["1","2"]', '[1,"2"]', "[1,null]"])(
    "descarta la lista completa si algún id no es un número: %s",
    (stored) => {
      localStorage.setItem("favorites", stored);

      expect(loadFavorites()).toEqual([]);
    },
  );

  it("devuelve una lista vacía si el navegador bloquea localStorage", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("Acceso denegado");
      },
    });

    expect(loadFavorites()).toEqual([]);
  });
});
