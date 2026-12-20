import { ref, computed, unref } from "vue";
import { ragDocumentosService } from "../service/ragDocumentosService.js";

const MAX_MB = 15;

const CHAVES_USUARIO_RAG = [
  "erp_user",
  "usuario",
  "user",
  "agente_ia_user",
  "erp_ia_user",
  "erp_login_result",
  "sessao_erp",
];

const PERFIS_GESTOR = new Set([
  "gestor",
  "admin",
  "administrador",
  "diretoria",
  "financeiro_gestor",
]);

function lerPerfilUsuario() {
  if (typeof window === "undefined") return "";

  for (const chave of CHAVES_USUARIO_RAG) {
    const raw =
      window.localStorage?.getItem(chave) ||
      window.sessionStorage?.getItem(chave);
    if (!raw) continue;

    try {
      const parsed = JSON.parse(raw);
      const u = parsed?.user || parsed?.usuario || parsed;
      const candidatos = [
        u?.perfil,
        u?.role,
        u?.cargo,
        u?.nivel,
        u?.departamento?.perfil,
        u?.departamento?.nome,
      ]
        .map((v) => String(v || "").trim().toLowerCase())
        .filter(Boolean);

      const encontrado = candidatos.find((c) => PERFIS_GESTOR.has(c));
      if (encontrado) return encontrado;
    } catch {
      // ignora JSON inválido
    }
  }

  return "";
}

export function useRagDocumentos(tenantId = "1") {
  const documentos = ref([]);
  const carregando = ref(false);
  const enviando = ref(false);
  const progresso = ref(0);
  const erro = ref("");
  const aviso = ref("");

  const obterTenantId = () => String(unref(tenantId) || "1").trim() || "1";

  const podeGerir = computed(() => {
    if (import.meta.env.VITE_RAG_ALLOW_DEV === "true") return true;
    return PERFIS_GESTOR.has(lerPerfilUsuario());
  });

  async function carregar() {
    carregando.value = true;
    erro.value = "";
    try {
      documentos.value = await ragDocumentosService.listar(obterTenantId());
    } catch (e) {
      erro.value = e?.message || "Erro ao listar documentos.";
    } finally {
      carregando.value = false;
    }
  }

  async function enviarPdf({ file, titulo, assunto }) {
    erro.value = "";
    aviso.value = "";
    if (!podeGerir.value) {
      erro.value = "Seu perfil não tem permissão para enviar PDFs.";
      return;
    }
    if (!file) {
      erro.value = "Selecione um arquivo PDF.";
      return;
    }
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      erro.value = "Apenas arquivos .pdf são permitidos.";
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      erro.value = `O arquivo excede o limite de ${MAX_MB} MB.`;
      return;
    }

    enviando.value = true;
    progresso.value = 0;
    try {
      await ragDocumentosService.uploadComProgresso({
        file,
        titulo,
        assunto,
        tenantId: obterTenantId(),
        onProgresso: (p) => {
          progresso.value = p;
        },
      });
      aviso.value = "PDF enviado e indexado com sucesso.";
      await carregar();
    } catch (e) {
      erro.value = e?.message || "Falha no upload do PDF.";
    } finally {
      enviando.value = false;
    }
  }

  async function alternarAtivo(doc) {
    if (!podeGerir.value) return;
    erro.value = "";
    try {
      await ragDocumentosService.patch(
        doc.id,
        { ativo: !doc.ativo },
        obterTenantId()
      );
      await carregar();
    } catch (e) {
      erro.value = e?.message || "Erro ao alterar status.";
    }
  }

  async function excluir(id) {
    if (!podeGerir.value) return;
    erro.value = "";
    try {
      await ragDocumentosService.excluir(id, obterTenantId());
      aviso.value = "Documento removido e cache invalidado.";
      await carregar();
    } catch (e) {
      erro.value = e?.message || "Erro ao excluir documento.";
    }
  }

  return {
    documentos,
    carregando,
    enviando,
    progresso,
    erro,
    aviso,
    podeGerir,
    carregar,
    enviarPdf,
    alternarAtivo,
    excluir,
  };
}