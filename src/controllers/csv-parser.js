const fs = require("fs");
const parse = require("csv-parse");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const categorizer = require("./categorizer");
const queue = require("../queues/jobQueue");
const duplicate = require("../utils/duplicate");

exports.uploadCsv = async (req, res) => {
  // expects: userId, file
  const userId = Number(req.body.userId);
  if (!req.file) return res.status(400).send("No file uploaded");
  const filePath = req.file.path;
  try {
    const content = fs.readFileSync(filePath, "utf8");
    parse(
      content,
      {
        columns: true,
        skip_empty_lines: true,
        relax_column_count: true
      },
      async (err, records) => {
        if (err) return res.status(400).send("CSV parse error: " + err.message);
        const normalized = [];
        for (const r of records) {
          // Very generic heuristics: try several common bank column names.
          const dateStr = r.Date || r.date || r["Value Date"] || r["Txn Date"] || r["Transaction Date"];
          const amountStr = r.Amount || r.amount || r["Credit"] || r["Debit"] || r["Value"];
          const desc = r.Description || r.description || r.Narration || r.Remarks || r["Transaction Details"] || JSON.stringify(r);

          const date = dateStr ? new Date(dateStr) : new Date();
          const amount = parseFloat((amountStr || "0").replace(/[,₹\s]/g, "")) || 0;
          const merchant = categorizer.detectMerchant(desc);
          const category = categorizer.categorize(merchant, desc);

          // duplicate check
          const isDup = await duplicate.isDuplicate(prisma, userId, merchant, amount, date);
          if (isDup) continue;

          const txn = await prisma.transaction.create({
            data: {
              merchant,
              amount,
              date,
              category,
              status: "Pending",
              raw: desc,
              user: { connect: { id: userId } }
            }
          });

          // enqueue for background processing (sync to Notion) after review approval
          normalized.push(txn);
        }

        res.json({ uploaded: normalized.length, transactions: normalized });
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  } finally {
    // optionally delete upload
    try { fs.unlinkSync(filePath); } catch (e) {}
  }
};
