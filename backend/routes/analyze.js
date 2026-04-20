const express = require("express");
const multer = require("multer");
const { parseResumePdf } = require("../utils/pdfParser");
const { getJobDescription } = require("../utils/jobScraper");
const { analyzeResumeAgainstJob } = require("../utils/aiAnalyzer");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/upload", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Resume PDF is required." });
    }

    const text = await parseResumePdf(req.file.buffer);
    return res.json({ text });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Failed to parse PDF." });
  }
});

router.post("/analyze", async (req, res) => {
  try {
    const { resumeText, jobUrl } = req.body;

    if (!resumeText || !jobUrl) {
      return res.status(400).json({ error: "Both resumeText and jobUrl are required." });
    }

    const jobDescription = await getJobDescription(jobUrl);
    const analysis = await analyzeResumeAgainstJob(resumeText, jobDescription);

    return res.json(analysis);
  } catch (error) {
    return res.status(500).json({
      error: error.message || "AI analysis failed. Please try again."
    });
  }
});

module.exports = router;
