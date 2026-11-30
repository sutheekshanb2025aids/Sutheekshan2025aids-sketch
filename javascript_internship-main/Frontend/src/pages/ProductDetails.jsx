import { useEffect, useState } from "react"
import axios from "axios"
import { useParams } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const ProductDetails = () => {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()

    const getProduct = async () => {
      setIsLoading(true)
      setError("")
      setProduct(null)

      try {
        const response = await axios.get(`https://fakestoreapi.com/products/${id}`, {
          signal: controller.signal,
        })
        setProduct(response.data)
      } catch (requestError) {
        if (!axios.isCancel(requestError)) {
          setError("Could not load this product. Please try again later.")
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    getProduct()
    return () => controller.abort()
  }, [id])

  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-bold">Product details</h1>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {isLoading ? (
        <p role="status">Loading product...</p>
      ) : product ? (
        <Card className="mx-auto max-w-3xl sm:p-6">
          <CardHeader>
            <CardTitle className="text-2xl">{product.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <img src={product.image} alt={product.title} className="h-72 w-full object-contain" />
            <p className="text-xl font-semibold">${product.price.toFixed(2)}</p>
            <p>{product.description}</p>
          </CardContent>
        </Card>
      ) : (
        !error && <p>Product not found.</p>
      )}
    </section>
  )
}

export default ProductDetails
