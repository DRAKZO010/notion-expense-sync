const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const categorizer = require("./categorizer");
const duplicate = require("../utils/duplicate");

exports.smsWebhook = async (req, res) => {
  const { userId, message } = req.body;
  if (!userId || !message) return res.status(400).send("missing");
  const amountMatch = message.match(/(?:INR|Rs|₹)\s?([\d,]+\.\d+|[\d,]+)/i);
  const dateMatch = message.match(/\b(20\d{2}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4}|\d{4}-\d{2}-\d{2})\b/);
  const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, "")) : 0;
  const date = dateMatch ? new Date(dateMatch[0]) : new Date();
  const merchant = categorizer.detectMerchant(message);
  const category = categorizer.categorize(merchant, message);

  const isDup = await duplicate.isDuplicate(prisma, userId, merchant, amount, date);
  if (isDup) return res.status(200).send("duplicate");

  const txn = await prisma.transaction.create({
    data: { merchant, amount, date, category, status: "Pending", raw: message, user: { connect: { id: userId } } }
  });

  res.json({ ok: true, txn });
};
