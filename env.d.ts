/// <reference types="vite/client" />

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

declare module "*.js" {
  const content: Record<string, any>;
  export default content;
  export const EMISSOR_NFE_ROUTES: Record<string, any>;
  export const CONTAS_RECEBER_ROUTES: Record<string, any>;
  export const SAIDAS_NOTAS_ROUTES: Record<string, any>;
  export const PLANO_CONTAS_CENTROS_CUSTO_ROUTES: Record<string, any>;
  export const RELATORIOS_CONTAS_RECEBER_ROUTES: Record<string, any>;
  export const NOTIFICACOES_COBRANCA_ROUTES: Record<string, any>;
}

interface Window {
  __erpFetchInterceptorInstalled?: boolean;
}