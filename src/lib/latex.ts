import { execFile } from 'child_process'
import { promisify } from 'util'
import fs from 'fs/promises'
import os from 'os'
import path from 'path'

const execFileAsync = promisify(execFile)

// Scoop/winget put tectonic on PATH, but the Next dev server may have been
// started before install — TECTONIC_PATH lets you point at it without a restart.
const TECTONIC = process.env.TECTONIC_PATH || 'tectonic'

const COMPILE_TIMEOUT_MS = 60_000

export interface CompileResult {
  ok: boolean
  pdf?: Buffer
  log: string
  pages?: number
}

/**
 * Compiles LaTeX to PDF in a throwaway temp dir.
 * ponytail: tectonic runs without shell-escape, so \write18 is already
 * disabled — no sanitizer here. Revisit if this ever serves untrusted users.
 */
export async function compileLatex(source: string): Promise<CompileResult> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'resume-tex-'))
  const texPath = path.join(dir, 'main.tex')
  const pdfPath = path.join(dir, 'main.pdf')

  try {
    await fs.writeFile(texPath, source, 'utf-8')

    let log = ''
    try {
      // --print surfaces the TeX engine's own output, which carries the
      // authoritative "Output written on ... (N pages)" line.
      const { stdout, stderr } = await execFileAsync(
        TECTONIC,
        ['-X', 'compile', 'main.tex', '--outfmt', 'pdf', '--print'],
        { cwd: dir, timeout: COMPILE_TIMEOUT_MS, maxBuffer: 10 * 1024 * 1024 }
      )
      log = `${stdout}\n${stderr}`.trim()
    } catch (e: any) {
      if (e.code === 'ENOENT') {
        return {
          ok: false,
          log: `Tectonic not found. Install it with:\n\n    scoop install tectonic\n\nOr set TECTONIC_PATH to the full path of tectonic.exe.`,
        }
      }
      return {
        ok: false,
        log: `${e.stdout || ''}\n${e.stderr || e.message}`.trim(),
      }
    }

    const pdf = await fs.readFile(pdfPath)
    return { ok: true, pdf, log, pages: parsePageCount(log) }
  } catch (e: any) {
    return { ok: false, log: e.message || 'Compile failed' }
  } finally {
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {})
  }
}

/**
 * Page count from the TeX engine's own report. Counting "/Type /Page" in the
 * PDF bytes looks simpler but returns 0 whenever the page tree lands in a
 * compressed object stream, which silently reads as "1 page".
 */
export function parsePageCount(log: string): number | undefined {
  const m = log.match(/Output written on .*?\((\d+)\s+pages?/)
  return m ? Number(m[1]) : undefined
}
