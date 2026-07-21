'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'motion/react'
import { ChevronLeft } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createApplicationFromResume } from '@/app/actions'

export default function ResumePage() {
  const [company, setCompany] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [jobUrl, setJobUrl] = useState('')
  const [jd, setJd] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')
  const [generated, setGenerated] = useState(false)
  const [resumeFilename, setResumeFilename] = useState('')

  async function generate() {
    if (!jd.trim() || !company.trim()) return
    setLoading(true)
    setGenerated(false)
    setStatus('Tailoring resume with AI...')

    try {
      const res = await fetch('/api/resume/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription: jd, companyName: company }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Generation failed' }))
        throw new Error(err.error || `Error ${res.status}`)
      }

      const filename = res.headers.get('Content-Disposition')?.match(/filename="(.+)"/)?.[1] || 'resume.pdf'
      setResumeFilename(filename)

      const savedPath = res.headers.get('X-Saved-Path')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)

      setGenerated(true)
      setStatus(`Resume downloaded! Saved to: ${savedPath || 'Resume/generated/'}`)
    } catch (e: any) {
      setStatus(`Error: ${e.message}`)
    } finally {
      setLoading(false)
    }
  }

  async function saveAsApplied() {
    if (!company.trim() || !jobTitle.trim()) return
    setSaving(true)
    try {
      await createApplicationFromResume({
        company: company.trim(),
        title: jobTitle.trim(),
        url: jobUrl.trim() || undefined,
        resumeVersion: resumeFilename || undefined,
      })
      setStatus('Application saved to tracker! Redirecting...')
      setTimeout(() => { window.location.href = '/dashboard' }, 1000)
    } catch (e: any) {
      setStatus(`Error saving application: ${e.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen">
      <motion.header
        className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="container mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
              <ChevronLeft className="size-3.5" />
              Back
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">Tailored Resume Generator</h1>
        </div>
      </motion.header>

      <main className="container mx-auto px-4 sm:px-6 py-8 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company" className="text-sm text-muted-foreground">Company Name *</Label>
                  <Input
                    id="company"
                    placeholder="e.g. Google"
                    value={company}
                    onChange={e => setCompany(e.target.value)}
                    className="h-10 bg-secondary border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jobTitle" className="text-sm text-muted-foreground">Job Title *</Label>
                  <Input
                    id="jobTitle"
                    placeholder="e.g. Backend Engineer"
                    value={jobTitle}
                    onChange={e => setJobTitle(e.target.value)}
                    className="h-10 bg-secondary border-border"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="jobUrl" className="text-sm text-muted-foreground">Job Posting URL</Label>
                <Input
                  id="jobUrl"
                  type="url"
                  placeholder="https://..."
                  value={jobUrl}
                  onChange={e => setJobUrl(e.target.value)}
                  className="h-10 bg-secondary border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jd" className="text-sm text-muted-foreground">Job Description *</Label>
                <Textarea
                  id="jd"
                  rows={12}
                  placeholder="Paste the full job description here..."
                  value={jd}
                  onChange={e => setJd(e.target.value)}
                  className="bg-secondary border-border"
                />
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={generate}
                  disabled={loading || !jd.trim() || !company.trim()}
                  className="h-10 flex-1"
                >
                  {loading ? 'Generating...' : 'Generate Tailored Resume'}
                </Button>

                {generated && (
                  <motion.div
                    className="flex-1"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Button
                      onClick={saveAsApplied}
                      disabled={saving || !jobTitle.trim()}
                      variant="outline"
                      className="h-10 w-full border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                    >
                      {saving ? 'Saving...' : 'Save as Applied'}
                    </Button>
                  </motion.div>
                )}
              </div>

              {status && (
                <motion.p
                  className={`text-sm ${status.startsWith('Error') ? 'text-red-400' : 'text-emerald-400'}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {status}
                </motion.p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}
