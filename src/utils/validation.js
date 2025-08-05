const Joi = require("joi");
const moment = require("moment-timezone");
const ScheduleUtils = require("./scheduleUtils");

const validTimezones = moment.tz.names();

const scheduleSchema = Joi.object({
  type: Joi.string()
    .valid("cron", "interval", "once", "daily", "weekly")
    .required(),
  expression: Joi.when("type", {
    is: "cron",
    then: Joi.string().required(),
    otherwise: Joi.forbidden(),
  }),
  minutes: Joi.when("type", {
    is: Joi.string().valid("interval", "daily", "weekly"),
    then: Joi.number().integer().min(0).max(59),
    otherwise: Joi.forbidden(),
  }),
  hours: Joi.when("type", {
    is: Joi.string().valid("daily", "weekly"),
    then: Joi.number().integer().min(0).max(23),
    otherwise: Joi.forbidden(),
  }),
  days: Joi.when("type", {
    is: "weekly",
    then: Joi.array()
      .items(Joi.number().integer().min(0).max(6))
      .min(1)
      .required(),
    otherwise: Joi.forbidden(),
  }),
  executeAt: Joi.when("type", {
    is: "once",
    then: Joi.date().iso().greater("now").required(),
    otherwise: Joi.forbidden(),
  }),
  timezone: Joi.string()
    .valid(...validTimezones)
    .default("UTC")
    .optional()
    .description("Timezone for schedule execution"),
});

const jobSchema = Joi.object({
  name: Joi.string().trim().min(1).max(255).required(),
  description: Joi.string().trim().max(1000).optional(),
  status: Joi.string().valid("ACTIVE", "PAUSED", "COMPLETED").default("ACTIVE"),
  schedule: scheduleSchema.required(),
  config: Joi.object().optional(),
  
  maxExecutions: Joi.number()
    .integer()
    .min(1)
    .optional()
    .description("Maximum number of executions (for interval jobs)"),
});

const jobUpdateSchema = Joi.object({
  name: Joi.string().trim().min(1).max(255).optional(),
  description: Joi.string().trim().max(1000).optional(),
  status: Joi.string().valid("ACTIVE", "PAUSED", "COMPLETED").optional(),
  schedule: scheduleSchema.optional(),
  config: Joi.object().optional(),
  maxExecutions: Joi.number().integer().min(1).optional(),
});

function validateJob(data, isUpdate = false) {
  const schema = isUpdate ? jobUpdateSchema : jobSchema;
  const { error, value } = schema.validate(data, {
    abortEarly: false,
    allowUnknown: false,
    stripUnknown: true,
  });

  if (error) {
    return { error };
  }

  // Additional schedule validation
  if (value.schedule) {
    try {
      ScheduleUtils.validateSchedule(value.schedule);
    } catch (scheduleError) {
      return {
        error: {
          details: [{ message: scheduleError.message, path: ["schedule"] }],
        },
      };
    }
  }

  return { value };
}

module.exports = {
  validateJob,
  jobSchema,
  jobUpdateSchema,
  validTimezones,
};
