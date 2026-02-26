"use client";

import { mockOrder, mockReceipt, paymentNumber } from "@/shared/mocks";
import { TCloudPaymentsPaymentBlocksInitParams } from "@/shared/types";
import { CloudPaymentsConstructor } from "@/widgets/CloudPaymentsConstructor";
import { useRef } from "react";

export default function Home() {
  const paymentBlocksContainerRef = useRef<HTMLDivElement | null>(null);

  const initParams: TCloudPaymentsPaymentBlocksInitParams = {
    publicTerminalId: "test_api_00000000000000000000002",
    publicId: "test_api_00000000000000000000002",
    paymentSchema: "Single",
    description: `Оплата заказа на сайте https://example.com`,
    amount: mockOrder.amount.value,
    currency:
      mockOrder.amount.unit.id.toUpperCase() as TCloudPaymentsPaymentBlocksInitParams["currency"],
    externalId: paymentNumber,
    InvoiceId: paymentNumber,
    invoiceId: paymentNumber,
    accountId: mockOrder.payer.id,
    receiptEmail: mockOrder.payer.email,
    email: mockOrder.payer.email,
    requireEmail: true,
    emailBehavior: "Required",
    language: "ru-RU",
    data: {
      cloudpayments: {
        CustomerReceipt: {
          Amounts: {
            Electronic: mockReceipt.amountsElectronic,
          },
          Email: mockReceipt.email,
          IsInternetPayment: mockReceipt.isInternetPayment,
          TaxationSystem: String(mockReceipt.taxationSystem),
          Items: mockReceipt.items.map((item) => ({
            Amount: item.amount,
            Label: item.label,
            Method: item.method,
            Object: item.object,
            Price: item.price,
            Quantity: item.quantity,
            Vat: item.vat,
          })),
        },
      },
    },
  };

  const paymentData = { initParams, payerEmail: mockOrder.payer.email };

  return (
    <CloudPaymentsConstructor
      paymentData={paymentData}
      paymentBlocksContainerRef={paymentBlocksContainerRef}
    />
  );
}
