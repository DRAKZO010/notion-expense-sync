const { Queue, Worker } = require("bullmq");
const IORedis = require("ioredis");
const dotenv = require("dotenv");
dotenv.config();
const jobProcessor = require("../services/notion-sync");
let connection;
const REDIS_URL = process.env.REDIS_URL || null;
let queue;

if (REDIS_URL) {
  connection = new IORedis(REDIS_URL);
  queue = new Queue("notion-jobs", { connection });
  const worker = new Worker(
    "notion-jobs",
    async (job) => {
      await jobProcessor.processJob({ name: job.name, data: job.data });
    },
    { connection }
  );
  worker.on("failed", (job, err) => {
    console.error("Job failed", job.id, err);
  });
} else {
  queue = {
    add: async (name, data) => {
      console.warn("Redis not configured. Processing job immediately:", name);
      await jobProcessor.processJob({ name, data });
    }
  };
}

module.exports = {
  addJob: async (name, data) => await queue.add(name, data)
};
