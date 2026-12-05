# agente-dmn

Bot Telegram [@Dmarques_bot](https://t.me/Dmarques_bot) — gateway pessoal do DarioOS conectado ao Hermes.

## Propósito

O `agente-dmn` fornece uma interface Telegram para o sistema Hermes, um agente pessoal de IA. A funcionalidade ainda está em desenvolvimento.

## Configuração

As variáveis de ambiente necessárias estão documentadas em [`.env.example`](.env.example). Copie o arquivo para `.env` e preencha os valores localmente:

```bash
cp .env.example .env
```

Nunca versione o arquivo `.env` nem compartilhe o token real do BotFather.

| Variável | Descrição |
|---|---|
| `TELEGRAM_TOKEN` | Token do bot `@Dmarques_bot`, obtido via BotFather. |
| `TELEGRAM_CHAT_ID` | ID do chat autorizado a interagir com o bot. |

## Execução local

Requisitos: Node.js 20 ou superior.

```bash
npm install
cp .env.example .env
npm run typecheck
npm start
```

O bot usa **long polling** e restringe as mensagens ao `TELEGRAM_CHAT_ID` configurado. Os comandos iniciais são `/start` e `/help`. O encaminhamento de mensagens ao Hermes ainda está isolado como próxima etapa de implementação.

## Comandos da loja (Marques Color, WhatsApp 9102)

| Comando | O que responde |
|---|---|
| `/status` | WhatsApp 9102 (consulta real), Chroma, Salles, roteador, Evolution, última mensagem e clientes esperando |
| `/esperando` | Clientes sem resposta agora, há quanto tempo, última mensagem e link `wa.me` |
| `/hoje` | Movimento do dia: clientes e mensagens da Chroma e do Salles, passagens para o Salles |
| `/batedor` | Último resumo do Batedor (concorrentes, radar de preços, leads e rota) |

Também entende texto livre, como "como está o 9102?" ou "tem alguém esperando?".

Os dados vêm do vigia da VPS (`09-vigia-9102.py`, a cada 2 minutos), que grava `status.json`. O bot só lê:

| Variável | Padrão | Conteúdo |
|---|---|---|
| `LOJA_STATUS_JSON` | `/loja/status.json` | Retrato do 9102 gravado pelo vigia |
| `LOJA_RESUMO_TXT` | `/batedor/resumo_mensal.txt` | Resumo mensal do Batedor |

Na VPS ele roda como container (`Dockerfile`), com reinício automático:

```bash
docker build -t agente-dmn .
docker run -d --name agente-dmn --restart unless-stopped --env-file /root/.agente-dmn.env \
  -v /root/.vigia9102:/loja:ro -v /opt/equipe-9102/batedor/saida:/batedor:ro agente-dmn
```

## Estado do projeto

A estrutura inicial do bot está implementada. Detalhes de integração com o Hermes, persistência e comandos adicionais serão adicionados conforme o gateway evoluir.
