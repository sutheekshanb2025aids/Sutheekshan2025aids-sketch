import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const priorities = ["Low", "Medium", "High"]
const statuses = ["To Do", "In Progress", "Done"]

const TaskForm = ({ formData, setFormData, imageFile, setImageFile, onSubmit, editing, isSaving }) => {
  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="task-title">Task title</label>
        <Input
          id="task-title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          maxLength={120}
          required
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          maxLength={1000}
          rows={3}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {priorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="task-status">Status</label>
          <select
            id="task-status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="task-due-date">Due date</label>
        <Input
          id="task-due-date"
          name="dueDate"
          type="date"
          value={formData.dueDate}
          onChange={handleChange}
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="task-image">Image (JPEG or PNG, up to 2 MB)</label>
        <input
          id="task-image"
          type="file"
          accept="image/jpeg,image/png"
          onChange={(event) => setImageFile(event.target.files?.[0] || null)}
          className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2"
        />
        {imageFile && <p className="text-xs text-muted-foreground">{imageFile.name}</p>}
      </div>

      <Button type="submit" disabled={isSaving}>
        {isSaving ? "Saving..." : editing ? "Save changes" : "Create task"}
      </Button>
    </form>
  )
}

export default TaskForm
