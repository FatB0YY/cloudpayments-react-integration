export const mockOrder = {
  amount: {
    value: 1000,
    unit: {
      id: "RUB",
    },
  },
  payer: {
    id: "user_12345",
    email: "customer@example.com",
  },
};

export const mockReceipt = {
  amountsElectronic: 1000,
  email: "customer@example.com",
  isInternetPayment: true,
  taxationSystem: 1, // ОСН
  items: [
    {
      amount: 500,
      label: "Товар 1",
      method: 4, // Полный расчет
      object: 1, // Товар
      price: 500,
      quantity: 1,
      vat: 20, // НДС 20%
    },
    {
      amount: 500,
      label: "Товар 2",
      method: 4,
      object: 1,
      price: 250,
      quantity: 2,
      vat: 10, // НДС 10%
    },
  ],
};

export const paymentNumber = "ORDER_" + Date.now();
