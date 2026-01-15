const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const notionSync = require("../services/notion-sync");

exports.getPending = async (req, res) => {
  const userId = Number(req.params.userId);
  const pending = await prisma.transaction.findMany({
    where: { userId, status: "Pending" },
    orderBy: { date: "desc" }
  });
  res.json(pending);
};

exports.approve = async (req, res) => {
  const txnId = Number(req.params.txnId);
  const txn = await prisma.transaction.update({
    where: { id: txnId },
    data: { status: "Reviewed" }
  });
  // enqueue background job to sync to notion
  await notionSync.enqueuePageCreation(txn);
  res.json({ ok: true, txn });
};

exports.reject = async (req, res) => {
  const txnId = Number(req.params.txnId);
  const txn = await prisma.transaction.update({
    where: { id: txnId },
    data: { status: "Rejected" }
  });
  res.json({ ok: true, txn });
};
