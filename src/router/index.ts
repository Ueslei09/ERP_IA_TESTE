// src/router/index.js
import { createRouter, createWebHistory } from "vue-router";
import { useGlobalPreloader } from "@/shared/GlobalPreloader/composables/useGlobalPreloader.js";
import { EMISSOR_NFE_ROUTES } from "@/modules/emissor-fiscal/services/emissorNfeService.js";
import { CONTAS_RECEBER_ROUTES } from "@/modules/contas-receber/services/contasReceberService.js";
import { SAIDAS_NOTAS_ROUTES } from "@/modules/notas-saidas/services/saidasNotasService.js";
import { PLANO_CONTAS_CENTROS_CUSTO_ROUTES } from "@/modules/financeiro-contabil/services/planoContasCentrosCustoService.js";
import { RELATORIOS_CONTAS_RECEBER_ROUTES } from "@/modules/relatorios-financeiros/services/relatorioContasReceberService.js";
import { NOTIFICACOES_COBRANCA_ROUTES } from "@/modules/notificacoes-cobranca/services/notificacoesCobrancaService.js";
import LoginView from "../login/views/LoginView.vue";
import HomeErpView from "../modules/views/HomeErpView.vue";

export const NOTIFICACOES_ROBO_ROUTES = {
  notificacoesRobo: "/notificacoes-robo",
};

const CHAVES_SESSAO = [
  "erp_ia_token",
  "erp_jwt_token",
  "token",
  "erp_tenant_id",
  "tenant_id",
  "empresa_id",
  "erp_user",
  "usuario",
  "user",
  "sessao_erp",
];

function hasValidSessionToken() {
  if (typeof window === "undefined") return false;
  return Boolean(
    localStorage.getItem("erp_ia_token") ||
      localStorage.getItem("erp_jwt_token") ||
      localStorage.getItem("token") ||
      sessionStorage.getItem("erp_ia_token") ||
      sessionStorage.getItem("erp_jwt_token")
  );
}

function extrairUrlFetch(input) {
  if (!input) return "";
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.toString();
  if (typeof input === "object" && typeof input.url === "string") return input.url;
  return String(input);
}

function deveIgnorarLogoutEm401(url) {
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

export function limparSessaoERedirecionarLogin() {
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

const { mostrarPreloader, esconderPreloader } = useGlobalPreloader();

router.beforeEach((to) => {
  const isLoggedIn = hasValidSessionToken();

  if (to.meta.requiresAuth && !isLoggedIn) {
    return { name: "login" };
  }

  if (to.name === "login" && isLoggedIn) {
    return { name: "home" };
  }

  return true;
});

export default router;