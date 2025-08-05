const cron = require("node-cron");
const Queue = require("bull");
const JobService = require("./JobService");
const JobExecutor = require("./JobExecutor");
const ScheduleUtils = require("../utils/scheduleUtils");
const logger = require("../utils/logger");

class SchedulerService {
  constructor() {
    this.jobService = new JobService();
    this.jobExecutor = new JobExecutor();
    this.cronTask = null;
    this.jobQueue = null;
    this.isRunning = false;
  }

  async start() {
    if (this.isRunning) {
      logger.warn("Scheduler already running");
      return;
    }

    try {
      // Redis queue for job execution
      this.jobQueue = new Queue("job execution", {
        redis: {
          host: process.env.REDIS_HOST,
          port: process.env.REDIS_PORT,
          password: process.env.REDIS_PASSWORD,
          tls: process.env.REDIS_TLS === "true",
        },
        defaultJobOptions: {
          removeOnComplete: 10,
          removeOnFail: 5,
          attempts: 3,
          backoff: {
            type: "exponential",
            delay: 2000,
          },
        },
      });

      // Process jobs from queue
      this.jobQueue.process("execute-job", async (job) => {
        return await this.jobExecutor.execute(job.data);
      });

      // Schedule checker - runs every minute
      this.cronTask = cron.schedule("* * * * *", async () => {
        await this.checkAndScheduleJobs();
      });

      this.isRunning = true;
      logger.info("Scheduler service started");
    } catch (error) {
      logger.error("Failed to start scheduler service:", error);
      throw error;
    }
  }

  async stop() {
    if (!this.isRunning) {
      return;
    }

    try {
      if (this.cronTask) {
        this.cronTask.stop();
      }

      if (this.jobQueue) {
        await this.jobQueue.close();
      }

      this.isRunning = false;
      logger.info("Scheduler service stopped");
    } catch (error) {
      logger.error("Error stopping scheduler service:", error);
      throw error;
    }
  }

  async checkAndScheduleJobs() {
    try {
      const jobsToRun = await this.jobService.getJobsToRun();

      for (const job of jobsToRun) {
        await this.scheduleJobExecution(job);
      }
    } catch (error) {
      logger.error("Error checking jobs to run:", error);
    }
  }

  async scheduleJobExecution(job) {
    try {
      // Add job to execution queue
      await this.jobQueue.add(
        "execute-job",
        {
          jobId: job.id,
          jobName: job.name,
          config: job.config,
        },
        {
          priority: this.calculateJobPriority(job),
        }
      );

      // Calculate next run time
      const nextRunAt = ScheduleUtils.calculateNextRun(job.schedule);

      // Update job timestamps
      await this.jobService.markJobAsRun(job.id, nextRunAt);

      logger.info(`Job ${job.id} scheduled for execution`);
    } catch (error) {
      logger.error(`Error scheduling job ${job.id}:`, error);
    }
  }

  calculateJobPriority(job) {
    // Higher priority for overdue jobs
    const now = new Date();
    const overdueMinutes = Math.floor((now - job.nextRunAt) / (1000 * 60));
    return Math.max(1, 10 - overdueMinutes);
  }

  async getQueueStats() {
    if (!this.jobQueue) {
      return null;
    }

    const waiting = await this.jobQueue.getWaiting();
    const active = await this.jobQueue.getActive();
    const completed = await this.jobQueue.getCompleted();
    const failed = await this.jobQueue.getFailed();

    return {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
    };
  }
}

module.exports = new SchedulerService();
