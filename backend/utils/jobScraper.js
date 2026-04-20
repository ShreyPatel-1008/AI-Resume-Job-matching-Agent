const axios = require("axios");
const cheerio = require("cheerio");

function cleanText(value) {
  return (value || "").replace(/\s+/g, " ").trim();
}

function pickLongest(chunks) {
  return chunks
    .map(cleanText)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)[0];
}

function extractFromHtml(html) {
  const $ = cheerio.load(html || "");
  const targetedText = pickLongest([
    $('[class*="job-description"]').text(),
    $('[id*="job-description"]').text(),
    $('[class*="jobDescription"]').text(),
    $('[class*="description"]').text(),
    $('[id*="description"]').text(),
    $('[data-testid*="job-description"]').text(),
    $("main").text(),
    $("article").text()
  ]);

  const metaDescription =
    $('meta[name="description"]').attr("content") ||
    $('meta[property="og:description"]').attr("content") ||
    "";

  const jsonLdDescriptions = [];
  $('script[type="application/ld+json"]').each((_idx, el) => {
    const raw = $(el).contents().text();
    try {
      const parsed = JSON.parse(raw);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (item && typeof item.description === "string") {
          jsonLdDescriptions.push(item.description);
        }
      }
    } catch (_e) {
      // Ignore malformed JSON-LD blocks
    }
  });

  return pickLongest([targetedText, ...jsonLdDescriptions, metaDescription, $("body").text()]);
}

async function fetchDirect(url) {
  const { data } = await axios.get(url, {
    timeout: 15000,
    maxRedirects: 5,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9"
    }
  });
  return extractFromHtml(data);
}

async function fetchViaMirror(url) {
  const mirrorUrl = `https://r.jina.ai/http://${url.replace(/^https?:\/\//, "")}`;
  const { data } = await axios.get(mirrorUrl, {
    timeout: 20000,
    maxRedirects: 5,
    headers: {
      "User-Agent": "Mozilla/5.0"
    }
  });
  // Mirror normally returns markdown/text, not always HTML.
  return cleanText(data);
}

async function getJobDescription(url) {
  const normalizedUrl = cleanText(url);
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    throw new Error("Please enter a valid job URL starting with http:// or https://");
  }

  let bestText = "";
  let firstError = null;

  try {
    bestText = await fetchDirect(normalizedUrl);
  } catch (error) {
    firstError = error;
  }

  // Fallback strategy for blocked/dynamic pages.
  if (!bestText || bestText.length < 120) {
    try {
      bestText = await fetchViaMirror(normalizedUrl);
    } catch (_error) {
      // Keep first error for context and throw readable message below.
    }
  }

  if (!bestText || bestText.length < 120) {
    if (firstError?.response?.status) {
      throw new Error(
        `Could not read this job page (HTTP ${firstError.response.status}). Try a public careers URL or a different posting link.`
      );
    }
    throw new Error(
      "Could not fetch enough job content from this link. Please try another job posting URL."
    );
  }

  return cleanText(bestText).slice(0, 12000);
}

module.exports = { getJobDescription };
