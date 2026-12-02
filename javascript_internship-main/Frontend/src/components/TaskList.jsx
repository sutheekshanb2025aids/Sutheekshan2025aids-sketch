import { Button } from "@/components/ui/button"

const TaskList = ({ tasks, onEdit, onDelete, isDeleting }) => {
  if (tasks.length === 0) {
    return <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">No tasks yet.</p>
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {tasks.map((task) => (
        <li key={task._id} className="space-y-3 rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
          {task.imageUrl && (
            <img
              src={task.imageUrl}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="max-h-56 w-full rounded-md object-cover"
            />
          )}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">{task.title}</h3>
              {task.description && <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{task.description}</p>}
            </div>
            <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs">{task.status}</span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span>Priority: {task.priority}</span>
            {task.dueDate && <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onEdit(task)}>Edit</Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => onDelete(task._id)}
              disabled={isDeleting === task._id}
            >
              {isDeleting === task._id ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default TaskList
