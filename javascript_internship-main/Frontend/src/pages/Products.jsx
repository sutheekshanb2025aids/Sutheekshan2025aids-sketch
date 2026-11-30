import { useEffect, useState } from "react"
import axios from "axios"
import { Link } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const PRODUCTS_URL = "https://fakestoreapi.com/products"

const Products = () => {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()

    const getProducts = async () => {
      try {
        const response = await axios.get(PRODUCTS_URL, { signal: controller.signal })
        setProducts(response.data)
      } catch (requestError) {
        if (!axios.isCancel(requestError)) {
          setError("Could not load products. Please try again later.")
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    getProducts()
    return () => controller.abort()
  }, [])

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Products</h2>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {isLoading ? (
        <p role="status">Loading products...</p>
      ) : products.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id}>
              <CardHeader>
                <CardTitle>{product.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <img
                  src={product.image}
                  alt={product.title}
                  className="h-40 w-full object-contain"
                  loading="lazy"
                />
                <p className="font-medium">${product.price.toFixed(2)}</p>
                <Link
                  className="inline-flex rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground hover:opacity-80"
                  to={`/products/${product.id}`}
                >
                  View details
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        !error && <p>No products are currently available.</p>
      )}
    </section>
  )
}

export default Products
