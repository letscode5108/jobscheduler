const JobService = require("../services/JobService");
const { validateJob } = require("../utils/validation");
const logger = require("../utils/logger");

class JobController {
  constructor() {
    this.jobService = new JobService();
  }

  async getAllJobs(req, res, next) {
    try {
      const { limit, offset, status } = req.query;
      const options = {
        limit: parseInt(limit) || 50,
        offset: parseInt(offset) || 0,
        status,
      };

      const result = await this.jobService.getAllJobs(options);

      res.json({
        success: true,
        data: result.jobs,
        pagination: {
          total: result.total,
          limit: options.limit,
          offset: options.offset,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getJobById(req, res, next) {
    try {
      const { id } = req.params;
      const job = await this.jobService.getJobById(id);

      res.json({
        success: true,
        data: job,
      });
    } catch (error) {
      next(error);
    }
  }

  async createJob(req, res, next) {
    try {
      const { error, value } = validateJob(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          error: error.details[0].message,
        });
      }

      const job = await this.jobService.createJob(value);

      res.status(201).json({
        success: true,
        data: job,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateJob(req, res, next) {
    try {
      const { id } = req.params;
      const { error, value } = validateJob(req.body, true); 

      if (error) {
        return res.status(400).json({
          success: false,
          error: error.details[0].message,
        });
      }

      const job = await this.jobService.updateJob(id, value);

      res.json({
        success: true,
        data: job,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteJob(req, res, next) {
    try {
      const { id } = req.params;
      await this.jobService.deleteJob(id);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  async pauseJob(req, res, next) {
    try {
      const { id } = req.params;
      const job = await this.jobService.pauseJob(id);

      res.json({
        success: true,
        data: job,
      });
    } catch (error) {
      next(error);
    }
  }

  async resumeJob(req, res, next) {
    try {
      const { id } = req.params;
      const job = await this.jobService.resumeJob(id);

      res.json({
        success: true,
        data: job,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = JobController;
