import puppeteer from "puppeteer";
import type { PaperFormat } from "puppeteer";
import { config } from "../config.js";

export async function htmlToPdfBuffer(html: string): Promise<Buffer> {
  const browser = await puppeteer.launch({
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle2", timeout: config.PDF_TIMEOUT_MS });
    const pdfResult = await page.pdf({
      format: config.PDF_PAPER_FORMAT as PaperFormat,
      printBackground: true
    });

    // Convert Uint8Array to Node.js Buffer if needed
    const buffer1 = Buffer.isBuffer(pdfResult) ? pdfResult : Buffer.from(pdfResult);

    return buffer1;
  } finally {
    await browser.close();
  }
}
