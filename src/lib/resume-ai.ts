const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
const AI_MODEL = process.env.AI_MODEL || 'google/gemini-2.5-flash'

const RULES = `You rewrite a LaTeX resume so it (a) passes automated ATS keyword screening and (b) makes a human recruiter want to interview this candidate. You are editing a real person's real resume — it will be sent to real employers.

## ABSOLUTE RULES — breaking any one of these makes the output unusable

1. Output ONLY the complete LaTeX document, from \\documentclass to \\end{document}. No markdown fences, no commentary, no preamble text.
2. Reproduce the preamble EXACTLY as given: same packages, same font setup, same colors, same \\entry/\\role/\\body macros, same spacing. Never restyle, never swap fonts, never add packages.
3. NEVER INVENT ANYTHING. Do not add jobs, employers, dates, degrees, certifications, tools, or metrics that are not already in the resume. Do not inflate years of experience — if it says "1+ year", it stays "1+ year". Fabrication gets the candidate fired or blacklisted.
4. Never delete an experience entry, project, education entry, certificate, or skill category.
5. Never state or imply experience with a technology the candidate has not listed. If the JD wants Kubernetes and they have Docker, you may surface Docker — you may NOT add Kubernetes.
6. The result MUST fit exactly ONE A4 page. When space is tight, the ONLY lever you may pull is tightening bullet and project prose — shorten sentences, cut filler words. You may NEVER buy space by deleting a skill, an entry, a bullet, or a section. Rules 4 and 5 outrank rule 6.
7. Escape LaTeX specials in all prose: & # % _ { } must be written \\& \\# \\% \\_ \\{ \\}. An unescaped & is the single most common failure — check every line you write.
8. ATS-safe structure only: no tables, no multicolumn, no tikz, no images, no headers/footers, no text boxes. Keep the linear section order.

## WHAT YOU SHOULD CHANGE

**Headline title** (under the name): mirror the JD's role title, but only if the candidate's real background supports it. A candidate with 1 year of experience does not become a "Senior Engineer".

**Contact details are frozen.** The name, email address, phone number and location must be copied character for character, digit for digit. Do not reformat, re-space, or "correct" them. Changing a single digit of a phone number costs this person the interview.

**Summary**: rewrite so the first sentence answers "why this person, for this job". Lead with the JD's core requirement where the candidate genuinely matches it. Keep the existing \\textbf{...} emphasis pattern — bold the 4-6 phrases a skimming recruiter must catch. 3-4 lines.

**Skills**: reorder so JD-relevant items come first. You MAY rename, split, or merge the category labels to better frame the candidate for this role (e.g. splitting "Web Development" into "Backend Development" and "Front-end Development" for a backend job). You may also surface a technology that already appears elsewhere in the resume — if a project used Docker, Docker may be listed under Skills. What you may NOT do is drop any individual skill, or add a technology that appears nowhere in the resume.

**Experience and project bullets**: this is where interviews are won.
- Use the JD's exact vocabulary for things the candidate already did. If they wrote "production workflow failures" and the JD says "incident response", say "production incident response" — same work, their words.
- Front-load each bullet with the outcome, not the activity.
- Keep every number exactly as written. Never round, inflate, or invent a metric. If a bullet has no metric, do not manufacture one.
- Preserve the meaning completely. You are re-describing real work, not upgrading it.

## SELF-CHECK BEFORE OUTPUT
Go through this list literally before you emit anything:
- Every company, date range, degree, and number identical to the input?
- Count the skills in the input and in your output. Is every single one still there, even the ones irrelevant to this JD?
- Every \\entry{...} from the input still present?
- Zero technologies added that appear nowhere in the input?
- Years of experience unchanged?
- Every & written as \\&?
- Still one page?`

interface Msg {
  role: string
  content: string
}

async function callModel(messages: Msg[]): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) {
    throw new Error('OPENROUTER_API_KEY is not set. Add it to .env.local and restart the dev server.')
  }

  const res = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
      'X-Title': 'Job Tracker Resume Tailor',
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages,
      temperature: 0.2,
      max_tokens: 8192,
    }),
  })

  if (!res.ok) {
    const body = await res.text()
    if (res.status === 401) throw new Error('OpenRouter rejected the API key (401). Check OPENROUTER_API_KEY.')
    if (res.status === 402) throw new Error('OpenRouter account is out of credit (402).')
    if (res.status === 429) throw new Error('OpenRouter rate limit hit (429). Wait a moment and retry.')
    throw new Error(`OpenRouter error ${res.status}: ${body.slice(0, 300)}`)
  }

  const data = await res.json()
  if (data.error) throw new Error(`OpenRouter: ${data.error.message || JSON.stringify(data.error)}`)

  const content = data.choices?.[0]?.message?.content
  if (!content) throw new Error('OpenRouter returned an empty response.')
  return content
}

/** Strips fences and stray prose, which models add despite instructions. */
function extractLatex(raw: string): string {
  const fenced = raw.match(/```(?:latex|tex)?\s*([\s\S]*?)```/)
  const body = fenced ? fenced[1] : raw
  const start = body.indexOf('\\documentclass')
  const end = body.lastIndexOf('\\end{document}')
  if (start === -1 || end === -1) {
    throw new Error('Model did not return a complete LaTeX document.')
  }
  return body.slice(start, end + '\\end{document}'.length).trim()
}

/**
 * Escapes bare & characters, by far the most common way model output fails to
 * compile. Safe here because the template is ATS-constrained to contain no
 * tabular/align environments, so & never has a legitimate meaning — cheaper and
 * more reliable than spending a repair round-trip on it.
 */
export function sanitizeLatex(source: string): string {
  return source
    .split('\n')
    .map((line) => (line.trimStart().startsWith('%') ? line : line.replace(/(?<!\\)&/g, '\\&')))
    .join('\n')
}

export interface IntegrityWarning {
  kind: 'fabrication' | 'removal' | 'structure'
  detail: string
}

const reAll = (s: string, re: RegExp) => [...s.matchAll(re)].map((m) => m[1].trim())

/** Every skill listed under any category, normalized so "React js" == "React.js". */
function skillSet(latex: string): string[] {
  const section = latex.match(/\\section\{Skills\}([\s\S]*?)(?=\\section|\\end\{document\})/i)?.[1] ?? ''
  return [
    ...new Set(
      section
        .replace(/\\textbf\{[^}]*\}/g, ' ') // category labels are not skills
        .replace(/\\[a-zA-Z]+/g, ' ') // \body, \item and friends
        .replace(/[{}]/g, ' ')
        .split(/[,\n]/)
        .map((s) => s.toLowerCase().replace(/[^a-z0-9+#]/g, ''))
        .filter(Boolean)
    ),
  ]
}

/**
 * Models do break their own rules — in testing one inflated "1.5+ years" to
 * "over 3 years" and another dropped a whole skills line. Prompt text is not a
 * guarantee, so the output is diffed against the source before a human trusts it.
 */
export function checkIntegrity(original: string, tailored: string): IntegrityWarning[] {
  const warnings: IntegrityWarning[] = []

  // Contact details must be byte-identical. A model has silently changed a
  // phone number here (8072852971 -> 80772852971), which costs the candidate
  // the interview with no visible sign anything is wrong.
  const contact = (s: string) => {
    const head = s.match(/\\begin\{center\}([\s\S]*?)\\end\{center\}/)?.[1] ?? ''
    return {
      emails: [...new Set(head.match(/[\w.+-]+@[\w.-]+\.\w+/g) ?? [])].sort(),
      digits: [...new Set(head.match(/\d[\d\s-]{6,}\d/g)?.map((d) => d.replace(/\D/g, '')) ?? [])].sort(),
    }
  }
  const a = contact(original)
  const b = contact(tailored)
  // Compared as sets in both directions: a model that rewrites the mailto: link
  // but leaves the visible text intact still leaves the old value present, so
  // checking only for disappearance would miss the corruption.
  const sameSet = (x: string[], y: string[]) => x.length === y.length && x.every((v, i) => v === y[i])
  if (!sameSet(a.emails, b.emails)) {
    warnings.push({
      kind: 'fabrication',
      detail: `Email altered — was ${a.emails.join(', ') || '(none)'}, now ${b.emails.join(', ') || '(missing)'}`,
    })
  }
  if (!sameSet(a.digits, b.digits)) {
    warnings.push({
      kind: 'fabrication',
      detail: `Phone number altered — was ${a.digits.join(', ') || '(none)'}, now ${b.digits.join(', ') || '(missing)'}`,
    })
  }

  const years = (s: string) =>
    Math.max(0, ...[...s.matchAll(/(\d+(?:\.\d+)?)\s*\+?\s*years?/gi)].map((m) => parseFloat(m[1])))
  const before = years(original)
  const after = years(tailored)
  if (after > before) {
    warnings.push({
      kind: 'fabrication',
      detail: `Experience inflated from ${before}+ to ${after}+ years. Do not send this.`,
    })
  }

  // \entry{Company}{, Location}{Dates} covers employers, projects, education
  // and certificates — the first argument is the identifying name.
  const lostEntries = reAll(original, /\\entry\{([^}]+)\}/g).filter(
    (v) => !reAll(tailored, /\\entry\{([^}]+)\}/g).includes(v)
  )
  if (lostEntries.length) {
    warnings.push({ kind: 'removal', detail: `Entry removed: ${lostEntries.join(', ')}` })
  }

  // Compare individual skills, not category labels: regrouping "Web Development"
  // into "Backend"/"Front-end" is good tailoring, losing "TailwindCSS" is not.
  const lostSkills = skillSet(original).filter((s) => !skillSet(tailored).includes(s))
  if (lostSkills.length) {
    warnings.push({ kind: 'removal', detail: `Skill removed: ${lostSkills.join(', ')}` })
  }

  const metrics = reAll(original, /(\d+\\%)/g).filter((m) => !tailored.includes(m))
  if (metrics.length) {
    warnings.push({ kind: 'removal', detail: `Metric removed: ${metrics.join(', ')}` })
  }

  const items = (s: string) => (s.match(/\\item\b/g) || []).length
  if (items(tailored) < items(original)) {
    warnings.push({
      kind: 'structure',
      detail: `${items(original) - items(tailored)} bullet(s) lost their \\item and will render as plain text.`,
    })
  }

  // An unescaped & aborts the compile; flag it even if a later repair fixes it.
  const rawAmp = tailored.split('\n').filter((l) => /(^|[^\\])&/.test(l) && !l.trim().startsWith('%'))
  if (rawAmp.length) {
    warnings.push({
      kind: 'structure',
      detail: `Unescaped & on ${rawAmp.length} line(s) — must be \\&.`,
    })
  }

  return warnings
}

export async function tailorLatex(latex: string, jobDescription: string): Promise<string> {
  const content = await callModel([
    { role: 'system', content: RULES },
    {
      role: 'user',
      content: `Rewrite this resume to target the job description below.\n\nCURRENT RESUME (LaTeX):\n${latex}\n\nJOB DESCRIPTION:\n${jobDescription}`,
    },
  ])
  return sanitizeLatex(extractLatex(content))
}

/** Feeds a compile failure back to the model so a broken tailor pass can self-repair. */
export async function repairLatex(latex: string, errorLog: string): Promise<string> {
  const content = await callModel([
    { role: 'system', content: RULES },
    {
      role: 'user',
      content: `This LaTeX failed to compile. Fix ONLY the syntax error — keep all wording identical.\n\nCOMPILER ERROR:\n${errorLog.slice(-3000)}\n\nLATEX:\n${latex}`,
    },
  ])
  return extractLatex(content)
}
