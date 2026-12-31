// src/router/index.ts
import { createRouter, createWebHistory } from "vue-router";
import { EMISSOR_NFE_ROUTES } from "@/modules/emissor-fiscal/services/emissorNfeService.js";
import { CONTAS_RECEBER_ROUTES } from "@/modules/contas-receber/services/contasReceberService.js";
import { SAIDAS_NOTAS_ROUTES } from "@/modules/notas-saidas/services/saidasNotasService.js";
import { PLANO_CONTAS_CENTROS_CUSTO_ROUTES } from "@/modules/financeiro-contabil/services/planoContasCentrosCustoService.js";
import { RELATORIOS_CONTAS_RECEBER_ROUTES } from "@/modules/relatorios-financeiros/services/relatorioContasReceberService.js";
import { NOTIFICACOES_COBRANCA_ROUTES } from "@/modules/notificacoes-cobranca/services/notificacoesCobrancaService.js";
import LoginView from "../login/views/LoginView.vue";
import HomeErpView from "../modules/views/HomeErpView.vue";

declare global {
  interface Window {
    __erpFetchInterceptorInstalled?: boolean;
  }
}

export const NOTIFICACOES_ROBO_ROUTES = {
  notificacoesRobo: "/notificacoes-robo",
};

export const RAG_DOCUMENTOS_ROUTES = {
  ragDocumentos: "/rag-documentos",
};

export const CRM_ROUTES = {
  dashboard: "/crm",
};

const PERFIS_GESTOR_RAG = new Set([
  "gestor",
  "admin",
  "administrador",
  "diretoria",
  "financeiro_gestor",
]);

const CHAVES_USUARIO_RAG = [
  "erp_user",
  "usuario",
  "user",
  "agente_ia_user",
  "erp_ia_user",
  "erp_login_result",
  "sessao_erp",
];

const CHAVES_SESSAO = [
  "erp_ia_token",
  "erp_jwt_token",
  "token",
  "erp_tenant_id",
  "tenant_id",
  "empresa_id",
  ...CHAVES_USUARIO_RAG,
];

function hasValidSessionToken(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    localStorage.getItem("erp_ia_token") ||
      localStorage.getItem("erp_jwt_token") ||
      localStorage.getItem("token") ||
      sessionStorage.getItem("erp_ia_token") ||
      sessionStorage.getItem("erp_jwt_token")
  );
}

function hasGestorRole(): boolean {
  if (typeof window === "undefined") return false;
  if (import.meta.env.VITE_RAG_ALLOW_DEV === "true") return true;

  for (const chave of CHAVES_USUARIO_RAG) {
    const bruto =
      localStorage.getItem(chave) || sessionStorage.getItem(chave);
    if (!bruto) continue;

    try {
      const parsed = JSON.parse(bruto);
      const obj = parsed?.user || parsed?.usuario || parsed;
      const candidatos = [
        obj?.perfil,
        obj?.role,
        obj?.cargo,
        obj?.nivel,
        obj?.departamento?.perfil,
        obj?.departamento?.nome,
      ]
        .map((v) => String(v || "").trim().toLowerCase())
        .filter(Boolean);

      if (candidatos.some((c) => PERFIS_GESTOR_RAG.has(c))) return true;
    } catch {
      // ignora JSON inválido
    }
  }

  return false;
}

function extrairUrlFetch(input: RequestInfo | URL): string {
  if (!input) return "";
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.toString();
  if (typeof input === "object" && typeof input.url === "string") return input.url;
  return String(input);
}

function deveIgnorarLogoutEm401(url: string): boolean {
  if (!url) return false;
  return url.includes("/autocomplete");
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      redirect: "/login",
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
    },
    {
      path: "/home",
      name: "home",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/cadastros/clientes",
      name: "clientes",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/cadastros/estados",
      name: "estados",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/cadastros/cidades",
      name: "cidades",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/cadastros/bairros",
      name: "bairros",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/cadastros/tipos-pagamento",
      name: "tipos-pagamento",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/cadastros/perfis-cliente",
      name: "perfis-cliente",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/cadastros/tipos-operacao",
      name: "tipos-operacao",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/cadastros/relatorios/clientes",
      name: "relatorio-clientes",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/cadastros/departamentos",
      name: "departamentos",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/cadastros/funcionarios",
      name: "funcionarios",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/cadastros/usuarios",
      name: "usuarios",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: "/agente-ia",
      name: "agente-ia",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: RAG_DOCUMENTOS_ROUTES.ragDocumentos,
      name: "rag-documentos",
      component: HomeErpView,
      meta: {
        requiresAuth: true,
        requiresGestor: true,
        titulo: "Base Documental RAG (PDF)",
      },
    },
    {
      path: "/cadastros/fiscal",
      name: "cadastros-fiscal",
      component: HomeErpView,
      meta: {
        requiresAuth: true,
        titulo: "Cadastros Fiscais (NCM / CFOP / Tributações)",
      },
    },
    {
      path: "/cadastros/produtos-fiscais",
      name: "produtos-fiscais",
      component: HomeErpView,
      meta: { requiresAuth: true },
    },
    {
      path: EMISSOR_NFE_ROUTES.emissorNfe,
      name: "emitir-notas",
      component: HomeErpView,
      meta: {
        requiresAuth: true,
        titulo: "Emitir Notas (NF-e)",
      },
    },
    {
      path: SAIDAS_NOTAS_ROUTES.saidasNotas,
      name: "saidas-notas",
      component: HomeErpView,
      meta: {
        requiresAuth: true,
        titulo: "Saídas de Notas",
      },
    },
    {
      path: CRM_ROUTES.dashboard,
      name: "crm-dashboard",
      component: HomeErpView,
      meta: {
        requiresAuth: true,
        titulo: "CRM Comercial & Carteira",
      },
    },
    {
      path: CONTAS_RECEBER_ROUTES.contasReceber,
      name: "contas-a-receber",
      component: HomeErpView,
      meta: {
        requiresAuth: true,
        titulo: "Contas a Receber",
      },
    },
    {
      path: PLANO_CONTAS_CENTROS_CUSTO_ROUTES.cadastro,
      name: "plano-contas-centros-custo",
      component: HomeErpView,
      meta: {
        requiresAuth: true,
        titulo: "Plano de Contas e Centros de Custo",
      },
    },
    {
      path: RELATORIOS_CONTAS_RECEBER_ROUTES.contasReceber,
      name: "relatorio-contas-a-receber",
      component: HomeErpView,
      meta: {
        requiresAuth: true,
        titulo: "Relatório de Contas a Receber",
      },
    },
    {
      path: NOTIFICACOES_COBRANCA_ROUTES.notificacoesCobranca,
      name: "notificacoes-cobranca",
      component: HomeErpView,
      meta: {
        requiresAuth: true,
        titulo: "Notificações de Cobrança",
      },
    },
    {
      path: NOTIFICACOES_ROBO_ROUTES.notificacoesRobo,
      name: "notificacoes-robo",
      component: HomeErpView,
      meta: {
        requiresAuth: true,
        titulo: "Robôs de Notificações",
      },
    },
    {
      path: "/cadastro-produtos",
      name: "CadastroProdutos",
      component: HomeErpView,
      meta: {
        requiresAuth: true,
        titulo: "Cadastro de Produtos",
      },
    },
  ],
});

export function limparSessaoERedirecionarLogin(): void {
  if (typeof window === "undefined") return;

  for (const chave of CHAVES_SESSAO) {
    localStorage.removeItem(chave);
    sessionStorage.removeItem(chave);
  }

  if (router.currentRoute.value.name !== "login") {
    router.replace({ name: "login" });
  }
}

// Intercepta globalmente qualquer fetch que devolva 401 (sessão expirada/inválida),
// exceto requisições de autocomplete para não derrubar a sessão durante a digitação.
if (typeof window !== "undefined" && !window.__erpFetchInterceptorInstalled) {
  window.__erpFetchInterceptorInstalled = true;
  const fetchOriginal = window.fetch.bind(window);
  window.fetch = async (...args) => {
    const urlRequisicao = extrairUrlFetch(args[0]);
    const resposta = await fetchOriginal(...args);
    if (
      resposta.status === 401 &&
      router.currentRoute.value.name !== "login" &&
      !deveIgnorarLogoutEm401(urlRequisicao)
    ) {
      limparSessaoERedirecionarLogin();
    }
    return resposta;
  };
}

router.beforeEach((to) => {
  const isLoggedIn = hasValidSessionToken();

  if (to.meta.requiresAuth && !isLoggedIn) {
    return { name: "login" };
  }

  if (to.name === "login" && isLoggedIn) {
    return { name: "home" };
  }

  if (to.meta.requiresGestor && !hasGestorRole()) {
    return { name: "agente-ia" };
  }

  return true;
});

export default router;