export interface Country {
  name: string;
  capital: string;
  currency: string;
  population: string;
  continent: string;
  flag: string;
}

export interface GameInfo {
  id: string;
  title: string;
  category: string;
  description: string;
  rating: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: number;
}
