import { useContext } from "react"
import { StudentContext } from "@/StudentContext"

const Greeting = () => {
  const studentName = useContext(StudentContext)

  if (studentName === null) {
    throw new Error("Greeting must be rendered inside a StudentContext provider.")
  }

  return <p>Greeting, {studentName}!</p>
}

export default Greeting
