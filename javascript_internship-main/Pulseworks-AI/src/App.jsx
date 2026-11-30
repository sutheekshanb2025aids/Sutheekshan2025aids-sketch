import { useState } from 'react';
import SystemBanner from './components/SystemBanner';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import TaskCard from './components/TaskCard';
import TaskForm from './components/TaskForm';
import { sampleTasks } from './data/sampleTasks';

// Main application component combining banner, layout, form, and task list
function App() {
  const [tasks, setTasks] = useState(sampleTasks);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');

  // Add a newly validated task to the top of the list
  function handleAddTask(newTaskData) {
    const newTask = {
      id: Date.now(),
      ...newTaskData,
    };
    setTasks([newTask, ...tasks]);
  }

  // Filter tasks based on the selected sidebar option
  const visibleTasks =
    selectedFilter === 'all'
      ? tasks
      : tasks.filter((task) => task.priority === selectedFilter);

  return (
    <div className="app-shell">
      <SystemBanner />
      <Navbar
        taskCount={visibleTasks.length}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div className="dashboard-layout">
        <Sidebar
          isOpen={isSidebarOpen}
          selectedFilter={selectedFilter}
          onSelectFilter={setSelectedFilter}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="main-content">
          <TaskForm onAddTask={handleAddTask} />

          <section className="task-list-section">
            <h2 className="section-heading">Tasks</h2>

            {visibleTasks.length === 0 ? (
              <p className="empty-state">No tasks match this filter.</p>
            ) : (
              <div className="task-grid">
                {visibleTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
