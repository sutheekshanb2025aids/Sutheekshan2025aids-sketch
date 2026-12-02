import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import API from "@/services/api"
import TaskForm from "@/components/TaskForm"
import TaskList from "@/components/TaskList"

const initialFormData = {
  title: "",
  description: "",
  priority: "Medium",
  status: "To Do",
  dueDate: "",
  imageUrl: "",
}

function getErrorMessage(error, fallback) {
  return error.response?.data?.error || error.message || fallback
}

const Tasks = () => {
  const [tasks, setTasks] = useState([])
  const [formData, setFormData] = useState(initialFormData)
  const [imageFile, setImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()

    async function fetchTasks() {
      try {
        const response = await API.get("/tasks", { params: { limit: 100 }, signal: controller.signal })
        if (!controller.signal.aborted) {
          setTasks(response.data.tasks)
          setError("")
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(requestError, "Could not load tasks."))
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    fetchTasks()
    return () => controller.abort()
  }, [])

  const resetForm = () => {
    setFormData(initialFormData)
    setImageFile(null)
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    setError("")

    try {
      let imageUrl = formData.imageUrl
      if (imageFile) {
        const upload = new FormData()
        upload.append("file", imageFile)
        const uploadResponse = await API.post("/uploads/cloudinary", upload)
        imageUrl = uploadResponse.data.imageUrl
      }

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        priority: formData.priority,
        status: formData.status,
        dueDate: formData.dueDate || null,
        ...(imageUrl ? { imageUrl } : {}),
      }
      const response = editingId
        ? await API.patch(`/tasks/${editingId}`, payload)
        : await API.post("/tasks", payload)

      if (editingId) {
        setTasks((current) => current.map((task) => task._id === editingId ? response.data : task))
      } else {
        setTasks((current) => [response.data, ...current])
      }
      resetForm()
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not save the task."))
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (task) => {
    setEditingId(task._id)
    setFormData({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "",
      imageUrl: task.imageUrl || "",
    })
    setImageFile(null)
    setError("")
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return
    setIsDeleting(id)
    setError("")
    try {
      await API.delete(`/tasks/${id}`)
      setTasks((current) => current.filter((task) => task._id !== id))
      if (editingId === id) resetForm()
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not delete the task."))
    } finally {
      setIsDeleting(null)
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6 p-4 text-left">
      <header>
        <h1 className="text-3xl font-bold">Task management</h1>
        <p className="mt-1 text-muted-foreground">Create, update, and track your tasks.</p>
      </header>

      {error && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm">{error}</p>}

      <div className="rounded-xl border bg-card p-5 text-card-foreground shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{editingId ? "Edit task" : "Create a task"}</h2>
          {editingId && <Button type="button" variant="ghost" onClick={resetForm}>Cancel</Button>}
        </div>
        <TaskForm
          formData={formData}
          setFormData={setFormData}
          imageFile={imageFile}
          setImageFile={setImageFile}
          onSubmit={handleSubmit}
          editing={Boolean(editingId)}
          isSaving={isSaving}
        />
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Tasks {isLoading ? "" : `(${tasks.length})`}</h2>
        {isLoading
          ? <p role="status">Loading tasks...</p>
          : <TaskList tasks={tasks} onEdit={handleEdit} onDelete={handleDelete} isDeleting={isDeleting} />}
      </div>
    </section>
  )
}

export default Tasks
