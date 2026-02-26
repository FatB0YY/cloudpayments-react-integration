# cloudpayments-react-integration

Этот репозиторий содержит пример интеграции платежного конструктора CloudPayments с кастомными инпутами для карт в React приложении.

# CloudPayments PaymentBlocks + Next.js (Demo)

Демо-проект с интеграцией конструктора банковской карты через виджет **PaymentBlocks** от CloudPayments в приложении на Next.js (App Router, `use client`).

Репозиторий показывает:

- подключение `paymentblocks.js` через `next/script`
- типизацию `initParams` на TypeScript
- безопасный mount / unmount виджета
- обработку событий `success`, `fail`, `destroy`
- отображение ошибок загрузки скрипта (AdBlock, CSP и т.д.)
- передачу данных для онлайн-чека (54-ФЗ)

## Быстрый старт

```bash
npm install
npm run dev
```

Откройте:

```
http://localhost:3000
```

## Что используется

- Next.js (App Router)
- React
- TypeScript
- Виджет `https://widget.cloudpayments.ru/bundles/paymentblocks.js`
- API: `window.cp.PaymentBlocks`

## Архитектура

### 1. Инициализация параметров оплаты

Создаётся объект `TCloudPaymentsPaymentBlocksInitParams`:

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

Используются состояния:

- `isLoadingScript`
- `isErrorScript`

Если скрипт блокируется (AdBlock / CSP), показывается `ErrorView`.

### 3. Монтирование PaymentBlocks

```ts
const blocksApp = new cp.PaymentBlocks(initParams, options);
blocksApp.mount(mountEl);
```

Перед повторным mount вызывается:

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

Для тестирования используйте:

```
5555 5555 5555 4444
Дата: 11/11
CVV: 111
```

Тестовые данные CloudPayments.

## Поддержка онлайн-чека (54-ФЗ)

В `initParams.data.cloudpayments.CustomerReceipt` передаются:

- `Items`
- `TaxationSystem`
- `Amounts`
- `Email`
- `IsInternetPayment`

Пример:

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

Так как `window.cp` существует только в браузере:

```ts
if (typeof window === "undefined") return;
```

Компонент помечен:

```ts
"use client";
```

Без этого виджет работать не будет.

## Важные моменты

### Всегда очищайте виджет

```ts
return () => {
  blocksApp.unmount();
};
```

Иначе возможны:

- дублирование iframe
- memory leak
- повторные подписки на события

### Проверяйте наличие `window.cp`

```ts
if (!window.cp?.PaymentBlocks) return;
```

### Обрабатывайте ошибку загрузки скрипта

Пользователи часто блокируют `widget.cloudpayments.ru`.

## Single vs Dual

```ts
paymentSchema: "Single" | "Dual";
```

- `Single` — одностадийный платёж (сразу списание)
- `Dual` — двухстадийный (блокировка → подтверждение)

## Локализация

```ts
language: "ru-RU";
```

## Структура демо

```
/app
  page.tsx
/widgets
  CloudPaymentsConstructor.tsx
/shared
  types.ts
  mocks.ts
```
