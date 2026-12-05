import { readFileSync } from "node:fs";

// Retrato do 9102 gravado pelo vigia da VPS a cada 2 minutos (/root/.vigia9102/status.json, montado só leitura).
const STATUS = process.env.LOJA_STATUS_JSON ?? "/loja/status.json";
const RESUMO = process.env.LOJA_RESUMO_TXT ?? "/batedor/resumo_mensal.txt";

type Esperando = { fone: string; nome: string; minutos: number; texto: string };
type Status = {
  atualizado: string;
  whatsapp_9102: string;
  chroma: string;
  salles: string;
  roteador: string;
  evolution: string;
  ultima_mensagem_recebida: string;
  esperando: Esperando[];
  hoje: {
    clientes_chroma: number;
    respostas_chroma: number;
    clientes_salles: number;
    respostas_salles: number;
    passagens_para_salles: number;
  };
};

function lerStatus(): Status | null {
  try {
    return JSON.parse(readFileSync(STATUS, "utf8")) as Status;
  } catch {
    return null;
  }
}

const ok = (s: string) => (s === "healthy" || s === "running" || s === "funcionando" ? "✅" : "⚠️");

function horaBrasilia(iso: string): string {
  if (!iso) return "sem registro";
  const d = new Date(iso);
  return isNaN(d.getTime())
    ? iso
    : d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

export function textoStatus(): string {
  const s = lerStatus();
  if (!s) return "Não consegui ler o retrato do 9102 (o vigia da VPS não gravou ainda).";
  const linhas = [
    `📱 WhatsApp 9102: ${ok(s.whatsapp_9102)} ${s.whatsapp_9102}`,
    `🤖 Chroma: ${ok(s.chroma)} ${s.chroma} | Salles: ${ok(s.salles)} ${s.salles}`,
    `🔀 Roteador: ${ok(s.roteador)} ${s.roteador} | Evolution: ${ok(s.evolution)} ${s.evolution}`,
    `📨 Última mensagem recebida no 9102: ${horaBrasilia(s.ultima_mensagem_recebida)}`,
    s.esperando.length
      ? `⏳ ${s.esperando.length} cliente(s) esperando resposta — use /esperando`
      : "⏳ Nenhum cliente esperando resposta",
    `(atualizado ${s.atualizado})`,
  ];
  return linhas.join("\n");
}

export function textoEsperando(): string {
  const s = lerStatus();
  if (!s) return "Não consegui ler o retrato do 9102.";
  if (!s.esperando.length) return `Nenhum cliente esperando resposta agora. (atualizado ${s.atualizado})`;
  return (
    s.esperando
      .map((e) => `⏳ ${e.nome || "sem nome"} — há ${e.minutos} min — "${e.texto}"\nwa.me/${e.fone}`)
      .join("\n\n") + `\n\n(atualizado ${s.atualizado})`
  );
}

export function textoHoje(): string {
  const s = lerStatus();
  if (!s) return "Não consegui ler o retrato do 9102.";
  const h = s.hoje;
  return [
    "📊 Hoje no 9102:",
    `• Chroma: ${h.clientes_chroma} cliente(s), ${h.respostas_chroma} mensagens enviadas`,
    `• Salles: ${h.clientes_salles} cliente(s), ${h.respostas_salles} mensagens enviadas`,
    `• Passagens da Chroma para o Salles: ${h.passagens_para_salles}`,
    `(atualizado ${s.atualizado})`,
  ].join("\n");
}

export function textoBatedor(): string {
  try {
    return readFileSync(RESUMO, "utf8");
  } catch {
    return "O resumo do Batedor ainda não foi gerado.";
  }
}

// Pergunta em texto livre ("como está o 9102?") -> resposta certa
export function responderTexto(texto: string): string | null {
  const t = texto.toLowerCase();
  if (/esperand|sem resposta|aguardand/.test(t)) return textoEsperando();
  if (/hoje|movimento|quantos|quantas/.test(t)) return textoHoje();
  if (/batedor|concorr|radar|rota|lead/.test(t)) return textoBatedor();
  if (/9102|status|como est|loja|chroma|salles|whats|caiu|funcionando/.test(t)) return textoStatus();
  return null;
}
