export type Product = {
  product_id: string;
  name: string;
  category: string;
  price: number;
};

export const PRODUCT_CATALOG: Product[] = [
  {
    product_id: "product_1001",
    name: "Wireless Headphones",
    category: "electronics",
    price: 129.99,
  },
  {
    product_id: "product_1002",
    name: "Mechanical Keyboard",
    category: "electronics",
    price: 89.0,
  },
  {
    product_id: "product_1003",
    name: "USB-C Hub",
    category: "electronics",
    price: 49.5,
  },
  {
    product_id: "product_2001",
    name: "Trail Running Shoes",
    category: "footwear",
    price: 140.0,
  },
  {
    product_id: "product_2002",
    name: "Canvas Sneakers",
    category: "footwear",
    price: 65.0,
  },
  {
    product_id: "product_3001",
    name: "Ceramic Mug Set",
    category: "home",
    price: 28.0,
  },
  {
    product_id: "product_3002",
    name: "Desk Lamp",
    category: "home",
    price: 45.0,
  },
  {
    product_id: "product_4001",
    name: "Organic Cotton Tee",
    category: "apparel",
    price: 32.0,
  },
  {
    product_id: "product_4002",
    name: "Fleece Hoodie",
    category: "apparel",
    price: 58.0,
  },
  {
    product_id: "product_5001",
    name: "Stainless Water Bottle",
    category: "outdoors",
    price: 24.0,
  },
];

const CATEGORIES = [...new Set(PRODUCT_CATALOG.map((p) => p.category))];

export function randomProduct(): Product {
  return PRODUCT_CATALOG[Math.floor(Math.random() * PRODUCT_CATALOG.length)]!;
}

export function randomCategoryPath(): string {
  const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)]!;
  return `/category/${category}`;
}

export function productPath(product: Product): string {
  return `/product/${product.product_id}`;
}
