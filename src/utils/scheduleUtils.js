const cron = require("node-cron");

class ScheduleUtils {
  static calculateNextRun(schedule) {
    const { type, expression, minutes, hours, days } = schedule;

    switch (type) {
      case "cron":
        return this.getNextCronRun(expression);
      case "interval":
        return this.getNextIntervalRun(minutes);
      case "once":
        return new Date(schedule.executeAt);
      case "daily":
        return this.getNextDailyRun(hours || 0, minutes || 0);
      case "weekly":
        return this.getNextWeeklyRun(days || [1], hours || 0, minutes || 0);
      default:
        throw new Error(`Unsupported schedule type: ${type}`);
    }
  }

  static getNextCronRun(expression) {
    if (!cron.validate(expression)) {
      throw new Error(`Invalid cron expression: ${expression}`);
    }

    
    const now = new Date();
    const next = new Date(now.getTime() + 60000); 
    return next;
  }

  static getNextIntervalRun(minutes) {
    if (!minutes || minutes <= 0) {
      throw new Error("Interval minutes must be positive");
    }

    const now = new Date();
    return new Date(now.getTime() + minutes * 60000);
  }

  static getNextDailyRun(hours, minutes) {
    const now = new Date();
    const next = new Date();

    next.setHours(hours, minutes, 0, 0);

    if (next <= now) {
      next.setDate(next.getDate() + 1);
    }

    return next;
  }

  static getNextWeeklyRun(days, hours, minutes) {
    const now = new Date();
    const next = new Date();

    next.setHours(hours, minutes, 0, 0);

  
    for (let i = 0; i < 8; i++) {
      // Check next 7 days + today
      const checkDate = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
      if (days.includes(checkDate.getDay()) && checkDate > now) {
        next.setTime(checkDate.getTime());
        next.setHours(hours, minutes, 0, 0);
        return next;
      }
    }

    return next;
  }

  static validateSchedule(schedule) {
    const { type } = schedule;

    switch (type) {
      case "cron":
        if (!schedule.expression) {
          throw new Error("Cron expression is required");
        }
        if (!cron.validate(schedule.expression)) {
          throw new Error("Invalid cron expression");
        }
        break;

      case "interval":
        if (!schedule.minutes || schedule.minutes <= 0) {
          throw new Error("Interval minutes must be positive");
        }
        break;

      case "once":
        if (!schedule.executeAt) {
          throw new Error("Execute time is required for once schedule");
        }
        const executeTime = new Date(schedule.executeAt);
        if (executeTime <= new Date()) {
          throw new Error("Execute time must be in the future");
        }
        break;

      case "daily":
        const hours = schedule.hours || 0;
        const minutes = schedule.minutes || 0;
        if (hours < 0 || hours > 23) {
          throw new Error("Hours must be between 0 and 23");
        }
        if (minutes < 0 || minutes > 59) {
          throw new Error("Minutes must be between 0 and 59");
        }
        break;

      case "weekly":
        if (!schedule.days || !Array.isArray(schedule.days)) {
          throw new Error("Days array is required for weekly schedule");
        }
        const validDays = schedule.days.every((day) => day >= 0 && day <= 6);
        if (!validDays) {
          throw new Error("Days must be between 0 (Sunday) and 6 (Saturday)");
        }
        break;

      default:
        throw new Error(`Unsupported schedule type: ${type}`);
    }

    return true;
  }
}

module.exports = ScheduleUtils;
