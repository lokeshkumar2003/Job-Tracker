import { NextRequest } from 'next/server'
import fs from 'fs'
import path from 'path'
import puppeteer from 'puppeteer'
import { extractResumeText, tailorResume, renderResumeHTML } from '@/lib/resume'

export async function POST(req: NextRequest) {
  const { jobDescription, companyName } = await req.json()

  if (!jobDescription?.trim()) {
    return Response.json({ error: 'Job description is required' }, { status: 400 })
  }

  // 1. Extract base resume text
  const resumeText = await extractResumeText()

  // 2. Tailor via LM Studio
  const tailored = await tailorResume(resumeText, jobDescription)

  // 3. Render HTML and convert to PDF
  const html = renderResumeHTML(tailored)
  const browser = await puppeteer.launch({ headless: true })
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: 'domcontentloaded' })
  // ponytail: force single page — A4 dimensions with no page breaks
  const pdfBuffer = await page.pdf({
    width: '210mm',
    height: '297mm',
    printBackground: true,
    pageRanges: '1',
  })
  await browser.close()

  // 4. Save to Resume/generated/
  const outDir = path.join(process.cwd(), 'Resume', 'generated')
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

  const safeName = (companyName || 'tailored').replace(/[^a-zA-Z0-9_ -]/g, '').replace(/\s+/g, '_')
  const filename = `Lokesh_Kumar_Resume_${safeName}.pdf`
  const outPath = path.join(outDir, filename)
  fs.writeFileSync(outPath, pdfBuffer)

  // Return the PDF
  return new Response(Buffer.from(pdfBuffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'X-Saved-Path': outPath,
    },
  })
}
