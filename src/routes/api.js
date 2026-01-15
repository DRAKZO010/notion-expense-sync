const express = require("express");
const multer = require("multer");
const upload = multer({ dest: "uploads/" });
const router = express.Router();

const notionController = require("../controllers/notion");
const csvController = require("../controllers/csv-parser");
const reviewController = require("../controllers/review");
const webhookController = require("../controllers/webhook");

// Notion OAuth
router.get("/notion/connect", notionController.connect);
router.get("/notion/callback", notionController.callback);
router.post("/notion/save-db", notionController.saveDatabase);

// CSV upload
router.post("/upload/csv", upload.single("file"), csvController.uploadCsv);

// Review queue
router.get("/review/pending/:userId", reviewController.getPending);
router.post("/review/approve/:txnId", reviewController.approve);
router.post("/review/reject/:txnId", reviewController.reject);

// Webhook (SMS)
router.post("/webhook/sms", webhookController.smsWebhook);

module.exports = router;
