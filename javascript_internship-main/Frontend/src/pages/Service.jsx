import { Button } from "@/components/ui/button"
import Students from "@/components/Students"
import Users from "@/hooks/Users"

const Service = () => (
  <section className="space-y-6">
    <h1 className="text-3xl font-bold">Service</h1>
    <div className="flex flex-wrap gap-2">
      <Button variant="destructive">Delete</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
    </div>
    <Students name="user" age={20} />
    <Users />
  </section>
)

export default Service
