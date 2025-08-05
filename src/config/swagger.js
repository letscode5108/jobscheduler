const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Job Scheduler Microservice API",
      version: "1.0.0",
      description: "A scalable job scheduling microservice built with Node.js",
      contact: {
        name: "API Support",
        email: "support@jobscheduler.com",
      },
    },
    servers: [
      {
        url: process.env.API_URL || "http://localhost:3000",
        description: "Development server",
      },
    ],
    components: {
      schemas: {
        Job: {
          type: "object",
          required: ["name", "schedule"],
          properties: {
            id: {
              type: "string",
              description: "Auto-generated job ID",
              example: "cljkm7n8s0000w8k8g9j2b3c4",
            },
            name: {
              type: "string",
              description: "Job name",
              example: "Daily Email Report",
            },
            description: {
              type: "string",
              description: "Job description",
              example: "Send daily sales report via email",
            },
            status: {
              type: "string",
              enum: ["ACTIVE", "PAUSED", "COMPLETED"],
              description: "Job status",
              example: "ACTIVE",
            },
            schedule: {
              type: "object",
              description: "Schedule configuration",
              example: {
                type: "daily",
                hours: 9,
                minutes: 0,
              },
            },
            config: {
              type: "object",
              description: "Job-specific configuration",
              example: {
                type: "email-notification",
                recipients: ["manager@company.com"],
                subject: "Daily Sales Report",
              },
            },
            lastRunAt: {
              type: "string",
              format: "date-time",
              description: "Last execution timestamp",
              example: "2024-01-15T09:00:00.000Z",
            },
            nextRunAt: {
              type: "string",
              format: "date-time",
              description: "Next scheduled execution",
              example: "2024-01-16T09:00:00.000Z",
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            error: {
              type: "string",
              example: "Job not found",
            },
          },
        },
      },
    },
  },
  apis: ["./src/routes/*.js"], 
};

const specs = swaggerJsdoc(options);
module.exports = specs;
