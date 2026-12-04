import { ref } from "vue";
import { useRouter } from "vue-router";
import {
  PLANO_CONTAS_CENTROS_CUSTO_ROUTES,
  planoContasCentrosCustoService,
} from "../services/planoContasCentrosCustoService.js";

export function usePlanoContasCentrosCusto() {
  const router = useRouter();

  const planosContas = ref([]);
  const centrosCusto = ref([]);

  const formPlano = ref({
    conta_pai_id: "",
    codigo: "",
    nome: "",
    natureza: "RECEITA",
  });

  const formCentro = ref({
    codigo: "",
    nome: "",
  });

  const carregando = ref(false);
  const salvandoPlano = ref(false);
  const salvandoCentro = ref(false);
  const erro = ref("");
  const sucesso = ref("");

  function voltarHome() {
    return router.push(PLANO_CONTAS_CENTROS_CUSTO_ROUTES.home);
  }

  async function carregarDados() {
    carregando.value = true;
    erro.value = "";
    try {
      const dados = await planoContasCentrosCustoService.listarTudo();
      planosContas.value = dados.planosContas;
      centrosCusto.value = dados.centrosCusto;
    } catch (err) {
      erro.value =
        err?.message || "Erro ao carregar planos de contas e centros de custo.";
    } finally {
      carregando.value = false;
    }
  }

  async function salvarPlanoConta() {
    erro.value = "";
    sucesso.value = "";

    if (!formPlano.value.codigo.trim()) {
      erro.value = "Informe o código do plano de contas.";
      return;
    }
    if (!formPlano.value.nome.trim()) {
      erro.value = "Informe o nome do plano de contas.";
      return;
    }

    salvandoPlano.value = true;
    try {
      const criado = await planoContasCentrosCustoService.criarPlanoConta({
        conta_pai_id: formPlano.value.conta_pai_id || null,
        codigo: formPlano.value.codigo.trim(),
        nome: formPlano.value.nome.trim(),
        natureza: String(formPlano.value.natureza || "RECEITA").toUpperCase(),
      });

      planosContas.value = [...planosContas.value, criado];
      formPlano.value = {
        conta_pai_id: "",
        codigo: "",
        nome: "",
        natureza: formPlano.value.natureza || "RECEITA",
      };
      sucesso.value = `Plano de contas "${criado.codigo} - ${criado.nome}" cadastrado com sucesso.`;
    } catch (err) {
      erro.value = err?.message || "Erro ao salvar plano de contas.";
    } finally {
      salvandoPlano.value = false;
    }
  }

  async function salvarCentroCusto() {
    erro.value = "";
    sucesso.value = "";

    if (!formCentro.value.codigo.trim()) {
      erro.value = "Informe o código do centro de custo.";
      return;
    }
    if (!formCentro.value.nome.trim()) {
      erro.value = "Informe o nome do centro de custo.";
      return;
    }

    salvandoCentro.value = true;
    try {
      const criado = await planoContasCentrosCustoService.criarCentroCusto({
        codigo: formCentro.value.codigo.trim(),
        nome: formCentro.value.nome.trim(),
      });

      centrosCusto.value = [...centrosCusto.value, criado];
      formCentro.value = {
        codigo: "",
        nome: "",
      };
      sucesso.value = `Centro de custo "${criado.codigo} - ${criado.nome}" cadastrado com sucesso.`;
    } catch (err) {
      erro.value = err?.message || "Erro ao salvar centro de custo.";
    } finally {
      salvandoCentro.value = false;
    }
  }

  return {
    planosContas,
    centrosCusto,
    formPlano,
    formCentro,
    carregando,
    salvandoPlano,
    salvandoCentro,
    erro,
    sucesso,
    voltarHome,
    carregarDados,
    salvarPlanoConta,
    salvarCentroCusto,
  };
}