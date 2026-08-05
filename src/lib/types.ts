export type Member = {
  id: string;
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
  joinedAt: string;
  ministry: string;
  createdAt: string;
};

export type BairroSummary = {
  bairro: string;
  count: number;
  lat: number;
  lng: number;
};

export type NewsItem = {
  title: string;
  link: string;
  pubDate: string;
  source: string;
};
