import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const AuthPage = ({ register = false }) => {
  const { user, login, register: createAccount } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (user) return <Navigate to="/tasks" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError("")
    setIsSubmitting(true)
    try {
      if (register) await createAccount({ name, email, password })
      else await login({ email, password })
      navigate("/tasks", { replace: true })
    } catch (requestError) {
      setError(
        requestError.response?.data?.error
          || requestError.response?.data?.message
          || "Unable to authenticate. Please try again.",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-md space-y-5 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">{register ? "Create your account" : "Log in"}</h1>
        <p className="text-sm text-muted-foreground">
          {register ? "Register to create and manage your tasks." : "Log in to view and manage your tasks."}
        </p>
      </header>

      {error && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm">{error}</p>}

      <form className="space-y-4" onSubmit={handleSubmit}>
        {register && (
          <div className="space-y-1">
            <Label htmlFor="auth-name">Name</Label>
            <Input id="auth-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} />
          </div>
        )}
        <div className="space-y-1">
          <Label htmlFor="auth-email">Email</Label>
          <Input id="auth-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="auth-password">Password</Label>
          <Input
            id="auth-password"
            type="password"
            autoComplete={register ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={register ? 8 : 1}
            maxLength={72}
          />
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Please wait..." : register ? "Register" : "Log in"}
        </Button>
      </form>

      <p className="text-sm text-muted-foreground">
        {register ? "Already have an account? " : "Need an account? "}
        <Link className="font-medium text-foreground underline" to={register ? "/login" : "/register"}>
          {register ? "Log in" : "Register"}
        </Link>
      </p>
    </section>
  )
}

export default AuthPage
