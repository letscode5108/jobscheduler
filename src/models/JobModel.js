const { PrismaClient } = require("../../generated/prisma");
const logger = require("../utils/logger");

class JobModel {
  constructor() {
    this.prisma = new PrismaClient();
  }

  async findAll(options = {}) {
    const { limit = 50, offset = 0, status } = options;

    try {
      const where = status ? { status } : {};

      const [jobs, total] = await Promise.all([
        this.prisma.job.findMany({
          where,
          orderBy: { createdAt: "desc" },
          take: limit,
          skip: offset,
        }),
        this.prisma.job.count({ where }),
      ]);

      return { jobs, total };
    } catch (error) {
      logger.error("Error finding jobs:", error);
      throw error;
    }
  }

  async findById(id) {
    try {
      return await this.prisma.job.findUnique({
        where: { id },
      });
    } catch (error) {
      logger.error(`Error finding job ${id}:`, error);
      throw error;
    }
  }

  async create(jobData) {
    try {
      return await this.prisma.job.create({
        data: jobData,
      });
    } catch (error) {
      logger.error("Error creating job:", error);
      throw error;
    }
  }

  async update(id, data) {
    try {
      return await this.prisma.job.update({
        where: { id },
        data: {
          ...data,
          updatedAt: new Date(),
        },
      });
    } catch (error) {
      logger.error(`Error updating job ${id}:`, error);
      throw error;
    }
  }

  async delete(id) {
    try {
      return await this.prisma.job.delete({
        where: { id },
      });
    } catch (error) {
      logger.error(`Error deleting job ${id}:`, error);
      throw error;
    }
  }

  async findJobsToRun() {
    try {
      return await this.prisma.job.findMany({
        where: {
          status: "ACTIVE",
          nextRunAt: {
            lte: new Date(),
          },
        },
        orderBy: { nextRunAt: "asc" },
      });
    } catch (error) {
      logger.error("Error finding jobs to run:", error);
      throw error;
    }
  }

  async updateLastRun(id, lastRunAt, nextRunAt) {
    try {
      return await this.prisma.job.update({
        where: { id },
        data: {
          lastRunAt,
          nextRunAt,
          updatedAt: new Date(),
        },
      });
    } catch (error) {
      logger.error(`Error updating job run times ${id}:`, error);
      throw error;
    }
  }

  async disconnect() {
    await this.prisma.$disconnect();
  }
}

module.exports = JobModel;
