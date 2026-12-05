import "dotenv/config";
import { Bot, Context } from "grammy";
import { isAllowedChat } from "./access.js";
import { responderTexto, textoBatedor, textoEsperando, textoHoje, textoStatus } from "./loja.js";

const token = process.env.TELEGRAM_TOKEN;
const allowedChatId = process.env.TELEGRAM_CHAT_ID;

if (!token) {
  throw new Error("TELEGRAM_TOKEN não definido. Copie .env.example para .env e preencha o token.");
}

const bot = new Bot(token);

function isAllowed(ctx: Context): boolean {
  return isAllowedChat(ctx.chat?.id, allowedChatId);
}

bot.use(async (ctx, next) => {
  if (!isAllowed(ctx)) {
    await ctx.reply("Acesso não autorizado.");
    return;
  }
  await next();
});

bot.command("start", async (ctx) => {
  await ctx.reply(
    "Olá, Dario. Este é o gateway Telegram do DarioOS conectado ao Hermes.\n\n" +
      "Use /help para ver os comandos disponíveis."
  );
});

bot.command("help", async (ctx) => {
  await ctx.reply(
    "/start — inicializa a conversa\n" +
      "/help — mostra esta ajuda\n" +
      "/status — como está o WhatsApp 9102, a Chroma e o Salles\n" +
      "/esperando — clientes sem resposta agora\n" +
      "/hoje — movimento do dia no 9102\n" +
      "/batedor — último resumo do Batedor (concorrentes, radar, rota)\n\n" +
      "Também dá para perguntar em texto, por exemplo: \"como está o 9102?\""
  );
});

bot.command("status", (ctx) => ctx.reply(textoStatus()));
bot.command("esperando", (ctx) => ctx.reply(textoEsperando()));
bot.command("hoje", (ctx) => ctx.reply(textoHoje()));
bot.command("batedor", (ctx) => ctx.reply(textoBatedor()));

bot.on("message:text", async (ctx) => {
  const resposta = responderTexto(ctx.message.text);
  await ctx.reply(
    resposta ??
      "Por enquanto eu respondo sobre a loja: /status, /esperando, /hoje e /batedor (ou pergunte \"como está o 9102?\")."
  );
});

bot.catch((error) => {
  console.error("Erro no bot Telegram:", error.error);
});

async function main(): Promise<void> {
  await bot.api.setMyCommands([
    { command: "start", description: "Inicializa a conversa" },
    { command: "help", description: "Mostra a ajuda" },
    { command: "status", description: "Como está o 9102, a Chroma e o Salles" },
    { command: "esperando", description: "Clientes sem resposta agora" },
    { command: "hoje", description: "Movimento do dia no 9102" },
    { command: "batedor", description: "Resumo do Batedor" },
  ]);

  console.log("agente-dmn iniciado em modo polling.");
  await bot.start({
    onStart: (info) => console.log(`Bot conectado como @${info.username}`),
  });
}

void main().catch((error: unknown) => {
  console.error("Falha ao iniciar o agente-dmn:", error);
  process.exitCode = 1;
});
