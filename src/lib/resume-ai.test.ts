// Run: node src/lib/resume-ai.test.ts   (Node 22+ strips types natively)
// Imports the real checkIntegrity so the test cannot drift from the implementation.
import assert from 'assert'
import { checkIntegrity, sanitizeLatex } from './resume-ai.ts'

const kinds = (ws: { kind: string }[]) => ws.map((w) => w.kind).sort()

// Real failure #1: a model rewrote "1.5+ years" as "over 3 years".
assert.deepStrictEqual(
  kinds(checkIntegrity('Engineer with 1.5+ years of experience.', 'Engineer with over 3 years of experience.')),
  ['fabrication']
)
// Shortening is not fabrication.
assert.deepStrictEqual(checkIntegrity('with 3 years', 'with 1.5+ years'), [])

// Real failure #2: a whole skills line was dropped, losing LLMs/RAG.
const skills = (body: string) => `\\section{Skills}\n\\body{${body}}\n\\section{Education}`
assert.deepStrictEqual(
  kinds(
    checkIntegrity(
      skills('\\textbf{AI / GenAI:} LLMs, RAG Pipelines\\\\\n\\textbf{Databases:} MySQL'),
      skills('\\textbf{Cloud:} AWS\\\\\n\\textbf{Databases:} MySQL')
    )
  ),
  ['removal']
)
// Regrouping categories while keeping every skill is good tailoring, not a loss.
assert.deepStrictEqual(
  checkIntegrity(
    skills('\\textbf{Web Development:} React js, Spring Boot\\\\\n\\textbf{UI Libraries:} TailwindCSS'),
    skills('\\textbf{Backend:} Spring Boot\\\\\n\\textbf{Front-end:} React.js, TailwindCSS')
  ),
  []
)
// Adding a skill is fine.
assert.deepStrictEqual(
  checkIntegrity(skills('\\textbf{Databases:} MySQL'), skills('\\textbf{Databases:} MySQL, Redis')),
  []
)

// Entries (employers, projects, education, certificates) must survive.
assert.deepStrictEqual(
  kinds(checkIntegrity('\\entry{Thomson Reuters}{, Bengaluru}{2024}', '\\entry{Acme}{, Remote}{2024}')),
  ['removal']
)

// Metrics must survive verbatim.
assert.deepStrictEqual(
  kinds(checkIntegrity('Resolved 20\\% of cases', 'Resolved many cases')),
  ['removal']
)

// Real failure #3: a dropped \item silently degrades a bullet to body text.
assert.deepStrictEqual(kinds(checkIntegrity('\\item one\n\\item two', '\\item one\n\\textbf{two}')), ['structure'])

// Real failure #4: an unescaped & aborts the compile.
assert.deepStrictEqual(kinds(checkIntegrity('Microservices and Cloud', 'Microservices & Cloud')), ['structure'])
assert.deepStrictEqual(checkIntegrity('Microservices and Cloud', 'Microservices \\& Cloud'), [])

// A faithful tailor produces no warnings at all.
const base = '\\entry{TR}{, Bengaluru}{2024}\n\\item Cut latency by 20\\% here\n\\textbf{Databases:} MySQL'
const good = '\\entry{TR}{, Bengaluru}{2024}\n\\item Cut latency by 20\\% in REST services\n\\textbf{Databases:} MySQL, Redis'
assert.deepStrictEqual(checkIntegrity(base, good), [])

// Real failure #5: a model silently added a digit to the phone number.
const head = (contact: string) => `\\begin{center}\n${contact}\n\\end{center}\n\\section{Skills}\n\\body{x}`
const realContact = '\\href{mailto:lokeshravi2003@gmail.com}{lokeshravi2003@gmail.com} \\textbullet\\ \\href{tel:+918072852971}{8072852971} \\textbullet\\ Bangalore'
assert.deepStrictEqual(
  kinds(checkIntegrity(head(realContact), head(realContact.replace('{8072852971}', '{80772852971}')))),
  ['fabrication']
)
assert.deepStrictEqual(
  kinds(checkIntegrity(head(realContact), head(realContact.replaceAll('lokeshravi2003@', 'lokeshravi203@')))),
  ['fabrication']
)
// Changing only the mailto: link and leaving the visible text must still warn.
assert.deepStrictEqual(
  kinds(checkIntegrity(head(realContact), head(realContact.replace('mailto:lokeshravi2003@', 'mailto:evil@')))),
  ['fabrication']
)
// Changing only the job title is allowed and must not warn.
assert.deepStrictEqual(checkIntegrity(head(realContact), head(realContact)), [])

// sanitizeLatex fixes the most common compile failure without a repair round-trip.
assert.strictEqual(sanitizeLatex('Tools & Version Control'), 'Tools \\& Version Control')
assert.strictEqual(sanitizeLatex('Already \\& escaped'), 'Already \\& escaped')
assert.strictEqual(sanitizeLatex('% a comment & untouched'), '% a comment & untouched')
assert.strictEqual(sanitizeLatex('a & b & c'), 'a \\& b \\& c')
// Sanitized output must then pass the integrity check clean.
assert.deepStrictEqual(checkIntegrity('R and D', sanitizeLatex('R & D')), [])

console.log('resume-ai integrity checks: all passed')
