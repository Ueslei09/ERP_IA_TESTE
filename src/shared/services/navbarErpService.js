// src/shared/services/navbarErpService.js
import { EMISSOR_NFE_ROUTES } from "@/modules/emissor-fiscal/services/emissorNfeService.js";
import { CONTAS_RECEBER_ROUTES } from "@/modules/contas-receber/services/contasReceberService.js";
import { SAIDAS_NOTAS_ROUTES } from "@/modules/notas-saidas/services/saidasNotasService.js";
import { PLANO_CONTAS_CENTROS_CUSTO_ROUTES } from "@/modules/financeiro-contabil/services/planoContasCentrosCustoService.js";
import { RELATORIOS_CONTAS_RECEBER_ROUTES } from "@/modules/relatorios-financeiros/services/relatorioContasReceberService.js";
import { NOTIFICACOES_COBRANCA_ROUTES } from "@/modules/notificacoes-cobranca/services/notificacoesCobrancaService.js";
import { CRM_ROUTES } from "@/modules/CRM-clientes/services/crmService.js";

export const NOTIFICACOES_ROBO_ROUTES = {
  notificacoesRobo: "/notificacoes-robo",
};

export const RAG_DOCUMENTOS_ROUTES = {
  ragDocumentos: "/rag-documentos",
};

export const navbarErpConfig = {
  brand: {
    type: "text", // "image" | "text" | "icon"
    text: "ERP IA",
    subtext: "Multitenant",
    icon: "bi-cpu-fill",
    imageSrc: "",
    imageAlt: "Logo do sistema ERP",
    imageHeight: 32,
  },
  layout: {
    fluid: true,
    darkBgColor: "#0a192f",
    hoverLineWidthPx: 21,
  },
  items: [
    {
      id: "cadastros-gerais",
      label: "Cadastros Gerais",
      icon: "bi-folder2-open",
      type: "dropdown",
      menus: [
        {
          id: "pessoas",
          title: "Pessoas",
          icon: "bi-people",
          routines: [
            { label: "Cadastro de Clientes", to: "/cadastros/clientes", icon: "bi-person-check" },
            { label: "Cadastro de Lojas", to: "/cadastros/lojas", icon: "bi-shop" },
            { label: "Usuários", to: "/cadastros/usuarios", icon: "bi-person-gear" },
            { label: "Funcionários", to: "/cadastros/funcionarios", icon: "bi-person-badge" },
            {
              label: "Relatórios de Clientes",
              to: "/cadastros/relatorios/clientes",
              icon: "bi-file-earmark-bar-graph",
            },
          ],
        },
        {
          id: "relatorio-gerais-pessoas",
          title: "Relatório Gerais",
          icon: "bi-clipboard-data",
          routines: [
            {
              label: "Relatórios de Clientes",
              to: "/cadastros/relatorios/clientes",
              icon: "bi-file-earmark-bar-graph",
            },
          ],
        },
        {
          id: "controles",
          title: "Controles",
          icon: "bi-sliders",
          routines: [
            { label: "Estados (UF / ICMS / DIFAL)", to: "/cadastros/estados", icon: "bi-map" },
            { label: "Cadastro de Cidades", to: "/cadastros/cidades", icon: "bi-building" },
            { label: "Cadastro de Bairros", to: "/cadastros/bairros", icon: "bi-geo-alt" },
            { label: "Tipos de Pagamento", to: "/cadastros/tipos-pagamento", icon: "bi-credit-card" },
            { label: "Perfil de Clientes", to: "/cadastros/perfis-cliente", icon: "bi-person-vcard" },
            { label: "Tipos de Operação", to: "/cadastros/tipos-operacao", icon: "bi-diagram-3" },
            { label: "Cadastro de Departamentos", to: "/cadastros/departamentos", icon: "bi-diagram-2" },
            { label: "Cadastro de Funcionários", to: "/cadastros/funcionarios", icon: "bi-person-badge" },
            { label: "Cadastros Fiscais (NCM/CFOP)", to: "/cadastros/fiscal", icon: "bi-receipt-cutoff" },
          ],
        },
        {
          id: "estoque",
          title: "Estoque",
          icon: "bi-box-seam",
          routines: [
            {
              label: "Cadastro de Produtos",
              to: "/cadastro-produtos",
              icon: "bi-box-seam-fill",
            },
            { label: "Saldos e Almoxarifado", to: "/estoque/saldos", icon: "bi-boxes" },
            { label: "Movimentações", to: "/estoque/movimentacoes", icon: "bi-arrow-left-right" },
            { label: "Inventário", to: "/estoque/inventario", icon: "bi-clipboard-check" },
            { label: "Produtos (Vínculo Fiscal)", to: "/cadastros/produtos-fiscais", icon: "bi-box-seam" },
          ],
        },
      ],
    },
    {
      id: "financeiro",
      label: "Financeiro",
      icon: "bi-cash-stack",
      type: "dropdown",
      menus: [
        {
          id: "rotinas-financeiras",
          title: "Rotinas Financeiras",
          icon: "bi-wallet2",
          routines: [
            { label: "Cadastro de Bancos", to: "/financeiro/bancos", icon: "bi-bank" },
            { label: "Contas", to: "/financeiro/contas", icon: "bi-credit-card-2-front" },
            { label: "A Pagar", to: "/financeiro/a-pagar", icon: "bi-arrow-up-right-circle" },
            {
              id: "contas-a-receber",
              label: "Contas a Receber",
              name: "contas-a-receber",
              to: CONTAS_RECEBER_ROUTES.contasReceber,
              path: CONTAS_RECEBER_ROUTES.contasReceber,
              icon: "bi-arrow-down-left-circle",
            },
            {
              id: "notificacoes-cobranca",
              label: "Notificações de Cobrança",
              name: "notificacoes-cobranca",
              to: NOTIFICACOES_COBRANCA_ROUTES.notificacoesCobranca,
              path: NOTIFICACOES_COBRANCA_ROUTES.notificacoesCobranca,
              icon: "bi-bell",
            },
            {
              id: "plano-contas-centros-custo",
              label: "Plano de Contas / Centros de Custo",
              name: "plano-contas-centros-custo",
              to: PLANO_CONTAS_CENTROS_CUSTO_ROUTES.cadastro,
              path: PLANO_CONTAS_CENTROS_CUSTO_ROUTES.cadastro,
              icon: "bi-journal-bookmark",
            },
          ],
        },
        {
          id: "relatorios-financeiros",
          title: "Relatórios Financeiros",
          icon: "bi-clipboard-data",
          routines: [
            {
              id: "relatorio-contas-a-receber",
              label: "Relatório Contas a Receber",
              name: "relatorio-contas-a-receber",
              to: RELATORIOS_CONTAS_RECEBER_ROUTES.contasReceber,
              path: RELATORIOS_CONTAS_RECEBER_ROUTES.contasReceber,
              icon: "bi-graph-up-arrow",
            },
          ],
        },
      ],
    },
    {
      id: "comercial",
      label: "Comercial",
      icon: "bi-bag-check",
      type: "dropdown",
      menus: [
        {
          id: "operacao-comercial",
          title: "Operação Comercial",
          icon: "bi-receipt",
          routines: [
            { label: "Vendas / Orçamento", to: "/comercial/vendas-orcamento", icon: "bi-file-earmark-text" },
            {
              id: "emitir-notas",
              label: "Emitir Notas",
              name: "emitir-notas",
              to: EMISSOR_NFE_ROUTES.emissorNfe,
              icon: "bi-receipt-cutoff",
            },
            { label: "PDV", to: "/comercial/pdv", icon: "bi-pc-display" },
            { label: "Entradas de Notas", to: "/comercial/entradas-notas", icon: "bi-box-arrow-in-down" },
            {
              id: "saidas-notas",
              label: "Saídas de Notas",
              name: "saidas-notas",
              to: SAIDAS_NOTAS_ROUTES.saidasNotas,
              path: SAIDAS_NOTAS_ROUTES.saidasNotas,
              icon: "bi-box-arrow-up",
            },
            {
              id: "crm-dashboard",
              label: "CRM & Mapa de Calor",
              name: "crm-dashboard",
              to: CRM_ROUTES.dashboard,
              path: CRM_ROUTES.dashboard,
              icon: "bi-graph-up-arrow",
            },
          ],
        },
      ],
    },
    {
      id: "robos-notificacoes",
      label: "Robôs",
      icon: "bi-robot",
      type: "dropdown",
      menus: [
        {
          id: "automacao-notificacoes",
          title: "Notificações Agendadas",
          icon: "bi-bell-fill",
          routines: [
            {
              id: "notificacoes-robo",
              label: "Robôs de Notificações",
              name: "notificacoes-robo",
              to: NOTIFICACOES_ROBO_ROUTES.notificacoesRobo,
              path: NOTIFICACOES_ROBO_ROUTES.notificacoesRobo,
              icon: "bi-robot",
            },
          ],
        },
        {
          id: "base-conhecimento-rag",
          title: "Base de Conhecimento (RAG)",
          icon: "bi-cpu-fill",
          routines: [
            {
              id: "rag-documentos",
              label: "Base PDF (RAG)",
              name: "rag-documentos",
              to: RAG_DOCUMENTOS_ROUTES.ragDocumentos,
              path: RAG_DOCUMENTOS_ROUTES.ragDocumentos,
              icon: "bi-file-earmark-pdf",
              requiresGestor: true,
            },
          ],
        },
      ],
    },
    {
      id: "relatorios",
      label: "Relatórios",
      icon: "bi-bar-chart-line",
      type: "dropdown",
      menus: [
        {
          id: "indicadores-extratos",
          title: "Indicadores e Extratos",
          icon: "bi-graph-up",
          routines: [
            {
              id: "relatorio-contas-a-receber-geral",
              label: "Relatório Contas a Receber",
              name: "relatorio-contas-a-receber",
              to: RELATORIOS_CONTAS_RECEBER_ROUTES.contasReceber,
              path: RELATORIOS_CONTAS_RECEBER_ROUTES.contasReceber,
              icon: "bi-graph-up-arrow",
            },
            { label: "Comissões", to: "/relatorios/comissoes", icon: "bi-percent" },
            { label: "Vendas", to: "/relatorios/vendas", icon: "bi-currency-dollar" },
          ],
        },
      ],
    },
    {
      id: "ajuda",
      label: "Ajuda",
      icon: "bi-question-circle",
      type: "link",
      to: "/ajuda",
    },
    {
      id: "sair",
      label: "Sair",
      icon: "bi-box-arrow-right",
      type: "logout",
    },
  ],
};