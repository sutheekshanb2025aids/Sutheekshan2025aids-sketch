import { useEffect, useState } from "react"
import axios from "axios"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const USERS_URL = "https://jsonplaceholder.typicode.com/users"

const Users = () => {
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()

    const getUsers = async () => {
      try {
        const response = await axios.get(USERS_URL, { signal: controller.signal })
        setUsers(response.data)
      } catch (requestError) {
        if (!axios.isCancel(requestError)) {
          setError("Could not load users. Please try again.")
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    getUsers()
    return () => controller.abort()
  }, [])

  const addUser = async () => {
    setIsSaving(true)
    setError("")
    try {
      const response = await axios.post(USERS_URL, {
        name: "Test User",
        email: "test@example.com",
      })
      setUsers((current) => [...current, response.data])
    } catch {
      setError("Could not add the sample user. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const deleteUser = async (id) => {
    setError("")
    try {
      await axios.delete(`${USERS_URL}/${id}`)
      setUsers((current) => current.filter((user) => user.id !== id))
    } catch {
      setError("Could not delete the user. Please try again.")
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl space-y-4 p-4 text-left">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">Users</h2>
        <Button onClick={addUser} disabled={isSaving || isLoading}>
          {isSaving ? "Adding..." : "Add sample user"}
        </Button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {isLoading ? (
        <p role="status">Loading users...</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell className="text-right">
                  <Button variant="destructive" size="sm" onClick={() => deleteUser(user.id)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground">
                  No users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}
    </section>
  )
}

export default Users
