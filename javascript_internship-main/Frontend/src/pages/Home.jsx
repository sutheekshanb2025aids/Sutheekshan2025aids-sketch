import Products from "./Products"

const Home = () => (
  <div className="space-y-6">
    <header className="space-y-2 text-center">
      <h1 className="text-3xl font-bold">Welcome</h1>
      <p className="text-muted-foreground">Browse the product catalog.</p>
    </header>
    <Products />
  </div>
)

export default Home
