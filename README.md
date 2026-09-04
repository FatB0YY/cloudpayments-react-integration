**English** | [Русский](./README.ru.md)

# CloudPayments PaymentBlocks + Next.js

A working example of embedding a third-party payment widget into a Next.js application: script loading, widget lifecycle, SSR guards and failure handling.

The provider here is [CloudPayments](https://cloudpayments.ru), a payment gateway widely used in Russia and the CIS, and its **PaymentBlocks** widget, which renders custom bank card inputs. The specific provider matters less than the pattern — the same problems appear with Stripe Elements, Adyen Components or any other hosted payment form: a script you do not control, a widget with its own lifecycle, and a server that has no `window`.

## What it demonstrates

- Loading `paymentblocks.js` through `next/script`
- Typing `initParams` in TypeScript
- Safe mount and unmount of the widget
- Handling the `success`, `fail` and `destroy` events
- Surfacing script load failures — ad blockers, CSP and similar
- Passing data for a fiscal receipt

## Quick start

    npm install
    npm run dev

Then open `http://localhost:3000`.

## Stack

Next.js (App Router), React, TypeScript, the CloudPayments widget at `https://widget.cloudpayments.ru/bundles/paymentblocks.js`, and its `window.cp.PaymentBlocks` API.

## Walkthrough

### 1. Payment parameters

A `TCloudPaymentsPaymentBlocksInitParams` object describes the payment:

```ts
const initParams: TCloudPaymentsPaymentBlocksInitParams = {
  publicTerminalId: "...",
  publicId: "...",
  paymentSchema: "Single",
  description: "Order payment...",
  amount: 100,
  currency: "RUB",
  ...
}
```

The demo uses test keys.

### 2. Loading the script

```tsx
<Script
  src="https://widget.cloudpayments.ru/bundles/paymentblocks.js"
  strategy="afterInteractive"
/>
```

Two pieces of state track the load: `isLoadingScript` and `isErrorScript`. If the script is blocked — by an ad blocker or a Content Security Policy — an `ErrorView` is rendered instead of a silently empty form.

### 3. Mounting PaymentBlocks

```ts
const blocksApp = new cp.PaymentBlocks(initParams, options);
blocksApp.mount(mountEl);
```

Before mounting again, the previous instance is torn down:

```ts
blocksAppRef.current?.unmount?.();
```

This prevents leaks and duplicated forms.

### 4. Subscribing to events

```ts
blocksApp.on("success", handler);
blocksApp.on("fail", handler);
blocksApp.on("destroy", handler);
```

- `success` — payment completed
- `fail` — payment failed
- `destroy` — widget torn down

## Test card

    5555 5555 5555 4444
    Expiry: 11/11
    CVV: 111

CloudPayments test credentials.

## Fiscal receipts

Russian law (54-FZ) requires online payments to generate a fiscal receipt for the customer. The receipt data is passed through `initParams.data.cloudpayments.CustomerReceipt`:

- `Items`
- `TaxationSystem`
- `Amounts`
- `Email`
- `IsInternetPayment`

```ts
data: {
  cloudpayments: {
    CustomerReceipt: {
      Items: [...],
      TaxationSystem: "0",
      Amounts: { Electronic: 100 },
      Email: "test@example.com",
      IsInternetPayment: true,
    },
  },
}
```

## SSR and Next.js

`window.cp` only exists in the browser, so the component is marked as a client component and guards against server execution:

```ts
"use client";

if (typeof window === "undefined") return;
```

Without this the widget will not work.

## Things worth getting right

### Always clean the widget up

```ts
return () => {
  blocksApp.unmount();
};
```

Skipping this leads to duplicated iframes, memory leaks and repeated event subscriptions.

### Check that `window.cp` exists

```ts
if (!window.cp?.PaymentBlocks) return;
```

The script may be present in the document but not yet evaluated.

### Handle script load failure

Users frequently block `widget.cloudpayments.ru`. A payment form that renders nothing and says nothing is worse than an explicit error.

## Single vs Dual

```ts
paymentSchema: "Single" | "Dual";
```

- `Single` — one-stage payment, charged immediately
- `Dual` — two-stage: authorise, then capture

## Localisation

```ts
language: "ru-RU";
```

## Project structure

```
/app
  page.tsx
/widgets
  CloudPaymentsConstructor.tsx
/shared
  types.ts
  mocks.ts
```

## License

MIT.

## Author

Rodion Ramazanov — [GitHub](https://github.com/FatB0YY) · [Telegram](https://t.me/iamrodionn)
