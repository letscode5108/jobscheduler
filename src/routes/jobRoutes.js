const express = require("express");
const JobController = require("../controllers/JobController");

const router = express.Router();
const jobController = new JobController();

/**
 * @swagger
 * components:
 *   schemas:
 *     Job:
 *       type: object
 *       required:
 *         - name
 *         - schedule
 *       properties:
 *         id:
 *           type: string
 *           description: Auto-generated job ID
 *         name:
 *           type: string
 *           description: Job name
 *         description:
 *           type: string
 *           description: Job description
 *         status:
 *           type: string
 *           enum: [ACTIVE, PAUSED, COMPLETED]
 *         schedule:
 *           type: object
 *           description: Schedule configuration
 *         config:
 *           type: object
 *           description: Job-specific configuration
 *         lastRunAt:
 *           type: string
 *           format: date-time
 *         nextRunAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/v1/jobs:
 *   get:
 *     summary: Get all jobs
 *     tags: [Jobs]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, PAUSED, COMPLETED]
 *     responses:
 *       200:
 *         description: List of jobs
 */
router.get("/", (req, res, next) => jobController.getAllJobs(req, res, next));

/**
 * @swagger
 * /api/v1/jobs/{id}:
 *   get:
 *     summary: Get job by ID
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job details
 *       404:
 *         description: Job not found
 */
router.get("/:id", (req, res, next) =>
  jobController.getJobById(req, res, next)
);

/**
 * @swagger
 * /api/v1/jobs:
 *   post:
 *     summary: Create a new job
 *     tags: [Jobs]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Job'
 *     responses:
 *       201:
 *         description: Job created successfully
 *       400:
 *         description: Invalid input
 */
router.post("/", (req, res, next) => jobController.createJob(req, res, next));

/**
 * @swagger
 * /api/v1/jobs/{id}:
 *   put:
 *     summary: Update job
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Job'
 *     responses:
 *       200:
 *         description: Job updated successfully
 */
router.put("/:id", (req, res, next) => jobController.updateJob(req, res, next));

/**
 * @swagger
 * /api/v1/jobs/{id}:
 *   delete:
 *     summary: Delete job
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Job deleted successfully
 */
router.delete("/:id", (req, res, next) =>
  jobController.deleteJob(req, res, next)
);

/**
 * @swagger
 * /api/v1/jobs/{id}/pause:
 *   patch:
 *     summary: Pause job
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job paused successfully
 */
router.patch("/:id/pause", (req, res, next) =>
  jobController.pauseJob(req, res, next)
);

/**
 * @swagger
 * /api/v1/jobs/{id}/resume:
 *   patch:
 *     summary: Resume job
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job resumed successfully
 */
router.patch("/:id/resume", (req, res, next) =>
  jobController.resumeJob(req, res, next)
);

module.exports = router;
