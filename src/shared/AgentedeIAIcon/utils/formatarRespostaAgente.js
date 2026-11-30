export function formatarSegmentosNegrito(texto = "") {
  const str = String(texto ?? "");
  const partes = str.split(/(\*\*[^*\n]+\*\*)/g);
  return partes
    .filter((p) => p.length > 0)
    .map((p) => {
      if (p.startsWith("**") && p.endsWith("**") && p.length > 4) {
        return { negrito: true, texto: p.slice(2, -2) };
      }
      return { negrito: false, texto: p };
    });
}

export function parsearRespostaAgente(textoBruto = "") {
  const texto = String(textoBruto || "").trim();
  if (!texto) {
    return [{ tipo: "texto", conteudo: "" }];
  }

  const linhas = texto.split(/\r?\n/);
  const blocos = [];
  let bufferTexto = [];
  let i = 0;

  const flushTexto = () => {
    const joined = bufferTexto.join("\n").trim();
    if (joined) {
      blocos.push({ tipo: "texto", conteudo: joined });
    }
    bufferTexto = [];
  };

  const ehLinhaTabela = (linha = "") => {
    const s = linha.trim();
    return s.startsWith("|") && s.endsWith("|") && s.split("|").length >= 3;
  };

  const ehSeparadorTabela = (linha = "") => {
    const s = linha.trim();
    if (!ehLinhaTabela(s)) return false;
    const celulas = s
      .slice(1, -1)
      .split("|")
      .map((c) => c.trim());
    return celulas.length > 0 && celulas.every((c) => /^:?-{2,}:?$/.test(c));
  };

  const parseLinhaTabela = (linha = "") =>
    linha
      .trim()
      .slice(1, -1)
      .split("|")
      .map((c) => c.trim());

  const ehItemLista = (linha = "") => /^\s*[-*]\s+/.test(linha);

  while (i < linhas.length) {
    if (
      ehLinhaTabela(linhas[i]) &&
      i + 1 < linhas.length &&
      ehSeparadorTabela(linhas[i + 1])
    ) {
      flushTexto();

      const cabecalhos = parseLinhaTabela(linhas[i]);
      i += 2;

      const linhasDados = [];
      while (i < linhas.length && ehLinhaTabela(linhas[i])) {
        if (!ehSeparadorTabela(linhas[i])) {
          const celulas = parseLinhaTabela(linhas[i]);
          while (celulas.length < cabecalhos.length) celulas.push("");
          linhasDados.push(celulas.slice(0, cabecalhos.length));
        }
        i += 1;
      }

      blocos.push({
        tipo: "tabela",
        cabecalhos,
        linhas: linhasDados,
      });
    } else if (ehItemLista(linhas[i])) {
      flushTexto();

      const itens = [];
      while (i < linhas.length && ehItemLista(linhas[i])) {
        itens.push(linhas[i].replace(/^\s*[-*]\s+/, "").trim());
        i += 1;
      }

      blocos.push({
        tipo: "lista",
        itens,
      });
    } else {
      bufferTexto.push(linhas[i]);
      i += 1;
    }
  }

  flushTexto();
  return blocos.length ? blocos : [{ tipo: "texto", conteudo: texto }];
}

export function respostaTemTabela(textoBruto = "") {
  return parsearRespostaAgente(textoBruto).some((bloco) => bloco.tipo === "tabela");
}