<script setup>
import { onMounted } from "vue";
import { useNotificacoesCobranca } from "../composables/useNotificacoesCobranca.js";

const {
  registrosFiltrados,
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
} = useNotificacoesCobranca();

function formatarDataHora(valor) {
  if (!valor) return "-";
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return String(valor);
  return d.toLocaleString("pt-BR");
}

function badgeStatusEnvio(status) {
  const st = String(status || "").toUpperCase();
  if (st === "ENVIADO") return "bg-success-subtle text-success";
  if (st === "SIMULADO") return "bg-warning-subtle text-warning-emphasis";
  if (st === "ERRO") return "bg-danger-subtle text-danger";
  return "bg-secondary-subtle text-secondary";
}

onMounted(() => {
  carregarDados();
});
</script>

<template>
  <section class="container-fluid py-3 py-md-4">
    <!-- Cabeçalho com botão Voltar ao Home e Disparo Automático -->
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h4 class="mb-1 fw-bold text-dark">
          <i class="bi bi-bell-fill me-2 text-primary"></i>
          Notificações de Cobrança (WhatsApp e E-mail)
        </h4>
        <p class="text-muted small mb-0">
          Cadastre e-mail, WhatsApp e mensagens de cobrança por cliente, puxando o telefone já cadastrado.
        </p>
      </div>

      <div class="d-flex flex-wrap gap-2">
        <button
          type="button"
          class="btn btn-outline-secondary btn-sm"
          @click="voltarHome"
        >
          <i class="bi bi-house-door me-1"></i>
          Voltar ao Home
        </button>

        <button
          type="button"
          class="btn btn-outline-dark btn-sm"
          :disabled="disparandoAutomatico || carregando"
          @click="dispararAutomatico"
        >
          <i class="bi bi-robot me-1"></i>
          {{ disparandoAutomatico ? "Disparando..." : "Disparar Automático" }}
        </button>

        <button
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="carregando"
          @click="carregarDados"
        >
          <i class="bi bi-arrow-clockwise me-1"></i>
          {{ carregando ? "Atualizando..." : "Atualizar" }}
        </button>
      </div>
    </div>

    <div v-if="erro" class="alert alert-danger" role="alert">
      <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ erro }}
    </div>

    <div v-if="sucesso" class="alert alert-success" role="alert">
      <i class="bi bi-check-circle-fill me-2"></i>{{ sucesso }}
    </div>

    <!-- Formulário de Cadastro -->
    <form class="card border-0 shadow-sm mb-4" @submit.prevent="salvarNotificacao">
      <div class="card-header bg-white fw-semibold">
        <i class="bi bi-person-lines-fill me-2 text-primary"></i>
        Cadastro de Notificação por Cliente
      </div>

      <div class="card-body">
        <div class="row g-3">
          <!-- Buscar Cliente + Selecionar Cliente com telefone cadastrado -->
          <div class="col-12 col-md-6">
            <label class="form-label small fw-semibold">
              <i class="bi bi-search me-1"></i>Buscar Cliente (Nome, CPF/CNPJ ou Telefone)
            </label>
            <input
              v-model="buscaCliente"
              type="text"
              class="form-control form-control-sm"
              placeholder="Digite para filtrar a lista de clientes..."
            />
          </div>

          <div class="col-12 col-md-6">
            <label class="form-label small fw-semibold">
              <i class="bi bi-person-check me-1"></i>Cliente e Telefone Cadastrado*
            </label>
            <select
              v-model="form.cliente_id"
              class="form-select form-select-sm"
              required
              @change="aoSelecionarCliente"
            >
              <option value="">Selecione um cliente...</option>
              <option
                v-for="cli in clientesFiltrados"
                :key="cli.id"
                :value="cli.id"
              >
                {{ cli.nome_completo }} — Tel: {{ cli.telefone || "Sem telefone" }}
              </option>
            </select>
          </div>

          <!-- WhatsApp e E-mail -->
          <div class="col-12 col-md-4">
            <label class="form-label small fw-semibold">
              <i class="bi bi-whatsapp me-1 text-success"></i>WhatsApp para Cobrança
            </label>
            <input
              v-model="form.whatsapp_numero"
              type="text"
              class="form-control form-control-sm"
              placeholder="Ex.: 62999998888"
            />
          </div>

          <div class="col-12 col-md-4">
            <label class="form-label small fw-semibold">
              <i class="bi bi-envelope me-1 text-primary"></i>E-mail para Cobrança
            </label>
            <input
              v-model="form.email_notificacao"
              type="email"
              class="form-control form-control-sm"
              placeholder="cliente@email.com"
            />
          </div>

          <div class="col-12 col-md-4">
            <label class="form-label small fw-semibold">
              <i class="bi bi-chat-square-quote me-1"></i>Mensagem Padrão (Opcional)
            </label>
            <select
              v-model="form.template_id"
              class="form-select form-select-sm"
              @change="aplicarTemplate"
            >
              <option value="">Personalizada / Sem modelo</option>
              <option
                v-for="tpl in templates"
                :key="tpl.id"
                :value="tpl.id"
              >
                {{ tpl.titulo }}
              </option>
            </select>
          </div>

          <!-- Canais e antecedência -->
          <div class="col-12 col-md-4 d-flex align-items-center gap-3 pt-md-2">
            <div class="form-check">
              <input
                id="chkWhatsapp"
                v-model="form.enviar_whatsapp"
                class="form-check-input"
                type="checkbox"
              />
              <label class="form-check-label small" for="chkWhatsapp">
                Enviar WhatsApp
              </label>
            </div>
            <div class="form-check">
              <input
                id="chkEmail"
                v-model="form.enviar_email"
                class="form-check-input"
                type="checkbox"
              />
              <label class="form-check-label small" for="chkEmail">
                Enviar E-mail
              </label>
            </div>
          </div>

          <div class="col-12 col-md-4">
            <label class="form-label small fw-semibold">Antecedência (dias antes do vencimento)</label>
            <input
              v-model.number="form.dias_antecedencia"
              type="number"
              min="0"
              class="form-control form-control-sm"
            />
          </div>

          <div class="col-12 col-md-4">
            <label class="form-label small fw-semibold">Assunto do E-mail</label>
            <input
              v-model="form.assunto_email"
              type="text"
              class="form-control form-control-sm"
            />
          </div>

          <!-- Mensagem que será enviada -->
          <div class="col-12">
            <label class="form-label small fw-semibold">
              <i class="bi bi-chat-text me-1"></i>Mensagem de Cobrança enviada ao Cliente*
            </label>
            <textarea
              v-model="form.mensagem_cobranca"
              rows="3"
              class="form-control form-control-sm"
              required
              placeholder="Ex.: Cliente {cliente_nome}, seu boleto vence dia {vencimento}..."
            ></textarea>
            <div class="form-text small">
              Variáveis disponíveis: <code>{cliente_nome}</code>, <code>{documento}</code>, <code>{vencimento}</code>, <code>{valor}</code>.
            </div>
          </div>
        </div>
      </div>

      <div class="card-footer bg-white d-flex flex-wrap justify-content-end gap-2">
        <button
          type="button"
          class="btn btn-outline-secondary btn-sm"
          @click="limparFormulario"
        >
          <i class="bi bi-eraser me-1"></i>Limpar
        </button>

        <button
          type="button"
          class="btn btn-outline-success btn-sm"
          :disabled="enviandoWhatsapp || enviandoEmail || salvando"
          @click="enviarWhatsapp()"
        >
          <i class="bi bi-whatsapp me-1"></i>
          {{ enviandoWhatsapp ? "Enviando WhatsApp..." : "Enviar WhatsApp" }}
        </button>

        <button
          type="button"
          class="btn btn-outline-primary btn-sm"
          :disabled="enviandoEmail || enviandoWhatsapp || salvando"
          @click="enviarEmail()"
        >
          <i class="bi bi-send me-1"></i>
          {{ enviandoEmail ? "Enviando e-mail..." : "Enviar E-mail" }}
        </button>

        <button
          type="submit"
          class="btn btn-success btn-sm"
          :disabled="salvando || enviandoEmail || enviandoWhatsapp"
        >
          <i class="bi bi-check-lg me-1"></i>
          {{ salvando ? "Salvando..." : "Salvar Notificação" }}
        </button>
      </div>
    </form>

    <!-- Listagem Cadastrada -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
        <span class="fw-semibold">
          <i class="bi bi-list-ul me-2 text-primary"></i>
          Clientes com Notificação de Cobrança Configurada
        </span>
        <input
          v-model="filtroLista"
          type="text"
          class="form-control form-control-sm"
          style="max-width: 280px;"
          placeholder="Filtrar cadastrados..."
        />
      </div>

      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover table-sm align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Cliente</th>
                <th>WhatsApp</th>
                <th>E-mail</th>
                <th>Canais</th>
                <th>Mensagem</th>
                <th class="text-end">Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!registrosFiltrados.length">
                <td colspan="6" class="text-center py-4 text-muted small">
                  Nenhuma notificação de cobrança cadastrada ainda.
                </td>
              </tr>

              <tr v-for="item in registrosFiltrados" :key="item.id">
                <td class="small fw-semibold text-nowrap">{{ item.cliente_nome }}</td>
                <td class="small text-nowrap">{{ item.whatsapp_numero || "-" }}</td>
                <td class="small text-nowrap">{{ item.email_notificacao || "-" }}</td>
                <td class="small text-nowrap">
                  <span v-if="item.enviar_whatsapp" class="badge bg-success-subtle text-success me-1">
                    WhatsApp
                  </span>
                  <span v-if="item.enviar_email" class="badge bg-primary-subtle text-primary">
                    E-mail
                  </span>
                </td>
                <td class="small text-truncate" style="max-width: 280px;" :title="item.mensagem_cobranca">
                  {{ item.mensagem_cobranca }}
                </td>
                <td class="text-end text-nowrap">
                  <button
                    type="button"
                    class="btn btn-outline-success btn-sm me-1"
                    title="Enviar WhatsApp de cobrança"
                    :disabled="enviandoWhatsapp || !item.whatsapp_numero"
                    @click="enviarWhatsapp(item)"
                  >
                    <i class="bi bi-whatsapp"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline-primary btn-sm me-1"
                    title="Enviar e-mail de cobrança"
                    :disabled="enviandoEmail || !item.email_notificacao"
                    @click="enviarEmail(item)"
                  >
                    <i class="bi bi-envelope-arrow-up"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline-secondary btn-sm me-1"
                    title="Editar cadastro"
                    @click="editarRegistro(item)"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline-danger btn-sm"
                    title="Remover cadastro"
                    @click="removerNotificacao(item.id)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Histórico de Envios -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white fw-semibold">
        <i class="bi bi-clock-history me-2 text-primary"></i>
        Histórico Recente de Envios
      </div>

      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover table-sm align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Data/Hora</th>
                <th>Cliente</th>
                <th>Canal</th>
                <th>Destino</th>
                <th>Status</th>
                <th>Mensagem</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!historicoEnvios.length">
                <td colspan="6" class="text-center py-4 text-muted small">
                  Nenhum envio registrado até o momento.
                </td>
              </tr>

              <tr v-for="env in historicoEnvios" :key="env.id">
                <td class="small text-nowrap">{{ formatarDataHora(env.enviado_em) }}</td>
                <td class="small fw-semibold text-nowrap">{{ env.cliente_nome }}</td>
                <td class="small text-nowrap">{{ env.canal }}</td>
                <td class="small text-nowrap">{{ env.destino }}</td>
                <td class="small text-nowrap">
                  <span class="badge rounded-pill" :class="badgeStatusEnvio(env.status_envio)">
                    {{ env.status_envio }}
                  </span>
                </td>
                <td
                  class="small text-truncate"
                  style="max-width: 280px;"
                  :title="env.erro_detalhe || env.mensagem_enviada"
                >
                  {{ env.erro_detalhe || env.mensagem_enviada }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>