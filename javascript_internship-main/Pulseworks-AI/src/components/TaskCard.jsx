function TaskCard({ task, onStatusChange, onDelete, canDelete, currentUserId }) {
  const ownerId = task.owner?._id || task.owner;
  const assignees = task.assignees || [];

  return (
    <article className="task-card">
      <div className="task-card-header">
        <h3 className="task-title">{task.title}</h3>
        <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>
      </div>

      <p className="task-description">{task.description}</p>
      <p className="task-owner">Created by {task.owner?.name || 'you'}</p>
      {assignees.length > 0 && (
        <p className="task-assignees">
          Assigned to {assignees.map((person) => person.name || 'teammate').join(', ')}
        </p>
      )}

      <div className="task-card-footer">
        <span className="task-due-date">
          {task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date'}
        </span>
        <label className="status-control">
          <span>Status</span>
          <select
            value={task.status}
            onChange={(event) => onStatusChange(task._id, event.target.value)}
            aria-label={`Status for ${task.title}`}
          >
            <option>To Do</option>
            <option>In Progress</option>
            <option>Done</option>
          </select>
        </label>
      </div>
      {ownerId === currentUserId && <span className="task-owner-label">Owned by you</span>}
      {canDelete && (
        <button type="button" className="delete-task-button" onClick={onDelete}>
          Delete task
        </button>
      )}
    </article>
  );
}

export default TaskCard;
