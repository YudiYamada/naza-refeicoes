import type { Client, OrderColumn } from "./page-types";

export const orderColumns: OrderColumn[] = [
  {
    id: "preparing",
    title: "Em preparo",
    orders: [
      {
        number: "1043",
        customer: "Carlos Eduardo Silva",
        address: "Rua Augusta, 1420 - Apto 82",
        time: "14:35",
        items: [
          {
            name: "2x Marmita Executiva",
            description: "Picanha + Arroz + Feijão Preto",
            price: "R$ 56,00",
          },
          {
            name: "1x Suco Natural de Laranja",
            description: "500ml - Sem açúcar",
            price: "R$ 12,00",
          },
        ],
        payment: "Pix",
        total: "R$ 68,00",
      },
      {
        number: "1044",
        customer: "Mariana Albuquerque",
        address: "Av. Paulista, 900 - Conjunto 14",
        time: "14:42",
        items: [
          {
            name: "1x Marmita Fitness",
            description: "Frango Grelhado, Batata Doce, Brócolis",
            price: "R$ 31,50",
          },
          {
            name: "1x Coca-Cola Zero",
            description: "Lata 350ml",
            price: "R$ 7,00",
          },
        ],
        payment: "Cartão",
        total: "R$ 38,50",
      },
      {
        number: "1045",
        customer: "Rodrigo Mendes",
        address: "Alameda Santos, 450 - Recepção",
        time: "14:50",
        items: [
          {
            name: "3x Marmita Tradicional",
            description: "Feijoada Completa com Couve e Farofa",
            price: "R$ 66,00",
          },
          {
            name: "3x Guaraná Antarctica",
            description: "Lata 350ml gelada",
            price: "R$ 18,00",
          },
        ],
        payment: "Pix",
        total: "R$ 84,00",
      },
    ],
  },
  {
    id: "delivery",
    title: "Saiu para entrega",
    orders: [
      {
        number: "1041",
        customer: "Fernanda Costa Ribeiro",
        address: "Rua Bela Cintra, 789 - Casa 2",
        time: "14:15",
        items: [
          {
            name: "1x Especial Salmão Grelhado",
            description: "Acompanha legumes ao vapor",
            price: "R$ 46,00",
          },
          {
            name: "1x Água Mineral sem Gás",
            price: "R$ 6,00",
          },
        ],
        payment: "Pix",
        total: "R$ 52,00",
        courier: "Motoboy: Lucas · Bag 04",
      },
      {
        number: "1042",
        customer: "Juliana Peixoto",
        address: "Rua Consolação, 2100 - Bloco B",
        time: "14:22",
        items: [
          {
            name: "2x Marmita Padrão",
            description: "Bife a Cavalo, Farofa, Arroz e Feijão",
            price: "R$ 56,00",
          },
          {
            name: "2x Suco de Maracujá",
            price: "R$ 16,00",
          },
        ],
        payment: "Cartão",
        total: "R$ 72,00",
        courier: "Motoboy: Marcos · Bag 02",
      },
    ],
  },
  {
    id: "completed",
    title: "Concluído",
    orders: [
      {
        number: "1040",
        customer: "Gustavo Vasconcelos",
        address: "Rua Haddock Lobo, 350 - Ap 41",
        time: "13:50",
        items: [
          {
            name: "1x Marmita Vegetariana",
            description: "Lasanha de Berinjela com Salada Crua",
            price: "R$ 31,00",
          },
          {
            name: "1x Suco Verde Detox",
            description: "Couve, Abacaxi, Gengibre 400ml",
            price: "R$ 10,00",
          },
        ],
        payment: "Pix (Pago)",
        total: "R$ 41,00",
        deliveredAt: "Entregue às 14:28",
      },
    ],
  },
];

export const initialClients: Client[] = [
  {
    name: "Maria Silva",
    phone: "(11) 91234-5678",
    address: "Rua das Flores, 123 - Centro",
    locationInfo: [
      "São Paulo - SP • CEP 01001-000",
      "Ref: Próximo à Praça Central, portão verde",
    ],
    registeredSince: "Outubro de 2023",
    lastOrder: "Hoje, às 12:15",
    lifetimeOrders: 14,
    recentOrders: [
      {
        number: "#1084",
        date: "Hoje, 12:15",
        summary: "2x Prato Executivo Bife a Cavalo + Coca Zero",
        items: ["2x Prato Executivo Bife a Cavalo", "1x Coca Zero"],
        paymentMethod: "Pix",
        total: "R$ 56,00",
        status: "Entregue",
        amount: 56,
        paymentStatus: "paid",
      },
      {
        number: "#1071",
        date: "Ontem, 11:50",
        summary: "1x Marmita Especial Frango Grelhado + Suco",
        items: ["1x Marmita Especial de Frango Grelhado", "1x Suco Natural"],
        paymentMethod: "Cartão",
        total: "R$ 32,00",
        status: "Entregue",
        amount: 32,
        paymentStatus: "paid",
      },
      {
        number: "#1049",
        date: "18/10, 12:30",
        summary: "2x Marmita Fitness Patinho Moído + Legumes",
        items: [
          "2x Marmita Fitness de Patinho Moído",
          "Acompanhamento de legumes",
        ],
        paymentMethod: "Pix",
        total: "R$ 64,00",
        status: "Concluído",
        amount: 64,
        paymentStatus: "paid",
      },
    ],
    balance: 0,
    debt: 0,
    orders: 2,
  },
  {
    name: "João Costa",
    phone: "(11) 99876-5432",
    address: "Av. Paulista, 1000 - Bela Vista",
    balance: 15,
    debt: 0,
    orders: 3,
  },
  {
    name: "Ana Pereira",
    phone: "(11) 98765-4321",
    address: "Rua do Ouro, 88 - Jardins",
    recentOrders: [
      {
        number: "#1078",
        date: "Ontem, 13:10",
        summary: "1x Marmita Família + Suco",
        items: ["1x Marmita Família", "1x Suco Natural"],
        paymentMethod: "Fiado",
        total: "R$ 38,00",
        status: "Fiado",
        amount: 38,
        paymentStatus: "credit",
      },
    ],
    balance: 0,
    debt: 38,
    orders: 1,
  },
  {
    name: "Carlos Almeida",
    phone: "(11) 97654-3210",
    address: "Rua Haddock Lobo, 200",
    balance: 0,
    debt: 0,
    orders: 2,
  },
  {
    name: "Beatriz Santos",
    phone: "(11) 96543-2109",
    address: "Praça da Sé, 1 - Apto 402",
    balance: 5,
    debt: 0,
    orders: 1,
  },
  {
    name: "Lucas Mendes",
    phone: "(11) 95432-1098",
    address: "Rua da Consolação, 2500",
    recentOrders: [
      {
        number: "#1062",
        date: "20/10, 12:30",
        summary: "1x Marmita Padrão",
        items: ["1x Marmita Padrão"],
        paymentMethod: "Fiado",
        total: "R$ 12,50",
        status: "Fiado",
        amount: 12.5,
        paymentStatus: "credit",
      },
    ],
    balance: 0,
    debt: 12.5,
    orders: 2,
  },
];
