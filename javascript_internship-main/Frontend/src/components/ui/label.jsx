import { cn } from "cn"

function Label({ className, ...props }) {
  return (
    <label
      data-slot="label"
      className={cn("flex items-center gap-2 text-sm leading-none font-medium", className)}
      {...props}
    />
  )
}

export { Label }
