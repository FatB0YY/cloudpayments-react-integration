type TCloudPaymentsLanguage = "ru-RU";

type TCloudPaymentsCurrency = "RUB";

export type TCloudPaymentsPaymentBlocksInitParams = {
  publicTerminalId: string;
  publicId: string;
  paymentSchema: "Single" | "Dual";
  description: string;
  amount: number;
  currency: TCloudPaymentsCurrency;
  externalId: string;
  accountId: string;
  InvoiceId: string;
  invoiceId: string;
  receiptEmail: string;
  emailBehavior: "Required" | "Hidden" | "Optional";
  email: string;
  requireEmail: boolean;
  language: TCloudPaymentsLanguage;
  data: {
    cloudpayments: {
      CustomerReceipt: {
        Items: Array<{
          Label: string;
          Price: number;
          Quantity: number;
          Vat: number;
          Amount: number;
          Method: number;
          Object: number;
        }>;
        TaxationSystem: string;
        Amounts: {
          Electronic: number;
        };
        Email: string;
        IsInternetPayment: boolean;
      };
    };
  };
};

export type TPaymentData = {
  initParams: TCloudPaymentsPaymentBlocksInitParams;
  payerEmail: string;
};
