export interface Product {
  id: number;
  name: string;
}

export interface Marketplace {
  code: string;
  name: string;
}

export interface Catalog {
  products: Product[];
  marketplaces: Marketplace[];
}
