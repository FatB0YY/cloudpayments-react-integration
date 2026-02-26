/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import Script from "next/script";
import { type FC, type RefObject, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { type TPaymentData } from "@/shared/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/shared/ui/card";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Spinner } from "@/shared/ui/spinner";

interface CloudPaymentsConstructorProps {
  paymentBlocksContainerRef: RefObject<HTMLDivElement | null>;
  paymentData: TPaymentData;
}

export const CloudPaymentsConstructor: FC<CloudPaymentsConstructorProps> = ({
  paymentBlocksContainerRef,
  paymentData,
}) => {
  const [showSpinner, setShowSpinner] = useState(false);

  const [isLoadingScript, setIsLoadingScript] = useState(() => {
    if (typeof window === "undefined") return true;

    return !window.cp?.PaymentBlocks;
  });
  const [isErrorScript, setIsErrorScript] = useState(false);

  const blocksAppRef = useRef<any | null>(null);

  const getCp = () => (typeof window === "undefined" ? undefined : window.cp);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (window.cp?.PaymentBlocks && isLoadingScript) {
      setIsLoadingScript(false);
      setIsErrorScript(false);
    }
  }, [isLoadingScript]);

  useEffect(() => {
    const cp = getCp();

    if (isLoadingScript || !cp?.PaymentBlocks) return;

    const initParams = paymentData.initParams;

    if (!initParams) return;

    const mountEl = paymentBlocksContainerRef.current;

    if (!mountEl) return;

    setShowSpinner(true);
    const spinnerTimer = window.setTimeout(() => {
      setShowSpinner(false);
    }, 5000);

    blocksAppRef.current?.unmount?.();

    const options = {};

    const blocksApp = new cp.PaymentBlocks(initParams, options);
    blocksAppRef.current = blocksApp;

    blocksApp.mount(mountEl);

    blocksApp.on("destroy", () => {
      console.log("destroy");
    });

    blocksApp.on("success", (result) => {
      alert("Успех!");
    });

    blocksApp.on("fail", () => {
      toast.error(
        "Оплата не прошла. Попробуйте ещё раз или используйте другую карту.",
        {
          id: "cp-payment-fail",
        },
      );
    });

    return () => {
      window.clearTimeout(spinnerTimer);

      try {
        blocksApp.unmount();
      } catch {
        /* empty */
      }

      blocksAppRef.current = null;

      const element = paymentBlocksContainerRef.current;

      if (element) {
        element.innerHTML = "";
      }
    };
  }, [isLoadingScript, paymentData.initParams, paymentBlocksContainerRef]);

  return (
    <>
      <div className="flex flex-col gap-2 sm:gap-4 max-w-179.25 mx-auto mt-15">
        <Card>
          <CardHeader className="gap-0 text-2xl font-medium sm:text-3xl">
            Оплата картой
          </CardHeader>

          <CardContent className="gap-4 flex flex-col">
            <CardDescription>
              Для тестирования используйте данные карты: 5555 5555 5555 4444,
              дата: 11/11, код: 111
            </CardDescription>

            <div ref={paymentBlocksContainerRef} />

            {showSpinner ? (
              <div className="flex justify-center">
                <Spinner className="size-5" />
              </div>
            ) : null}

            {isErrorScript ? (
              <ErrorView
                title="Не удалось загрузить форму оплаты"
                description="Похоже, что платёжный модуль был заблокирован расширением браузера или настройками безопасности. Попробуйте временно отключить блокировщик рекламы, обновить страницу или открыть сайт в другом браузере."
              />
            ) : null}
          </CardContent>

          <CardFooter className="text-base font-medium">
            Чек будет отправлен на почту {paymentData.payerEmail}
          </CardFooter>
        </Card>
      </div>

      <Script
        id="cloudpayments-paymentblocks"
        src="https://widget.cloudpayments.ru/bundles/paymentblocks.js"
        strategy="afterInteractive"
        onLoad={() => {
          setIsErrorScript(false);
          setIsLoadingScript(false);
        }}
        onError={() => {
          setIsErrorScript(true);
          setIsLoadingScript(false);
        }}
      />
    </>
  );
};
