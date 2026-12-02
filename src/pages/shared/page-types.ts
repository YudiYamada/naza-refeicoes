export type OrderItem = {
  name: string;
  description?: string;
  price: string;
};

export type Order = {
  number: string;
  customer: string;
  address: string;
  time: string;
  items: OrderItem[];
  payment: string;
  total: string;
  courier?: string;
  deliveredAt?: string;
};

export type OrderColumn = {
  id: "preparing" | "delivery" | "completed";
  title: string;
  orders: Order[];
};
