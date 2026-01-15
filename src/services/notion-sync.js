const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const jobProcessor = require("./notion-sync-impl") // split used only if needed; keep main logic inline

// The actual logic is inlined below for simplicity:
async function createNotionPageForUser(user, txn) {
  const { notionAccessToken, notionDatabaseId } = user;
  if (!notionAccessToken || !notionDatabaseId) {
    console.warn("User missing Notion config", user.id);
    return;
  }
  const client = new (require("@notionhq/client")).Client({ auth: notionAccessToken });

  const props = {
    Name: { title: [{ text: { content: `${txn.merchant} | ₹${txn.amount} | ${txn.date.toISOString().slice(0,10)}` } }] },
    Amount: { number: txn.amount },
    Date: { date: { start: txn.date.toISOString().slice(0,10) } },
    Category: { select: { name: txn.category || "Uncategorized" } },
    Merchant: { rich_text: [{ text: { content: txn.merchant } }] },
    Status: { select: { name: "Synced" } },
    Notes: { rich_text: [{ text: { content: txn.raw || "" } }] }
  };

  try {
    const res = await client.pages.create({
      parent: { database_id: notionDatabaseId },
      properties: props
    });
    await prisma.transaction.update({
      where: { id: txn.id },
      data: { notionPageId: res.id, status: "Synced" }
    });
  } catch (err) {
    console.error("Notion create page error:", err.message || err);
    await prisma.transaction.update({
      where: { id: txn.id },
      data: { status: "Reviewed" }
    });
  }
}

exports.enqueuePageCreation = async (txn) => {
  const Queue = require("../queues/jobQueue");
  await Queue.addJob("createPage", txn);
};

exports.processJob = async ({ name, data }) => {
  if (name === "createPage") {
    const txnId = data.id;
    const txn = await prisma.transaction.findUnique({ where: { id: txnId }, include: { user: true } });
    if (!txn) return;
    const user = txn.user;
    await createNotionPageForUser(user, txn);
  }
};
