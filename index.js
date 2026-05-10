const TelegramBot = require('node-telegram-bot-api');

const token = process.env.TOKEN;
const GROUP_ID = process.env.GROUP_ID;

const bot = new TelegramBot(token, { polling: true });

let forms = {};
let replies = {};

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id,
    "🏰 Бот клана\n/promo - заявка на повышение");
});

bot.onText(/\/promo/, (msg) => {

  forms[msg.chat.id] = {};

  bot.sendMessage(msg.chat.id,
    "🎮 Напиши свой ник:");

  bot.once("message", (m1) => {

    forms[msg.chat.id].nick = m1.text;

    bot.sendMessage(msg.chat.id,
      "📈 Текущее звание:");

    bot.once("message", (m2) => {

      forms[msg.chat.id].rank = m2.text;

      bot.sendMessage(msg.chat.id,
        "⭐ Какое повышение хочешь?");

      bot.once("message", async (m3) => {

        forms[msg.chat.id].want = m3.text;

        bot.sendMessage(msg.chat.id,
          "📝 Почему достоин?");

        bot.once("message", async (m4) => {

          forms[msg.chat.id].reason = m4.text;

          const d = forms[msg.chat.id];

          await bot.sendMessage(
            GROUP_ID,
            `📨 Заявка на повышение\n\n` +
            `👤 Ник: ${d.nick}\n` +
            `📈 Текущий ранг: ${d.rank}\n` +
            `⭐ Хочет: ${d.want}\n` +
            `📝 Причина: ${d.reason}`,
            {
              reply_markup: {
                inline_keyboard: [
                  [
                    {
                      text: "✅ Одобрить",
                      callback_data: `accept_${msg.chat.id}`
                    },
                    {
                      text: "❌ Отказать",
                      callback_data: `deny_${msg.chat.id}`
                    }
                  ]
                ]
              }
            }
          );

          bot.sendMessage(msg.chat.id,
            "✅ Заявка отправлена!");
        });
      });
    });
  });
});

bot.on("callback_query", async (query) => {

  const adminChat = query.message.chat.id;

  if (query.data.startsWith("accept_")) {

    const userId = query.data.split("_")[1];

    replies[adminChat] = {
      type: "accept",
      userId: userId
    };

    bot.sendMessage(adminChat,
      "✍️ Напиши сообщение игроку:");
  }

  if (query.data.startsWith("deny_")) {

    const userId = query.data.split("_")[1];

    replies[adminChat] = {
      type: "deny",
      userId: userId
    };

    bot.sendMessage(adminChat,
      "✍️ Напиши причину отказа:");
  }

  bot.answerCallbackQuery(query.id);
});

bot.on("message", async (msg) => {

  const wait = replies[msg.chat.id];

  if (!wait) return;

  if (wait.type === "accept") {

    await bot.sendMessage(
      wait.userId,
      `✅ Заявка одобрена!\n\n${msg.text}`
    );
  }

  if (wait.type === "deny") {

    await bot.sendMessage(
      wait.userId,
      `❌ Заявка отклонена\n\nПричина:\n${msg.text}`
    );
  }

  delete replies[msg.chat.id];
});
