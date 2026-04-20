function extractJsonObject(rawText) {
  const first = rawText.indexOf("{");
  const last = rawText.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) {
    throw new Error("Model did not return valid JSON.");
  }
  return rawText.slice(first, last + 1);
}

function unique(items) {
  return [...new Set(items)];
}

function localAnalyze(resumeText, jobDescription) {
  const skillBank = [
    "javascript",
    "typescript",
    "react",
    "node.js",
    "node",
    "express",
    "python",
    "java",
    "c++",
    "sql",
    "mongodb",
    "aws",
    "azure",
    "docker",
    "kubernetes",
    "git",
    "rest",
    "api",
    "microservices",
    "ci/cd",
    "testing",
    "selenium",
    "agile",
    "linux"
  ];

  const resumeLower = resumeText.toLowerCase();
  const jobLower = jobDescription.toLowerCase();

  const resumeSkills = skillBank.filter((s) => resumeLower.includes(s));
  const jobSkills = skillBank.filter((s) => jobLower.includes(s));

  const matchedSkills = unique(jobSkills.filter((s) => resumeSkills.includes(s))).slice(0, 20);
  const missingSkills = unique(jobSkills.filter((s) => !resumeSkills.includes(s))).slice(0, 20);

  const ratio = jobSkills.length ? matchedSkills.length / jobSkills.length : 0.55;
  const matchScore = Math.max(35, Math.min(95, Math.round(ratio * 100)));

  const coverLetter = `Dear Hiring Manager,

I am excited to apply for this role. My background includes hands-on experience with ${resumeSkills.slice(0, 6).join(", ") || "software development"}, and I have delivered solutions focused on reliability, performance, and business impact.

Based on the role requirements, I believe my experience aligns well with your expectations, especially around ${matchedSkills.slice(0, 5).join(", ") || "engineering best practices"}. I am confident I can quickly contribute to your team and deliver high-quality outcomes.

Thank you for your time and consideration. I would welcome the opportunity to discuss how my skills can support your organization.

Sincerely,
[Your Name]`;

  const improvements = [
    "Add measurable impact bullets (e.g., improved performance by X%, reduced bugs by Y%).",
    "Mirror top job keywords in your summary and project descriptions for ATS alignment.",
    "Highlight stack-specific projects relevant to this role near the top of the resume.",
    "Add a dedicated Skills section grouped by languages, frameworks, and tools.",
    "Include CI/CD, testing, and deployment achievements with concrete examples."
  ];

  const atsTips = [
    "Use a clean single-column resume layout with standard headings.",
    "Use exact skill keywords from the job description naturally across experience bullets.",
    "Submit resume in PDF format with selectable text and consistent formatting."
  ];

  return {
    matchScore,
    matchedSkills,
    missingSkills,
    coverLetter,
    improvements,
    atsTips
  };
}

function getOpenRouterModels() {
  const fromEnv = (process.env.OPENROUTER_FALLBACK_MODELS || "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

  const defaults = [
    "meta-llama/llama-3.3-70b-instruct:free",
    "qwen/qwen3-32b:free",
    "deepseek/deepseek-chat-v3-0324:free"
  ];

  return [...new Set([...fromEnv, ...defaults])];
}

async function requestGemini(prompt) {
  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    const err = new Error(`Gemini request failed: ${errorText}`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const content = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("\n");
  if (!content) {
    throw new Error("No response content from Gemini.");
  }
  return content;
}

async function requestOpenRouter(prompt) {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is missing in backend/.env");
  }

  const models = getOpenRouterModels();
  let lastError = null;

  for (const model of models) {
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        lastError = new Error(`OpenRouter request failed (${model}): ${errorText}`);
        continue;
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (!content) {
        lastError = new Error(`No response content from OpenRouter model: ${model}`);
        continue;
      }

      return content;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("OpenRouter request failed.");
}

async function analyzeResumeAgainstJob(resumeText, jobDescription) {
  const prompt = `You are an expert ATS resume analyzer. Analyze the resume against the job description and return ONLY a valid JSON object with this exact structure:
{
  "matchScore": <number 0-100>,
  "matchedSkills": [<list of skills found in both resume and job>],
  "missingSkills": [<list of skills in job but not in resume>],
  "coverLetter": "<professional cover letter as a string>",
  "improvements": [<list of 3-5 specific resume improvement tips>],
  "atsTips": [<list of 3 ATS optimization tips>]
}

Resume:
${resumeText}

Job Description:
${jobDescription}`;

  let content;
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is missing in backend/.env");
    }
    content = await requestGemini(prompt);
  } catch (_geminiError) {
    // Fallback to OpenRouter when Gemini is unavailable/rate-limited.
    try {
      content = await requestOpenRouter(prompt);
    } catch (_openRouterError) {
      // Final fallback: keep app usable even when providers are down.
      return localAnalyze(resumeText, jobDescription);
    }
  }

  return JSON.parse(extractJsonObject(content));
}

module.exports = { analyzeResumeAgainstJob };
