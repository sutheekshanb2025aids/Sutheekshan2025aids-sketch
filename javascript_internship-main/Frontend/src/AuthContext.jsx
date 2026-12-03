import { useEffect, useMemo, useState } from "react"
import API from "@/services/api"
import AuthContext from "@/auth-context"

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    API.get("/auth/me", { signal: controller.signal })
      .then((response) => setUser(response.data.user))
      .catch((error) => {
        if (!controller.signal.aborted && error.response?.status !== 401) {
          console.error("Could not restore the signed-in session:", error)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  const value = useMemo(() => ({
    user,
    isLoading,
    async login(credentials) {
      const response = await API.post("/auth/login", credentials)
      setUser(response.data.user)
      return response.data.user
    },
    async register(details) {
      const response = await API.post("/auth/register", details)
      setUser(response.data.user)
      return response.data.user
    },
    async logout() {
      await API.post("/auth/logout")
      setUser(null)
    },
  }), [user, isLoading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
