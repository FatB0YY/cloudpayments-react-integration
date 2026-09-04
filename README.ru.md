[English](./README.md) | **Русский**

# CloudPayments PaymentBlocks + Next.js

Рабочий пример встраивания стороннего платёжного виджета в приложение на Next.js: загрузка скрипта, жизненный цикл виджета, защита от SSR и обработка сбоев.

Провайдер здесь — [CloudPayments](https://cloudpayments.ru) и его виджет **PaymentBlocks**, отрисовывающий кастомные инпуты банковской карты. Конкретный провайдер при этом вторичен: те же задачи возникают со Stripe Elements, Adyen Components и любой другой размещённой платёжной формой — сторонний скрипт, который вы не контролируете, виджет со своим жизненным циклом и сервер, на котором нет `window`.

## Что показано

- Подключение `paymentblocks.js` через `next/script`
- Типизация `initParams` на TypeScript
- Безопасные mount и unmount виджета
- Обработка событий `success`, `fail`, `destroy`
- Отображение ошибок загрузки скрипта — AdBlock, CSP и тому подобное
- Передача данных для онлайн-чека (54-ФЗ)

## Быстрый старт

    npm install
    npm run dev

Откройте `http://localhost:3000`.

## Стек

Next.js (App Router), React, TypeScript, виджет CloudPayments по адресу `https://widget.cloudpayments.ru/bundles/paymentblocks.js` и его API `window.cp.PaymentBlocks`.

## Разбор

### 1. Параметры оплаты

Платёж описывается объектом `TCloudPaymentsPaymentBlocksInitParams`:

```ts
const initParams: TCloudPaymentsPaymentBlocksInitParams = {
  publicTerminalId: "...",
  publicId: "...",
  paymentSchema: "Single",
  description: "Оплата заказа...",
  amount: 100,
  currency: "RUB",
  ...
}
```

В демо используются тестовые ключи.

### 2. Подключение скрипта

```tsx
<Script
  src="https://widget.cloudpayments.ru/bundles/paymentblocks.js"
  strategy="afterInteractive"
/>
```

За загрузкой следят два состояния: `isLoadingScript` и `isErrorScript`. Если скрипт заблокирован — AdBlock'ом или политикой CSP — вместо молча пустой формы отрисовывается `ErrorView`.

### 3. Монтирование PaymentBlocks

```ts
const blocksApp = new cp.PaymentBlocks(initParams, options);
blocksApp.mount(mountEl);
```

Перед повторным монтированием предыдущий экземпляр уничтожается:

```ts
blocksAppRef.current?.unmount?.();
```

Это предотвращает утечки и дублирование формы.

### 4. Подписка на события

```ts
blocksApp.on("success", handler);
blocksApp.on("fail", handler);
blocksApp.on("destroy", handler);
```

- `success` — успешная оплата
- `fail` — ошибка оплаты
- `destroy` — уничтожение виджета

## Тестовая карта

    5555 5555 5555 4444
    Дата: 11/11
    CVV: 111

Тестовые данные CloudPayments.

## Онлайн-чек (54-ФЗ)

Данные чека передаются в `initParams.data.cloudpayments.CustomerReceipt`:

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

## SSR и Next.js

`window.cp` существует только в браузере, поэтому компонент помечен как клиентский и защищён от выполнения на сервере:

```ts
"use client";

if (typeof window === "undefined") return;
```

Без этого виджет работать не будет.

## На что обратить внимание

### Всегда очищайте виджет

```ts
return () => {
  blocksApp.unmount();
};
```

Иначе возможны дублирование iframe, утечки памяти и повторные подписки на события.

### Проверяйте наличие `window.cp`

```ts
if (!window.cp?.PaymentBlocks) return;
```

Скрипт может быть в документе, но ещё не выполнен.

### Обрабатывайте ошибку загрузки скрипта

Пользователи часто блокируют `widget.cloudpayments.ru`. Платёжная форма, которая ничего не отрисовала и ничего не сказала, хуже явной ошибки.

## Single vs Dual

```ts
paymentSchema: "Single" | "Dual";
```

- `Single` — одностадийный платёж, списание сразу
- `Dual` — двухстадийный: блокировка, затем подтверждение

## Локализация

```ts
language: "ru-RU";
```

## Структура проекта

```
/app
  page.tsx
/widgets
  CloudPaymentsConstructor.tsx
/shared
  types.ts
  mocks.ts
```

## Лицензия

MIT.

## Автор

Родион Рамазанов — [GitHub](https://github.com/FatB0YY) · [Telegram](https://t.me/iamrodionn)
