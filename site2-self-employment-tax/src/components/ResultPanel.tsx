interface ResultPanelProps {
  title?: string
  children?: React.ReactNode
  [key: string]: unknown
}

export default function ResultPanel({
  title = "Estimated results",
  children,
}: ResultPanelProps) {
  return (
    <section className="rounded-lg border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-semibold">{title}</h2>

      <div className="mt-4 space-y-3">
        {children ?? (
          <p className="text-muted-foreground">
            Enter your income and expense information to view your estimated
            self-employment tax results.
          </p>
        )}
      </div>
    </section>
  )
}
