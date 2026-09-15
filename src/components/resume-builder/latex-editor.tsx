'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import {
  ChevronLeft,
  Play,
  Download,
  Sparkles,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  FileText,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error'

interface LatexEditorProps {
  resumeId: string
  initialLatex: string
  initialName: string
}

export function LatexEditor({ resumeId, initialLatex, initialName }: LatexEditorProps) {
  const [latex, setLatex] = useState(initialLatex)
  const [name, setName] = useState(initialName)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved')

  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [isCompiling, setIsCompiling] = useState(false)
  const [compileLog, setCompileLog] = useState('')
  const [pageCount, setPageCount] = useState<number | null>(null)
  const [showLog, setShowLog] = useState(false)

  const [jd, setJd] = useState('')
  const [showJd, setShowJd] = useState(false)
  const [isTailoring, setIsTailoring] = useState(false)
  const [tailorNote, setTailorNote] = useState('')
  const [warnings, setWarnings] = useState<{ kind: string; detail: string }[]>([])
  const [preTailor, setPreTailor] = useState<string | null>(null)

  const saveTimeout = useRef<NodeJS.Timeout | null>(null)
  const isFirstRender = useRef(true)
  const pdfUrlRef = useRef<string | null>(null)

  const persist = useCallback(
    async (currentLatex: string, currentName: string) => {
      setSaveStatus('saving')
      try {
        const res = await fetch(`/api/resumes/${resumeId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: currentName, data: { latex: currentLatex } }),
        })
        if (!res.ok) throw new Error('save failed')
        setSaveStatus('saved')
      } catch {
        setSaveStatus('error')
      }
    },
    [resumeId]
  )

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    setSaveStatus('unsaved')
    if (saveTimeout.current) clearTimeout(saveTimeout.current)
    saveTimeout.current = setTimeout(() => persist(latex, name), 800)
    return () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current)
    }
  }, [latex, name, persist])

  // Revoke the previous blob URL whenever it's replaced, and on unmount.
  useEffect(() => {
    pdfUrlRef.current = pdfUrl
  }, [pdfUrl])
  useEffect(() => {
    return () => {
      if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current)
    }
  }, [])

  const compile = useCallback(
    async (sourceOverride?: string) => {
      setIsCompiling(true)
      setCompileLog('')
      try {
        const res = await fetch(`/api/resumes/${resumeId}/compile`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ latex: sourceOverride ?? latex }),
        })

        if (!res.ok) {
          const { log } = await res.json().catch(() => ({ log: 'Compile failed' }))
          setCompileLog(log || 'Compile failed')
          setShowLog(true)
          setPageCount(null)
          return false
        }

        const blob = await res.blob()
        setPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev)
          return URL.createObjectURL(blob)
        })
        setPageCount(Number(res.headers.get('X-Page-Count')) || 1)
        setShowLog(false)
        return true
      } catch (e: any) {
        setCompileLog(e.message || 'Compile failed')
        setShowLog(true)
        return false
      } finally {
        setIsCompiling(false)
      }
    },
    [latex, resumeId]
  )

  // Compile once on open so the preview isn't empty.
  useEffect(() => {
    compile(initialLatex)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const tailor = async () => {
    if (!jd.trim()) return
    setIsTailoring(true)
    setTailorNote('')
    setWarnings([])
    const before = latex
    try {
      const res = await fetch(`/api/resumes/${resumeId}/tailor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latex, jobDescription: jd }),
      })
      const data = await res.json()

      if (!res.ok) {
        setTailorNote(data.error || 'Tailoring failed')
        return
      }

      setPreTailor(before)
      setLatex(data.latex)
      setWarnings(data.warnings || [])
      await compile(data.latex)

      setTailorNote(
        data.compiles
          ? data.repaired
            ? 'Tailored — model output needed one repair pass.'
            : 'Tailored and compiled.'
          : 'Tailored, but it still does not compile. Check the log.'
      )
      if (data.compiles && !(data.warnings || []).length) setShowJd(false)
    } catch (e: any) {
      setTailorNote(e.message || 'Tailoring failed')
    } finally {
      setIsTailoring(false)
    }
  }

  const download = () => {
    if (!pdfUrl) return
    const a = document.createElement('a')
    a.href = pdfUrl
    a.download = `${name.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  // Ctrl/Cmd+S compiles, like Overleaf.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault()
      compile()
    }
  }

  const saveLabel = { saved: 'Saved', saving: 'Saving…', unsaved: 'Unsaved', error: 'Save failed' }[saveStatus]

  return (
    <div className="flex flex-col h-screen bg-background" onKeyDown={onKeyDown}>
      {/* Toolbar */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm shrink-0">
        <div className="px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Link href="/resumes">
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground -ml-2">
                <ChevronLeft className="size-4" />
                <span className="hidden sm:inline">Resumes</span>
              </Button>
            </Link>
            <div className="h-4 w-px bg-border/60" />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-transparent text-sm font-semibold outline-none focus:bg-secondary/50 rounded px-1.5 py-1 min-w-0 max-w-[220px]"
            />
            <span className="text-[11px] text-muted-foreground hidden sm:inline">{saveLabel}</span>
          </div>

          <div className="flex items-center gap-2">
            {pageCount !== null && pageCount > 1 && (
              <span className="hidden sm:flex items-center gap-1 text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded">
                <AlertTriangle className="size-3" />
                {pageCount} pages
              </span>
            )}
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setShowJd((v) => !v)}
            >
              <Sparkles className="size-3.5 text-violet-400" />
              <span className="hidden sm:inline">Tailor to JD</span>
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => compile()} disabled={isCompiling}>
              {isCompiling ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3.5" />}
              <span className="hidden sm:inline">Compile</span>
            </Button>
            <Button size="sm" className="gap-1.5" onClick={download} disabled={!pdfUrl}>
              <Download className="size-3.5" />
              <span className="hidden sm:inline">PDF</span>
            </Button>
          </div>
        </div>

        {/* JD panel */}
        {showJd && (
          <div className="border-t border-border/50 px-4 py-3 bg-card/30 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">
                Paste the job description — the model rewrites your LaTeX to match it.
              </label>
              <button onClick={() => setShowJd(false)} className="text-muted-foreground hover:text-foreground">
                <X className="size-3.5" />
              </button>
            </div>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste job description here…"
              className="w-full h-28 bg-secondary/40 border border-border/60 rounded-lg p-3 text-xs font-mono outline-none focus:border-primary/50 resize-none"
            />
            <div className="flex items-center gap-3">
              <Button size="sm" onClick={tailor} disabled={isTailoring || !jd.trim()} className="gap-1.5">
                {isTailoring ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
                {isTailoring ? 'Tailoring…' : 'Tailor resume'}
              </Button>
              {tailorNote && <span className="text-[11px] text-muted-foreground">{tailorNote}</span>}
            </div>
          </div>
        )}
      </header>

      {/* Integrity warnings — the model does break its own rules, so these must not be subtle. */}
      {warnings.length > 0 && (
        <div className="shrink-0 border-b border-red-500/30 bg-red-500/10 px-4 py-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="size-4 text-red-400 mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-xs font-semibold text-red-300">
                The AI changed things it was told not to — review before sending this anywhere.
              </p>
              <ul className="space-y-1">
                {warnings.map((w, i) => (
                  <li key={i} className="text-[11px] text-red-200/90 flex gap-1.5">
                    <span className="uppercase tracking-wider text-[9px] font-bold bg-red-500/20 px-1.5 py-0.5 rounded shrink-0 h-fit">
                      {w.kind}
                    </span>
                    <span>{w.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {preTailor && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs border-red-500/40 hover:bg-red-500/20"
                  onClick={() => {
                    setLatex(preTailor)
                    setWarnings([])
                    setTailorNote('Reverted to the version before tailoring.')
                    compile(preTailor)
                  }}
                >
                  Revert
                </Button>
              )}
              <button
                onClick={() => setWarnings([])}
                className="text-red-300/70 hover:text-red-200"
                title="Dismiss"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Split panes */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Editor */}
        <div className="lg:w-1/2 flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-border/50">
          <div className="px-3 py-1.5 border-b border-border/40 flex items-center gap-1.5 text-[11px] text-muted-foreground shrink-0">
            <FileText className="size-3" />
            main.tex
            <span className="ml-auto hidden sm:inline">Ctrl+S to compile</span>
          </div>
          <textarea
            value={latex}
            onChange={(e) => setLatex(e.target.value)}
            spellCheck={false}
            className="flex-1 w-full bg-[#0d0d0f] text-slate-200 font-mono text-[12px] leading-relaxed p-4 outline-none resize-none"
          />
        </div>

        {/* Preview */}
        <div className="lg:w-1/2 flex flex-col min-h-0 bg-secondary/20">
          <div className="px-3 py-1.5 border-b border-border/40 flex items-center gap-1.5 text-[11px] text-muted-foreground shrink-0">
            Preview
            {pageCount !== null && (
              <span className="ml-auto flex items-center gap-1">
                {pageCount === 1 ? (
                  <>
                    <CheckCircle2 className="size-3 text-emerald-400" />1 page
                  </>
                ) : (
                  <>
                    <AlertTriangle className="size-3 text-amber-400" />
                    {pageCount} pages
                  </>
                )}
              </span>
            )}
          </div>

          <div className="flex-1 min-h-0 relative">
            {pdfUrl ? (
              <iframe src={pdfUrl} className="w-full h-full" title="Resume preview" />
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                {isCompiling ? 'Compiling…' : 'Compile to see a preview'}
              </div>
            )}
            {isCompiling && pdfUrl && (
              <div className="absolute top-2 right-2 bg-card border border-border rounded px-2 py-1 text-[11px] flex items-center gap-1.5">
                <Loader2 className="size-3 animate-spin" />
                Compiling
              </div>
            )}
          </div>

          {/* Compile log */}
          {compileLog && (
            <div className="border-t border-border/50 shrink-0 max-h-56 flex flex-col">
              <button
                onClick={() => setShowLog((v) => !v)}
                className="px-3 py-1.5 flex items-center gap-1.5 text-[11px] text-red-400 hover:bg-secondary/40 shrink-0"
              >
                <AlertTriangle className="size-3" />
                Compile errors
                <span className="ml-auto text-muted-foreground">{showLog ? 'hide' : 'show'}</span>
              </button>
              {showLog && (
                <pre className="px-3 pb-3 text-[11px] font-mono text-red-300/90 whitespace-pre-wrap overflow-auto">
                  {compileLog}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
