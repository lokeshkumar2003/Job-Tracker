import fs from 'fs'
import path from 'path'

const RESUME_LATEX_PATH = path.join(process.cwd(), 'Resume', 'Resume.md')
const LM_STUDIO_URL = 'http://localhost:1234/v1/chat/completions'

export function extractResumeText(): string {
  return fs.readFileSync(RESUME_LATEX_PATH, 'utf-8')
}

export async function tailorResume(resumeText: string, jobDescription: string): Promise<TailoredResume> {
  const prompt = `You are a resume tailoring assistant. Given a base resume and a job description, produce a tailored resume.

RULES:
1. The final resume MUST fit on ONE page. Keep content concise. If needed, shorten the summary (max 3 lines) and trim verbose bullets to stay within one page.
2. Keep ALL existing experience, projects, education, and certificates — do NOT fabricate or remove entries. You may tighten wording to save space.
3. You may ONLY modify:
   - The "subtitle" line (e.g. "Software Engineer — Java | GenAI") to better match the JD role title
   - The "Summary" section to emphasize skills/experience relevant to the JD (keep it concise, max 3 lines)
   - The "Skills" section to ADD technologies mentioned in the JD that the candidate could reasonably claim (based on their experience). Never remove existing skills.
   - Minor keyword adjustments in experience bullets (e.g. adding a synonym the JD uses) but DO NOT change the meaning or metrics.
3. Output ONLY valid JSON matching this exact structure (no markdown, no explanation):

{
  "name": "LOKESH KUMAR R",
  "subtitle": "...",
  "email": "lokeshravi2003@gmail.com",
  "phone": "8072852971",
  "location": "Bangalore, India",
  "summary": "...",
  "experience": [
    {
      "company": "...",
      "location": "...",
      "dates": "...",
      "title": "...",
      "bullets": ["...", "..."]
    }
  ],
  "projects": [
    {
      "name": "...",
      "bullets": ["...", "..."]
    }
  ],
  "skills": {
    "Programming Languages": "...",
    "Web Development": "...",
    "Databases": "...",
    "AI / GenAI": "...",
    "DevOps & Tools": "...",
    "Frameworks/UI Libraries": "..."
  },
  "certificates": ["Google Cloud Essentials, Badge — Aug 2023"],
  "education": {
    "institution": "Amrita Vishwa Vidyapeetham",
    "degree": "Bachelor of Technology in Computer Science and Engineering",
    "dates": "Jul 2020 – Apr 2024"
  }
}

BASE RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}`

  const res = await fetch(LM_STUDIO_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'google/gemma-4-e4b',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 4096,
    }),
  })

  if (!res.ok) throw new Error(`LM Studio error: ${res.status} ${await res.text()}`)

  const data = await res.json()
  const content = data.choices[0].message.content

  // Extract JSON from response (handle markdown code blocks)
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content]
  const jsonStr = jsonMatch[1].trim()
  return JSON.parse(jsonStr) as TailoredResume
}

export interface TailoredResume {
  name: string
  subtitle: string
  email: string
  phone: string
  location: string
  summary: string
  experience: { company: string; location: string; dates: string; title: string; bullets: string[] }[]
  projects: { name: string; bullets: string[] }[]
  skills: Record<string, string>
  certificates: string[]
  education: { institution: string; degree: string; dates: string }
}

// ponytail: HTML template matched to the LaTeX spec in Resume.md — same fonts, colors, spacing
export function renderResumeHTML(r: TailoredResume): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<style>
  @page { size: A4; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: 210mm;
    height: 297mm;
    overflow: hidden;
  }
  body {
    font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
    font-size: 10pt;
    line-height: 0.96;
    color: #222222;
    padding: 0.4in;
  }
  p, li, .skills-row, .cert, .edu-degree { line-height: 1.3; }

  /* Header */
  .header { text-align: center; margin-bottom: 2pt; }
  .header h1 {
    font-size: 20pt;
    font-weight: bold;
    color: #1F3864;
    letter-spacing: 0.5pt;
    margin-bottom: 2pt;
  }
  .header .subtitle { font-size: 10pt; color: #595959; margin-bottom: 2pt; }
  .header .contact { font-size: 9pt; color: #222222; }
  .header .contact a { color: #1155CC; text-decoration: none; }
  .divider { border: none; border-top: 1pt solid #1F3864; margin: 2pt 0 0; }

  /* Section headings: bold navy + rule underneath */
  .section-title {
    font-size: 10.5pt;
    font-weight: bold;
    color: #1F3864;
    border-bottom: 1pt solid #1F3864;
    padding-bottom: 1pt;
    margin: 7pt 0 3pt;
  }

  /* Experience entries */
  .entry-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 0;
  }
  .entry-header .title { font-weight: bold; font-size: 10pt; color: #222222; }
  .entry-header .dates { font-size: 10pt; color: #595959; }
  .entry-sub { font-style: italic; font-size: 9pt; color: #595959; margin: 1pt 0; }

  /* Project titles */
  .project-name { font-weight: bold; font-size: 10pt; color: #222222; margin-bottom: 1pt; }

  /* Bullets */
  ul { padding-left: 13pt; margin: 2pt 0 4pt; list-style-type: disc; }
  li { font-size: 10pt; margin-bottom: 1pt; padding-left: 0; }

  /* Skills */
  .skills-row { font-size: 10pt; margin-bottom: 1pt; }
  .skills-row strong { font-weight: bold; }

  /* Certificates & Education */
  .cert { font-size: 10pt; }
  .edu-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .edu-header .inst { font-weight: bold; font-size: 10pt; color: #222222; }
  .edu-header .dates { font-size: 10pt; color: #595959; }
  .edu-degree { font-size: 10pt; }
</style></head><body>

<div class="header">
  <h1>${esc(r.name)}</h1>
  <div class="subtitle">${esc(r.subtitle)}</div>
  <div class="contact"><a href="mailto:${esc(r.email)}">${esc(r.email)}</a> &bull; <a href="tel:+91${esc(r.phone)}">${esc(r.phone)}</a> &bull; ${esc(r.location)}</div>
</div>
<hr class="divider">

<div class="section-title">Summary</div>
<p style="font-size:10pt; margin-top:2pt;">${esc(r.summary)}</p>

<div class="section-title">Experience</div>
${r.experience.map(e => `
<div class="entry-header"><span class="title">${esc(e.company)}, ${esc(e.location)}</span><span class="dates">${esc(e.dates)}</span></div>
<div class="entry-sub">${esc(e.title)}</div>
<ul>${e.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
`).join('')}

<div class="section-title">Projects</div>
${r.projects.map(p => `
<div class="project-name">${esc(p.name)}</div>
<ul>${p.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
`).join('')}

<div class="section-title">Skills</div>
${Object.entries(r.skills).map(([k, v]) => `<div class="skills-row"><strong>${esc(k)}:</strong> ${esc(v)}</div>`).join('')}

<div class="section-title">Certificates</div>
${r.certificates.map(c => `<div class="cert">${esc(c)}</div>`).join('')}

<div class="section-title">Education</div>
<div class="edu-header"><span class="inst">${esc(r.education.institution)}</span><span class="dates">${esc(r.education.dates)}</span></div>
<div class="edu-degree">${esc(r.education.degree)}</div>

</body></html>`
}
