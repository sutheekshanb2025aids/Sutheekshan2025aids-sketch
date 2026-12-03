import { NavLink } from "react-router-dom"
import { useNavigate } from "react-router-dom"
import { useState } from "react"
import { useAuth } from "@/hooks/useAuth"

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/products", label: "Products" },
  { to: "/tasks", label: "Tasks" },
  { to: "/about", label: "About" },
  { to: "/service", label: "Service" },
  { to: "/contact", label: "Contact" },
]

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState("")

  const handleLogout = async () => {
    setLogoutError("")
    try {
      await logout()
      navigate("/login")
    } catch (error) {
      setLogoutError(error.response?.data?.error || "Could not log out. Please try again.")
    }
  }

  return (
    <nav aria-label="Main navigation" className="px-4 pt-3">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 rounded-xl bg-blue-500 p-3 text-white">
        {links.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `rounded-lg px-4 py-2 hover:bg-blue-600 ${isActive ? "bg-blue-700 font-semibold" : ""}`
            }
          >
            {label}
          </NavLink>
        ))}
        {user ? (
          <>
            <span className="px-2 text-sm">{user.name}</span>
            <button type="button" onClick={handleLogout} className="rounded-lg px-4 py-2 hover:bg-blue-600">
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="rounded-lg px-4 py-2 hover:bg-blue-600">Log in</NavLink>
            <NavLink to="/register" className="rounded-lg px-4 py-2 hover:bg-blue-600">Register</NavLink>
          </>
        )}
      </div>
      {logoutError && <p role="alert" className="mx-auto mt-2 max-w-6xl text-sm text-destructive">{logoutError}</p>}
    </nav>
  )
}

export default Navbar
