import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const dir = mkdtempSync(join(tmpdir(), "loja-"));
process.env.LOJA_STATUS_JSON = join(dir, "status.json");
writeFileSync(
  process.env.LOJA_STATUS_JSON,
  JSON.stringify({
    atualizado: "05/12 04:48",
    whatsapp_9102: "funcionando",
    chroma: "healthy",
    salles: "healthy",
    roteador: "healthy",
    evolution: "running",
    ultima_mensagem_recebida: "2026-12-05T07:40:01+00:00",
    esperando: [{ fone: "5511999990000", nome: "Cliente", minutos: 7, texto: "tem verniz?" }],
    hoje: { clientes_chroma: 2, respostas_chroma: 10, clientes_salles: 1, respostas_salles: 8, passagens_para_salles: 1 },
  })
);
const loja = await import("./loja.js");

describe("perguntas sobre a loja", () => {
  it("responde como está o 9102", () => {
    const r = loja.responderTexto("como está o 9102?")!;
    expect(r).toContain("WhatsApp 9102: ✅ funcionando");
    expect(r).toContain("1 cliente(s) esperando");
    expect(r).toMatch(/05\/12,? 04:40/);
  });
  it("lista quem está esperando com o link", () => {
    expect(loja.responderTexto("tem alguém esperando?")).toContain("wa.me/5511999990000");
  });
  it("mostra o movimento do dia", () => {
    expect(loja.responderTexto("como foi hoje")).toContain("Passagens da Chroma para o Salles: 1");
  });
  it("não inventa resposta para outros assuntos", () => {
    expect(loja.responderTexto("qual a previsão do tempo")).toBeNull();
  });
});
