import { cn } from "cn"

function Card({ className, ...props }) {
  return (
    <div
      data-slot="card"
      className={cn("flex flex-col gap-4 overflow-hidden rounded-xl border bg-card p-4 text-card-foreground", className)}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }) {
  return <div data-slot="card-header" className={cn("space-y-1", className)} {...props} />
}

function CardTitle({ className, ...props }) {
  return <h3 data-slot="card-title" className={cn("font-semibold leading-tight", className)} {...props} />
}

function CardContent({ className, ...props }) {
  return <div data-slot="card-content" className={cn("space-y-3", className)} {...props} />
}

export { Card, CardHeader, CardTitle, CardContent }
