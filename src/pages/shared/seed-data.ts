import type { OrderColumn } from "./page-types";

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
