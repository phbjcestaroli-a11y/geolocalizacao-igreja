import bairrosData from "../../data/bairros.json";

export type Bairro = {
  name: string;
  lat: number;
  lng: number;
};

export const BAIRROS: Bairro[] = bairrosData;

// Bairro e localização exata da sede da Igreja Território de Deus (ITD)
export const CHURCH_NAME = "TERRITÓRIO DE DEUS";
export const CHURCH_BAIRRO = "Araçagi";
export const CHURCH_MAPS_URL = "https://maps.app.goo.gl/4jn9BvkyR11jvpXj7";

export const CHURCH_LOCATION: Bairro = {
  name: CHURCH_BAIRRO,
  lat: -2.4734828,
  lng: -44.1807716,
};

export function getBairro(name: string): Bairro | undefined {
  return BAIRROS.find((b) => b.name === name);
}

export function randomBairro(): Bairro {
  return BAIRROS[Math.floor(Math.random() * BAIRROS.length)];
}
