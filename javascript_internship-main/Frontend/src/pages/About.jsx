import { StudentContext } from "@/StudentContext"
import Parent from "@/components/Parent"
import Count from "@/hooks/Count"

const About = () => (
  <section className="space-y-6">
    <h1 className="text-3xl font-bold">About</h1>
    <StudentContext.Provider value="Student">
      <Parent />
    </StudentContext.Provider>
    <Count />
  </section>
)

export default About
