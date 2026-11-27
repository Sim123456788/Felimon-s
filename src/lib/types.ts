export type Gender = "men" | "women" | "youth";
export type Department = "footwear" | "apparel" | "accessories" | "gift-cards";
export type Art =
  | "low" | "high" | "runner" | "slide"
  | "tee" | "jersey" | "jacket" | "shorts" | "pants"
  | "cap" | "socks" | "bag" | "cleaner" | "giftcard";

export interface SizeStock {
  size: string;
  stock: number;
  /** Overrides the variant price (gift card amounts). */
  price?: number;
}

export interface Variant {
  color: string;
  family: string;
  hex: string;
  accent: string;
  /** Product photo. Without one, an illustration is drawn. */
  image?: string;
  price: number;
  compareAt?: number;
  sizes: SizeStock[];
}

export interface Product {
  handle: string;
  sku: string;
  vendor: string;
  name: string;
  genders: Gender[];
  department: Department;
  category: string;
  art: Art;
  ageGroup?: string;
  model?: string;
  tags: string[];
  isNew: boolean;
  createdAt: string;
  sold: number;
  /** Only set when there are real reviews. */
  rating?: number;
  reviews?: number;
  description: string;
  details: string[];
  variants: Variant[];
}

export interface CartLine {
  /** handle|color|size */
  id: string;
  handle: string;
  vendor: string;
  name: string;
  color: string;
  size: string;
  art: Art;
  hex: string;
  accent: string;
  image?: string;
  department: Department;
  category: string;
  price: number;
  compareAt?: number;
  qty: number;
  max: number;
}

export interface Address {
  name: string;
  email: string;
  phone: string;
  street: string;
  barangay: string;
  city: string;
  province: string;
  zip: string;
}

export type OrderStatus = "awaiting_payment" | "paid" | "cod" | "awaiting_transfer" | "cancelled";

/** An order as the customer sees it. The server adds private fields (access token, user id). */
export interface Order {
  number: string;
  placedAt: string;
  status: OrderStatus;
  lines: CartLine[];
  address: Address;
  delivery: string;
  payment: string;
  subtotal: number;
  discountLines: [string, number][];
  discount: number;
  shipping: number;
  total: number;
  paidAt?: string;
  paymentRef?: string;
}

export interface User {
  name: string;
  email: string;
  points: number;
  /** Printed and barcoded on the rewards card. */
  memberNo: string;
  since: string;
}

export interface Article {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  art: Art;
  hex: string;
  accent: string;
  image: string;
  sections: { heading: string; body: string }[];
}
