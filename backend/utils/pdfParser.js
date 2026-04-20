const { PDFParse } = require("pdf-parse");

async function parseResumePdf(fileBuffer) {
  const parser = new PDFParse({ data: fileBuffer });
  const parsed = await parser.getText();
  await parser.destroy();
  return parsed?.text || "";
}

module.exports = { parseResumePdf };
