const JobModel = require("../models/JobModel");
const ScheduleUtils = require("../utils/scheduleUtils");
const logger = require("../utils/logger");

class JobService {
  constructor() {
    this.jobModel = new JobModel();
  }

  async getAllJobs(options = {}) {
    return await this.jobModel.findAll(options);
  }

  async getJobById(id) {
    const job = await this.jobModel.findById(id);
    if (!job) {
      throw new Error("Job not found");
    }
    return job;
  }

  async createJob(jobData) {
    // Validate  format
    const nextRunAt = ScheduleUtils.calculateNextRun(jobData.schedule);

    const job = await this.jobModel.create({
      ...jobData,
      nextRunAt,
      lastRunAt: null,
    });

    logger.info(`Job created: ${job.id} - ${job.name}`);
    return job;
  }

  async updateJob(id, updateData) {
    const existingJob = await this.getJobById(id);

    // Recalculate next run if schedule changed
    if (updateData.schedule) {
      updateData.nextRunAt = ScheduleUtils.calculateNextRun(
        updateData.schedule
      );
    }

    const updatedJob = await this.jobModel.update(id, updateData);
    logger.info(`Job updated: ${id}`);
    return updatedJob;
  }

  async deleteJob(id) {
    await this.getJobById(id); 
    await this.jobModel.delete(id);
    logger.info(`Job deleted: ${id}`);
  }

  async getJobsToRun() {
    return await this.jobModel.findJobsToRun();
  }

  async markJobAsRun(jobId, nextRunAt) {
    const now = new Date();
    await this.jobModel.updateLastRun(jobId, now, nextRunAt);
    logger.info(`Job ${jobId} marked as run at ${now.toISOString()}`);
  }

  async pauseJob(id) {
    return await this.updateJob(id, { status: "PAUSED" });
  }

  async resumeJob(id) {
    const job = await this.getJobById(id);
    const nextRunAt = ScheduleUtils.calculateNextRun(job.schedule);
    return await this.updateJob(id, {
      status: "ACTIVE",
      nextRunAt,
    });
  }
}

module.exports = JobService;
