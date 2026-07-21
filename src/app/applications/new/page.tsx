import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AnimatedList } from '@/components/animated'
import { ApplicationForm } from '@/components/application-form'
import { createApplication } from '@/app/actions'

export default function NewApplicationPage() {
  return (
    <div className="min-h-screen">
      <AnimatedList delay={0}>
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="container mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
                <ChevronLeft className="size-3.5" />
                Back
              </Button>
            </Link>
            <h1 className="text-lg font-semibold">Add Application</h1>
          </div>
        </header>
      </AnimatedList>
      <main className="container mx-auto px-4 sm:px-6 py-8">
        <AnimatedList delay={0.1}>
          <Card className="max-w-2xl">
            <CardContent className="pt-6">
              <ApplicationForm action={createApplication} />
            </CardContent>
          </Card>
        </AnimatedList>
      </main>
    </div>
  )
}
