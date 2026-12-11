import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import {
  NOTIFICACOES_COBRANCA_ROUTES,
  notificacoesCobrancaService,
} from "../services/notificacoesCobrancaService.js";

export function useNotificacoesCobranca() {
  const router = useRouter();

  const registros = ref([]);
  const clientes = ref([]);
  const templates = ref([]);
  const historicoEnvios = ref([]);
  const buscaCliente = ref("");
  const filtroLista = ref("");

  const carregando = ref(false);
  const salvando = ref(false);
  const enviandoEmail = ref(false);
  const enviandoWhatsapp = ref(false);
  const disparandoAutomatico = ref(false);
  const erro = ref("");
  const sucesso = ref("");

  const form = ref({
    cliente_id: "",
    template_id: "",
    email_notificacao: "",
    whatsapp_numero: "",
    enviar_whatsapp: true,
    enviar_email: true,
    dias_antecedencia: 3,
    assunto_email: "Aviso de Cobrança - {documento}",
    mensagem_cobranca:
      "Olá {cliente_nome}, seu boleto/título {documento} vence no dia {vencimento} no valor de {valor}.",
  });

  const clientesFiltrados = computed(() => {
    const termo = String(buscaCliente.value || "").trim().toLowerCase();
    if (!termo) return clientes.value;
    return clientes.value.filter((c) =>
      [c.id, c.nome_completo, c.cpf_cnpj, c.telefone, c.email]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(termo)
    );
  });

  const registrosFiltrados = computed(() => {
    const termo = String(filtroLista.value || "").trim().toLowerCase();
    if (!termo) return registros.value;
    return registros.value.filter((r) =>
      [
        r.cliente_nome,
        r.whatsapp_numero,
        r.email_notificacao,
        r.mensagem_cobranca,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(termo)
    );
  });

  function aoSelecionarCliente() {
    const selecionado = clientes.value.find(
      (c) => String(c.id) === String(form.value.cliente_id)
    );
    if (!selecionado) return;

    form.value.whatsapp_numero = selecionado.telefone || "";
    form.value.email_notificacao = selecionado.email || "";
  }

  function aplicarTemplate() {
    const tpl = templates.value.find(
      (t) => String(t.id) === String(form.value.template_id)
    );
    if (!tpl) return;

    form.value.mensagem_cobranca = tpl.mensagem || "";
    if (tpl.assunto_email) {
      form.value.assunto_email = tpl.assunto_email;
    }
    if (tpl.canal === "WHATSAPP") {
      form.value.enviar_whatsapp = true;
      form.value.enviar_email = false;
    } else if (tpl.canal === "EMAIL") {
      form.value.enviar_whatsapp = false;
      form.value.enviar_email = true;
    } else {
      form.value.enviar_whatsapp = true;
      form.value.enviar_email = true;
    }
  }

  function editarRegistro(item) {
    form.value = {
      cliente_id: item.cliente_id,
      template_id: item.template_id || "",
      email_notificacao: item.email_notificacao || "",
      whatsapp_numero: item.whatsapp_numero || "",
      enviar_whatsapp: Boolean(item.enviar_whatsapp),
      enviar_email: Boolean(item.enviar_email),
      dias_antecedencia: item.dias_antecedencia ?? 3,
      assunto_email: item.assunto_email || "Aviso de Cobrança - {documento}",
      mensagem_cobranca: item.mensagem_cobranca || "",
    };
  }

  function limparFormulario() {
    form.value = {
      cliente_id: "",
      template_id: "",
      email_notificacao: "",
      whatsapp_numero: "",
      enviar_whatsapp: true,
      enviar_email: true,
      dias_antecedencia: 3,
      assunto_email: "Aviso de Cobrança - {documento}",
      mensagem_cobranca:
        "Olá {cliente_nome}, seu boleto/título {documento} vence no dia {vencimento} no valor de {valor}.",
    };
  }

  function voltarHome() {
    return router.push(NOTIFICACOES_COBRANCA_ROUTES.home);
  }

  async function carregarDados() {
    carregando.value = true;
    erro.value = "";
    try {
      const [listaConfig, listaClientes, listaTemplates, listaEnvios] =
        await Promise.all([
          notificacoesCobrancaService.listar(),
          notificacoesCobrancaService.buscarClientes(),
          notificacoesCobrancaService.listarTemplates(),
          notificacoesCobrancaService.listarEnvios
            ? notificacoesCobrancaService.listarEnvios()
            : Promise.resolve([]),
        ]);
      registros.value = Array.isArray(listaConfig) ? listaConfig : [];
      clientes.value = Array.isArray(listaClientes) ? listaClientes : [];
      templates.value = Array.isArray(listaTemplates) ? listaTemplates : [];
      historicoEnvios.value = Array.isArray(listaEnvios) ? listaEnvios : [];
    } catch (err) {
      erro.value =
        err?.message || "Erro ao carregar dados de notificações de cobrança.";
    } finally {
      carregando.value = false;
    }
  }

  async function salvarNotificacao() {
    erro.value = "";
    sucesso.value = "";
    salvando.value = true;
    try {
      await notificacoesCobrancaService.salvar({
        ...form.value,
        cliente_id: Number(form.value.cliente_id),
        template_id: form.value.template_id ? Number(form.value.template_id) : null,
      });
      sucesso.value = "Notificação de cobrança salva com sucesso.";
      await carregarDados();
      limparFormulario();
    } catch (err) {
      erro.value =
        err?.message || "Erro ao salvar notificação de cobrança.";
    } finally {
      salvando.value = false;
    }
  }

  async function enviarEmail(item = null) {
    erro.value = "";
    sucesso.value = "";

    const clienteId = item?.cliente_id ?? form.value.cliente_id;
    if (!clienteId) {
      erro.value = "Selecione um cliente antes de enviar o e-mail de cobrança.";
      return;
    }

    const emailDestino = item?.email_notificacao ?? form.value.email_notificacao;
    if (!String(emailDestino || "").trim()) {
      erro.value = "Informe um e-mail de cobrança válido antes de enviar.";
      return;
    }

    enviandoEmail.value = true;
    try {
      const payload = {
        cliente_id: Number(clienteId),
        enviar_email: true,
        enviar_whatsapp: false,
        email_notificacao: String(emailDestino).trim(),
        assunto_email:
          item?.assunto_email ??
          form.value.assunto_email ??
          "Aviso de Cobrança - {documento}",
        mensagem_cobranca:
          item?.mensagem_cobranca ?? form.value.mensagem_cobranca,
      };

      const envios = notificacoesCobrancaService.enviarEmailCobranca
        ? await notificacoesCobrancaService.enviarEmailCobranca(payload)
        : await notificacoesCobrancaService.enviarTeste(payload);

      const primeiro = Array.isArray(envios) ? envios[0] : envios;
      if (primeiro?.status_envio === "ERRO") {
        erro.value =
          primeiro?.erro_detalhe || "Falha ao enviar e-mail de cobrança.";
      } else {
        const statusLabel = primeiro?.status_envio || "ENVIADO";
        sucesso.value = `E-mail de cobrança enviado para ${emailDestino} (${statusLabel}).`;
      }
      await carregarDados();
    } catch (err) {
      erro.value = err?.message || "Erro ao enviar e-mail de cobrança.";
    } finally {
      enviandoEmail.value = false;
    }
  }

  async function enviarWhatsapp(item = null) {
    erro.value = "";
    sucesso.value = "";

    const clienteId = item?.cliente_id ?? form.value.cliente_id;
    if (!clienteId) {
      erro.value =
        "Selecione um cliente antes de enviar o WhatsApp de cobrança.";
      return;
    }

    const whatsappDestino = item?.whatsapp_numero ?? form.value.whatsapp_numero;
    if (!String(whatsappDestino || "").trim()) {
      erro.value = "Informe um número de WhatsApp válido antes de enviar.";
      return;
    }

    enviandoWhatsapp.value = true;
    try {
      const payload = {
        cliente_id: Number(clienteId),
        enviar_whatsapp: true,
        enviar_email: false,
        whatsapp_numero: String(whatsappDestino).trim(),
        mensagem_cobranca:
          item?.mensagem_cobranca ?? form.value.mensagem_cobranca,
      };

      const envios = notificacoesCobrancaService.enviarWhatsappCobranca
        ? await notificacoesCobrancaService.enviarWhatsappCobranca(payload)
        : await notificacoesCobrancaService.enviarTeste(payload);

      const primeiro = Array.isArray(envios) ? envios[0] : envios;
      if (primeiro?.status_envio === "ERRO") {
        erro.value =
          primeiro?.erro_detalhe || "Falha ao enviar WhatsApp de cobrança.";
      } else {
        const statusLabel = primeiro?.status_envio || "ENVIADO";
        sucesso.value = `WhatsApp de cobrança enviado para ${whatsappDestino} (${statusLabel}).`;
      }
      await carregarDados();
    } catch (err) {
      erro.value = err?.message || "Erro ao enviar WhatsApp de cobrança.";
    } finally {
      enviandoWhatsapp.value = false;
    }
  }

  async function dispararAutomatico() {
    erro.value = "";
    sucesso.value = "";
    disparandoAutomatico.value = true;
    try {
      const res = await notificacoesCobrancaService.dispararAutomatico();
      sucesso.value = `Disparo automático concluído: ${res?.total_envios ?? 0} notificação(ões) processada(s).`;
      await carregarDados();
    } catch (err) {
      erro.value = err?.message || "Erro ao executar disparo automático.";
    } finally {
      disparandoAutomatico.value = false;
    }
  }

  async function removerNotificacao(id) {
    if (!id) return;
    erro.value = "";
    sucesso.value = "";
    try {
      await notificacoesCobrancaService.excluir(id);
      sucesso.value = "Cadastro removido com sucesso.";
      await carregarDados();
    } catch (err) {
      erro.value = err?.message || "Erro ao remover cadastro.";
    }
  }

  return {
    registros,
    registrosFiltrados,
    clientes,
    clientesFiltrados,
    templates,
    historicoEnvios,
    buscaCliente,
    filtroLista,
    form,
    carregando,
    salvando,
    enviandoEmail,
    enviandoWhatsapp,
    disparandoAutomatico,
    erro,
    sucesso,
    aoSelecionarCliente,
    aplicarTemplate,
    editarRegistro,
    limparFormulario,
    voltarHome,
    carregarDados,
    salvarNotificacao,
    enviarEmail,
    enviarWhatsapp,
    dispararAutomatico,
    removerNotificacao,
  };
}