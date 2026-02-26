declare global {
  interface Window {
    cp?: {
      PaymentBlocks?: new (
        initializationParams: any,
        customizationParams?: any,
      ) => {
        mount(element: HTMLElement): void;
        unmount(): void;
        update(params: any): void;

        on(
          event: "success" | "fail" | "destroy",
          handler: (result?: any) => void,
        ): void;

        off(event: "success" | "fail" | "destroy"): void;
      };
    };
  }
}

export {};
