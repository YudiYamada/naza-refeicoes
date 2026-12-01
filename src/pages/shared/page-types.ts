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

export type Client = {
  name: string;
  phone: string;
  address: string;
  additionalPhones?: string[];
  additionalAddresses?: string[];
  locationInfo?: string[];
  registeredSince?: string;
  lastOrder?: string;
  lifetimeOrders?: number;
  recentOrders?: ClientOrder[];
  balance: number;
  debt: number;
  orders: number;
};

export type ClientOrder = {
  number: string;
  date: string;
  summary: string;
  items: string[];
  paymentMethod: string;
  total: string;
  status: string;
  amount: number;
  paymentStatus: "credit" | "paid";
};

export type ClientFilter = "all" | "balance" | "debt";
