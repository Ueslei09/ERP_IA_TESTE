<script setup>
import { onMounted } from "vue";
import { useNotificacoesRobo } from "../composables/useNotificacoesRobo.js";

const {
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
} = useNotificacoesRobo();

function extrairEmails(ag) {
  if (!Array.isArray(ag?.destinatarios)) return [];
  return ag.destinatarios
    .map((d) => (typeof d === "string" ? d : d?.email))
    .map((e) => String(e || "").trim())
    .filter(Boolean);
}

function classeStatusLog(status) {
  if (status === "erro") return "text-bg-danger";
  if (status === "lido") return "text-bg-success";
  return "text-bg-primary";
}

onMounted(carregarTudo);
</script>

<template>
  <section class="container-fluid py-3">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <div>
        <h4 class="mb-0">
          <i class="bi bi-robot me-2 text-primary"></i>
          Robô de Notificações por Departamento
        </h4>
        <small class="text-muted">
          Programe data, horário e e-mails para avisar o departamento gestor sobre vendas, contas, clientes e produtos.
        </small>
      </div>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-outline-dark btn-sm" @click="voltarHome">
          <i class="bi bi-arrow-left me-1"></i>Voltar à Home
        </button>
        <button type="button" class="btn btn-outline-secondary btn-sm" @click="carregarTudo" :disabled="carregando">
          <i class="bi bi-arrow-clockwise me-1"></i>Atualizar
        </button>
      </div>
    </div>

    <div v-if="erro" class="alert alert-danger py-2">{{ erro }}</div>
    <div v-if="aviso" class="alert alert-success py-2">{{ aviso }}</div>

    <form class="card shadow-sm mb-4" @submit.prevent="salvarAgendamento">
      <div class="card-body row g-3">
        <div class="col-12 col-md-4">
          <label class="form-label">Nome da regra</label>
          <input
            v-model="form.nome"
            type="text"
            class="form-control"
            required
            placeholder="Ex: Resumo Vendas 18h"
          />
        </div>
        <div class="col-12 col-md-4">
          <label class="form-label">Tipo de notificação</label>
          <select v-model="form.tipo_evento" class="form-select">
            <option value="vendas">Vendas realizadas (cliente, data/hora, itens)</option>
            <option value="contas_pagar">Contas a pagar da empresa</option>
            <option value="contas_receber">Relatório de contas a receber</option>
            <option value="produtos_cadastrados">Produtos cadastrados</option>
            <option value="clientes_cadastrados">Clientes cadastrados</option>
            <option value="resumo_geral">Resumo geral do gestor</option>
          </select>
        </div>
        <div class="col-12 col-md-4">
          <label class="form-label">Departamento gestor</label>
          <input
            v-model="form.departamento_gestor"
            type="text"
            class="form-control"
            placeholder="Ex: Financeiro / Diretoria"
          />
        </div>

        <div class="col-6 col-md-2">
          <label class="form-label">Frequência</label>
          <select v-model="form.frequencia" class="form-select">
            <option value="unica">Data única</option>
            <option value="diario">Diário</option>
            <option value="semanal">Semanal (dias úteis)</option>
            <option value="mensal">Mensal (dia 1)</option>
          </select>
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label">Horário</label>
          <input v-model="form.horario_execucao" type="time" class="form-control" required />
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label">Data início</label>
          <input v-model="form.data_inicio" type="date" class="form-control" />
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label">Data fim</label>
          <input v-model="form.data_fim" type="date" class="form-control" />
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label">Janela (horas)</label>
          <input
            v-model.number="form.janela_horas"
            type="number"
            min="1"
            max="720"
            class="form-control"
          />
        </div>
        <div class="col-6 col-md-2 d-flex align-items-end">
          <div class="form-check mb-2">
            <input id="roboAtivo" v-model="form.ativo" type="checkbox" class="form-check-input" />
            <label for="roboAtivo" class="form-check-label">Ativo</label>
          </div>
        </div>

        <div class="col-12 col-md-9">
          <label class="form-label">E-mails dos destinatários</label>
          <input
            v-model="form.emails_texto"
            type="text"
            class="form-control"
            placeholder="gestor@empresa.com, diretoria@empresa.com"
          />
          <div class="form-text">
            Se informar ao menos um e-mail, o robô envia por sistema e por e-mail. Separe por vírgula ou ponto e vírgula.
          </div>
        </div>
        <div class="col-12 col-md-3 d-flex align-items-end">
          <button type="submit" class="btn btn-primary w-100" :disabled="salvando">
            <i class="bi bi-plus-circle me-1"></i>
            {{ salvando ? "Salvando..." : "Programar Robô" }}
          </button>
        </div>
      </div>
    </form>

    <div class="row g-3">
      <div class="col-12 col-lg-6">
        <div class="card shadow-sm h-100">
          <div class="card-header bg-white fw-semibold">
            <i class="bi bi-calendar-check me-1"></i>Agendamentos ({{ agendamentos.length }})
          </div>
          <div class="list-group list-group-flush">
            <div v-for="ag in agendamentos" :key="ag.id" class="list-group-item">
              <div class="d-flex flex-wrap justify-content-between align-items-start gap-2">
                <div class="min-w-0 flex-grow-1">
                  <div class="d-flex align-items-center gap-2 flex-wrap">
                    <span class="fw-semibold">{{ ag.nome }}</span>
                    <span class="badge" :class="ag.ativo ? 'text-bg-success' : 'text-bg-secondary'">
                      {{ ag.ativo ? "Ativo" : "Pausado" }}
                    </span>
                  </div>
                  <div class="small text-muted">
                    {{ ag.tipo_evento }} • Depto: {{ ag.departamento_gestor }} • {{ ag.frequencia }} às {{ ag.horario_execucao }}
                  </div>
                  <div v-if="extrairEmails(ag).length" class="small text-primary mt-1 text-break">
                    <i class="bi bi-envelope me-1"></i>{{ extrairEmails(ag).join(", ") }}
                  </div>
                </div>
                <div class="btn-group btn-group-sm">
                  <button
                    type="button"
                    class="btn btn-outline-primary"
                    title="Executar agora"
                    @click="executarAgora(ag.id)"
                  >
                    <i class="bi bi-play-fill"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline-warning"
                    title="Ativar/Pausar"
                    @click="alternarAtivo(ag)"
                  >
                    <i :class="ag.ativo ? 'bi bi-pause-fill' : 'bi bi-check-lg'"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline-danger"
                    title="Excluir"
                    @click="excluirAgendamento(ag.id)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            </div>
            <div v-if="!agendamentos.length" class="list-group-item text-muted small">
              Nenhum agendamento criado ainda.
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-lg-6">
        <div class="card shadow-sm h-100">
          <div class="card-header bg-white fw-semibold">
            <i class="bi bi-bell me-1"></i>Avisos disparados ({{ logs.length }})
          </div>
          <div class="list-group list-group-flush" style="max-height: 440px; overflow-y: auto;">
            <div v-for="lg in logs" :key="lg.id" class="list-group-item">
              <div class="d-flex justify-content-between align-items-start gap-2">
                <div class="min-w-0 flex-grow-1">
                  <div class="d-flex flex-wrap align-items-center gap-1">
                    <span class="badge text-bg-dark">{{ lg.departamento_gestor }}</span>
                    <span class="badge" :class="classeStatusLog(lg.status)">{{ lg.status }}</span>
                    <strong class="small">{{ lg.titulo }}</strong>
                  </div>
                  <pre class="mb-1 mt-1 small text-secondary text-break" style="white-space: pre-wrap;">{{ lg.mensagem }}</pre>
                  <div v-if="lg.erro_detalhe" class="small text-danger">
                    <i class="bi bi-exclamation-triangle me-1"></i>{{ lg.erro_detalhe }}
                  </div>
                </div>
                <button
                  v-if="lg.status !== 'lido'"
                  type="button"
                  class="btn btn-sm btn-outline-success"
                  title="Marcar como lido"
                  @click="marcarLido(lg.id)"
                >
                  <i class="bi bi-check2-all"></i>
                </button>
              </div>
            </div>
            <div v-if="!logs.length" class="list-group-item text-muted small">
              Nenhuma notificação disparada ainda.
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>