import { faker } from "@faker-js/faker/locale/pt_BR";
import { randomBairro } from "./bairros";

export type GeneratedMember = {
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  street: string;
  number: number;
  bairro: string;
  lat: number;
  lng: number;
  joinedAt: Date;
  ministry: string;
};

const MINISTRIES = [
  "Louvor",
  "Infantil",
  "Jovens",
  "Diaconato",
  "Intercessão",
  "Evangelismo",
  "Casais",
  "Mídia",
  "Recepção",
  "Ação Social",
];

// Espalha os membros dentro do bairro em um raio de ~700m do centro geocodificado,
// simulando ruas diferentes dentro do mesmo bairro.
function jitterCoordinate(value: number, degrees = 0.006): number {
  return value + (Math.random() - 0.5) * 2 * degrees;
}

export function generateFakeMember(): GeneratedMember {
  const sex = faker.person.sexType();
  const bairro = randomBairro();

  return {
    name: faker.person.fullName({ sex }),
    age: faker.number.int({ min: 5, max: 85 }),
    gender: sex === "male" ? "Masculino" : "Feminino",
    phone: `(98) 9${faker.string.numeric(4)}-${faker.string.numeric(4)}`,
    email: faker.internet.email().toLowerCase(),
    street: faker.location.street(),
    number: faker.number.int({ min: 1, max: 2500 }),
    bairro: bairro.name,
    lat: jitterCoordinate(bairro.lat),
    lng: jitterCoordinate(bairro.lng),
    joinedAt: faker.date.between({ from: "2012-01-01", to: new Date() }),
    ministry: faker.helpers.arrayElement(MINISTRIES),
  };
}

export function generateFakeMembers(count: number): GeneratedMember[] {
  return Array.from({ length: count }, generateFakeMember);
}
