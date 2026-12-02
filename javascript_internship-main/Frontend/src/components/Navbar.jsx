import { NavLink } from "react-router-dom"

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/products", label: "Products" },
  { to: "/tasks", label: "Tasks" },
  { to: "/about", label: "About" },
  { to: "/service", label: "Service" },
  { to: "/contact", label: "Contact" },
]

const Navbar = () => (
  <nav aria-label="Main navigation" className="px-4 pt-3">
    <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-2 rounded-xl bg-blue-500 p-3 text-white">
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
    </div>
  </nav>
)

export default Navbar
