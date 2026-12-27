/// <reference types="vite/client" />
/// <reference types="vite/client" />

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

declare module "*.js" {
  const content: Record<string, any>;
  export default content;
}

declare global {
  interface Window {
    __erpFetchInterceptorInstalled?: boolean;
  }
}

export {};