import { ref } from "vue";
import { useRouter } from "vue-router";
import { notificacoesRoboFrontService } from "../services/notificacoesRoboService.js";

function parsearEmails(texto) {
  return String(texto || "")
    .split(/[,;\n]+/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
}

export function useNotificacoesRobo() {
  const router = useRouter();
  const agendamentos = ref([]);
  const logs = ref([]);
  const carregando = ref(false);
  const salvando = ref(false);
  const erro = ref("");
  const aviso = ref("");

  const form = ref({
    nome: "",
    tipo_evento: "vendas",
    departamento_gestor: "Gestoria",
    frequencia: "diario",
    horario_execucao: "08:00",
    data_inicio: "",
    data_fim: "",
    janela_horas: 24,
    dias_semana: [1, 2, 3, 4, 5],
    canais: ["sistema"],
    emails_texto: "",
    ativo: true,
  });

  function voltarHome() {
    router.push("/");
  }

  async function carregarTudo() {
    carregando.value = true;
    erro.value = "";
    try {
      const [ag, lg] = await Promise.all([
        notificacoesRoboFrontService.listarAgendamentos(),
        notificacoesRoboFrontService.listarLogs(40),
      ]);
      agendamentos.value = ag;
      logs.value = lg;
    } catch (e) {
      erro.value = e?.message || "Erro ao carregar notificações.";
    } finally {
      carregando.value = false;
    }
  }

  async function salvarAgendamento() {
    salvando.value = true;
    erro.value = "";
    aviso.value = "";
    try {
      const emails = parsearEmails(form.value.emails_texto);
      const canaisBase = Array.isArray(form.value.canais) && form.value.canais.length
        ? [...form.value.canais]
        : ["sistema"];

      if (emails.length && !canaisBase.includes("email")) {
        canaisBase.push("email");
      }

      const payload = {
        ...form.value,
        data_inicio: form.value.data_inicio || null,
        data_fim: form.value.data_fim || null,
        canais: canaisBase,
        destinatarios: emails.map((email) => ({ email })),
      };
      delete payload.emails_texto;

      await notificacoesRoboFrontService.criarAgendamento(payload);
      aviso.value = emails.length
        ? `Agendamento salvo com envio por e-mail para ${emails.length} destinatário(s).`
        : "Agendamento do robô salvo com sucesso.";
      form.value.nome = "";
      await carregarTudo();
    } catch (e) {
      erro.value = e?.message || "Erro ao salvar agendamento.";
    } finally {
      salvando.value = false;
    }
  }

  async function alternarAtivo(ag) {
    erro.value = "";
    try {
      await notificacoesRoboFrontService.atualizarAgendamento(ag.id, { ativo: !ag.ativo });
      await carregarTudo();
    } catch (e) {
      erro.value = e?.message || "Erro ao atualizar status do agendamento.";
    }
  }

  async function executarAgora(id) {
    erro.value = "";
    aviso.value = "";
    try {
      const res = await notificacoesRoboFrontService.executarAgora(id);
      if (res?.log?.status === "erro") {
        erro.value = res.log.erro_detalhe || "Falha ao enviar notificação por e-mail.";
      } else {
        aviso.value = "Robô executado e registro enviado ao log.";
      }
      await carregarTudo();
    } catch (e) {
      erro.value = e?.message || "Erro ao executar agendamento.";
    }
  }

  async function excluirAgendamento(id) {
    erro.value = "";
    try {
      await notificacoesRoboFrontService.excluirAgendamento(id);
      await carregarTudo();
    } catch (e) {
      erro.value = e?.message || "Erro ao excluir agendamento.";
    }
  }

  async function marcarLido(id) {
    erro.value = "";
    try {
      await notificacoesRoboFrontService.marcarLido(id);
      await carregarTudo();
    } catch (e) {
      erro.value = e?.message || "Erro ao marcar notificação como lida.";
    }
  }

  return {
    agendamentos,
    logs,
    form,
    carregando,
    salvando,
    erro,
    aviso,
    voltarHome,
    carregarTudo,
    salvarAgendamento,
    alternarAtivo,
    executarAgora,
    excluirAgendamento,
    marcarLido,
  };
}