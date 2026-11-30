import { useState } from "react"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const registerSchema = z.object({
  name: z.string().trim().min(3, "Name must have at least 3 characters"),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Password must contain at least 8 characters"),
})

const initialFormData = { name: "", email: "", password: "" }

const Register = () => {
  const [formData, setFormData] = useState(initialFormData)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setSubmitted(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = registerSchema.safeParse(formData)

    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])))
      setSubmitted(false)
      return
    }

    setErrors({})
    setSubmitted(true)
  }

  return (
    <section className="mx-auto w-full max-w-md space-y-4 p-4 text-left">
      <h2 className="text-xl font-semibold">Register form</h2>
      <form className="space-y-3" onSubmit={handleSubmit} noValidate>
        <div className="space-y-1">
          <Label htmlFor="register-name">Name</Label>
          <Input
            id="register-name"
            type="text"
            name="name"
            autoComplete="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "register-name-error" : undefined}
          />
          {errors.name && <p id="register-name-error" className="text-sm text-destructive">{errors.name}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="register-email">Email</Label>
          <Input
            id="register-email"
            type="email"
            name="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "register-email-error" : undefined}
          />
          {errors.email && <p id="register-email-error" className="text-sm text-destructive">{errors.email}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="register-password">Password</Label>
          <Input
            id="register-password"
            type="password"
            name="password"
            autoComplete="new-password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter a password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "register-password-error" : undefined}
          />
          {errors.password && <p id="register-password-error" className="text-sm text-destructive">{errors.password}</p>}
        </div>
        <Button type="submit">Submit</Button>
        {submitted && <p role="status" className="text-sm text-green-700">Validation successful.</p>}
      </form>
    </section>
  )
}

export default Register
