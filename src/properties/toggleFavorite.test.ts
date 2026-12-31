import { describe, expect, it } from "vitest";
import { toggleFavorite } from "./toggleFavorite";

describe("toggleFavorite", () => {
  it("agrega el alojamiento si no estaba", () => {
    expect(toggleFavorite([1], 2)).toEqual([1, 2]);
  });

  it("quita solo ese alojamiento si ya estaba", () => {
    expect(toggleFavorite([1, 2, 3], 2)).toEqual([1, 3]);
  });

  it("no modifica la lista original, para que React detecte el cambio", () => {
    const favorites = [1, 2];

    toggleFavorite(favorites, 3);
    toggleFavorite(favorites, 1);

    expect(favorites).toEqual([1, 2]);
  });
});
