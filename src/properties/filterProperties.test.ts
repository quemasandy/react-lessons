import { describe, expect, it } from "vitest";
import type { Property } from "./property";
import { filterProperties } from "./filterProperties";

const quito: Property = {
  id: 1,
  title: "Apartamento moderno",
  city: "Quito",
  price: 75,
  available: true,
};
const cuenca: Property = {
  id: 2,
  title: "Casa de campo",
  city: "Cuenca",
  price: 120,
  available: false,
};
const banos: Property = {
  id: 3,
  title: "Cabaña en la montaña",
  city: "Baños",
  price: 90,
  available: true,
};
const properties = [quito, cuenca, banos];

describe("filterProperties", () => {
  it("devuelve todos, en el mismo orden, sin búsqueda ni filtro", () => {
    expect(filterProperties(properties, "", false)).toEqual(properties);
  });

  it("busca por una parte de la ciudad, sin importar mayúsculas ni espacios", () => {
    expect(filterProperties(properties, "  qUi ", false)).toEqual([quito]);
  });

  it("no busca en el título", () => {
    expect(filterProperties(properties, "Casa", false)).toEqual([]);
  });

  it("deja solo los disponibles cuando se pide", () => {
    expect(filterProperties(properties, "", true)).toEqual([quito, banos]);
  });

  it("exige cumplir la búsqueda y la disponibilidad a la vez", () => {
    expect(filterProperties(properties, "cuenca", false)).toEqual([cuenca]);
    expect(filterProperties(properties, "cuenca", true)).toEqual([]);
  });
});
