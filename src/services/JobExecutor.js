const logger = require("../utils/logger");

class JobExecutor {
  constructor() {
    this.jobHandlers = new Map();
    this.initializeJobHandlers();
  }

  initializeJobHandlers() {
    // Register dummy job handlers
    this.jobHandlers.set("email-notification", this.sendEmailNotification);
    this.jobHandlers.set("data-processing", this.processData);
    this.jobHandlers.set("report-generation", this.generateReport);
    this.jobHandlers.set("cleanup", this.performCleanup);
  }

  async execute(jobData) {
    const { jobId, jobName, config } = jobData;

    try {
      logger.info(`Executing job ${jobId}: ${jobName}`);

      const jobType = config?.type || "default";
      const handler = this.jobHandlers.get(jobType) || this.defaultHandler;

      const result = await handler.call(this, config);

      logger.info(`Job ${jobId} completed successfully`, { result });
      return { success: true, result };
    } catch (error) {
      logger.error(`Job ${jobId} failed:`, error);
      throw error;
    }
  }

  // Dummy job handlers
  async sendEmailNotification(config = {}) {
    const { recipients = [], subject = "Notification", template } = config;

    // Simulate email sending delay
    await this.delay(1000);

    return {
      type: "email-notification",
      recipients: recipients.length,
      subject,
      sentAt: new Date().toISOString(),
    };
  }

  async processData(config = {}) {
    const { dataSource, operations = [] } = config;

    // Simulate data processing
    await this.delay(2000);

    return {
      type: "data-processing",
      source: dataSource,
      operations: operations.length,
      recordsProcessed: Math.floor(Math.random() * 10000),
      processedAt: new Date().toISOString(),
    };
  }

  async generateReport(config = {}) {
    const { reportType, dateRange, format = "pdf" } = config;

    // Simulate report generation
    await this.delay(3000);

    return {
      type: "report-generation",
      reportType,
      dateRange,
      format,
      fileSize: `${Math.floor(Math.random() * 5000)}KB`,
      generatedAt: new Date().toISOString(),
    };
  }

  async performCleanup(config = {}) {
    const { targets = [], olderThan } = config;

    // Simulate cleanup operation
    await this.delay(500);

    return {
      type: "cleanup",
      targets,
      olderThan,
      itemsRemoved: Math.floor(Math.random() * 100),
      cleanedAt: new Date().toISOString(),
    };
  }

  async defaultHandler(config = {}) {
    await this.delay(1000);

    return {
      type: "default",
      config,
      executedAt: new Date().toISOString(),
    };
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

module.exports = JobExecutor;
