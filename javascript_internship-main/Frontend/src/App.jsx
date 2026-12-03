import { Navigate, Route, Routes } from "react-router-dom"
import { useAuth } from "./hooks/useAuth"
import Navbar from "./components/Navbar"
import AuthPage from "./pages/AuthPage"
import About from "./pages/About"
import Contact from "./pages/Contact"
import Home from "./pages/Home"
import ProductDetails from "./pages/ProductDetails"
import Products from "./pages/Products"
import Service from "./pages/Service"
import Tasks from "./pages/Tasks"

function ProtectedTasks() {
  const { isLoading, user } = useAuth()
  if (isLoading) return <p role="status">Checking your session...</p>
  return user ? <Tasks /> : <Navigate to="/login" replace />
}

const App = () => (
  <>
    <Navbar />
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/service" element={<Service />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/tasks" element={<ProtectedTasks />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage register />} />
        <Route path="*" element={<p role="status">Page not found.</p>} />
      </Routes>
    </main>
  </>
)

export default App
