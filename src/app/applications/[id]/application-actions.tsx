'use client'

import { useState, useTransition } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronLeft } from 'lucide-react'
import { deleteApplication, updateApplication } from '@/app/actions'
import { ApplicationForm } from '@/components/application-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

interface Props {
  id: string
  company: string
  app: any
}

export function ApplicationActions({ id, company, app }: Props) {
  const [editing, setEditing] = useState(false)
  const [deleting, startDelete] = useTransition()

  if (editing) {
    return (
      <AnimatePresence>
        <motion.div
          className="fixed inset-0 bg-background z-50 overflow-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
            <div className="container mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)} className="gap-1.5 text-muted-foreground hover:text-foreground">
                <ChevronLeft className="size-3.5" />
                Cancel
              </Button>
              <h1 className="text-lg font-semibold">Edit Application</h1>
            </div>
          </header>
          <main className="container mx-auto px-4 sm:px-6 py-8">
            <Card className="max-w-2xl">
              <CardContent className="pt-6">
                <ApplicationForm
                  action={async (formData) => {
                    await updateApplication(id, formData)
                  }}
                  defaultValues={{
                    ...app,
                    applied_at: app.appliedAt?.split('T')[0],
                    salary_min: app.salaryMin,
                    salary_max: app.salaryMax,
                    resume_version: app.resumeVersion,
                  }}
                />
              </CardContent>
            </Card>
          </main>
        </motion.div>
      </AnimatePresence>
    )
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setEditing(true)} className="border-border text-muted-foreground hover:text-foreground">
        Edit
      </Button>
      <Dialog>
        <DialogTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium h-8 px-3 bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 cursor-pointer transition-colors">
          Delete
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete application?</DialogTitle>
            <DialogDescription>
              This will permanently delete your {company} application.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={() => {
                startDelete(async () => {
                  await deleteApplication(id)
                })
              }}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
