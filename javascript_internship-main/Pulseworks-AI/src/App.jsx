import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import SystemBanner from './components/SystemBanner';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import TaskCard from './components/TaskCard';
import TaskForm from './components/TaskForm';
import { apiRequest, socketUrl } from './services/api';

function mergeById(items, nextItem) {
  return [nextItem, ...items.filter((item) => item._id !== nextItem._id)];
}

function appendById(items, nextItem) {
  const index = items.findIndex((item) => item._id === nextItem._id);
  if (index === -1) return [...items, nextItem];
  return items.map((item) => (item._id === nextItem._id ? nextItem : item));
}

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState('login');
  const [authValues, setAuthValues] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [people, setPeople] = useState([]);
  const [activities, setActivities] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [taskError, setTaskError] = useState('');
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [chatText, setChatText] = useState('');
  const [chatError, setChatError] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [socketError, setSocketError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [activeView, setActiveView] = useState('tasks');

  useEffect(() => {
    let active = true;
    apiRequest('/auth/me')
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (active && error.status !== 401) setAuthError(error.message);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    setWorkspaceLoading(true);
    setTaskError('');
    Promise.all([
      apiRequest('/tasks'),
      apiRequest('/users/directory'),
      apiRequest('/activity'),
      apiRequest('/messages'),
      apiRequest('/notifications'),
    ])
      .then(([taskData, userData, activityData, messageData, notificationData]) => {
        if (!active) return;
        setTasks(taskData.tasks);
        setPeople(userData.users);
        setActivities(activityData.activities);
        setMessages(messageData.messages);
        setNotifications(notificationData.notifications);
      })
      .catch((error) => {
        if (active) setTaskError(error.message);
      })
      .finally(() => {
        if (active) setWorkspaceLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    const socket = io(socketUrl(), { withCredentials: true });
    socket.on('connect', () => {
      setSocketConnected(true);
      setSocketError('');
    });
    socket.on('disconnect', () => setSocketConnected(false));
    socket.on('connect_error', (error) => {
      setSocketConnected(false);
      setSocketError(error.message);
    });
    socket.on('message:new', (message) => setMessages((items) => appendById(items, message)));
    socket.on('activity:new', (activity) => setActivities((items) => mergeById(items, activity)));
    socket.on('notification:new', (notification) => {
      setNotifications((items) => mergeById(items, notification));
    });
    socket.on('task:new', (task) => setTasks((items) => mergeById(items, task)));
    socket.on('task:updated', (updatedTask) => {
      setTasks((items) => items.map((task) => (task._id === updatedTask._id ? updatedTask : task)));
    });
    socket.on('task:deleted', ({ _id }) => {
      setTasks((items) => items.filter((task) => task._id !== _id));
    });
    return () => socket.disconnect();
  }, [user]);

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const { user: authenticatedUser } = await apiRequest(`/auth/${authMode}`, {
        method: 'POST',
        body: JSON.stringify(authValues),
      });
      setUser(authenticatedUser);
      setAuthValues({ name: '', email: '', password: '' });
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
      setUser(null);
      setTasks([]);
      setPeople([]);
      setActivities([]);
      setMessages([]);
      setNotifications([]);
      setSocketConnected(false);
      setActiveView('tasks');
    } catch (error) {
      setAuthError(error.message);
    }
  }

  async function handleAddTask(taskData) {
    try {
      const payload = {
        ...taskData,
        priority: taskData.priority[0].toUpperCase() + taskData.priority.slice(1),
        status: 'To Do',
        dueDate: taskData.dueDate || null,
      };
      const task = await apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setTasks((items) => mergeById(items, task));
      setTaskError('');
      return true;
    } catch (error) {
      setTaskError(error.message);
      return false;
    }
  }

  async function handleStatusChange(id, status) {
    try {
      const task = await apiRequest(`/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setTasks((items) => items.map((item) => (item._id === id ? task : item)));
    } catch (error) {
      setTaskError(error.message);
    }
  }

  async function handleDeleteTask(id) {
    try {
      await apiRequest(`/tasks/${id}`, { method: 'DELETE' });
      setTasks((items) => items.filter((task) => task._id !== id));
    } catch (error) {
      setTaskError(error.message);
    }
  }

  async function handleSendMessage(event) {
    event.preventDefault();
    const content = chatText.trim();
    if (!content || chatSending) return;
    setChatSending(true);
    setChatError('');
    try {
      const { message } = await apiRequest('/messages', {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
      setMessages((items) => appendById(items, message));
      setChatText('');
    } catch (error) {
      setChatError(error.message);
    } finally {
      setChatSending(false);
    }
  }

  async function markNotificationRead(notification) {
    if (notification.readAt) return;
    try {
      const { notification: updated } = await apiRequest(
        `/notifications/${notification._id}/read`,
        { method: 'PATCH' },
      );
      setNotifications((items) =>
        items.map((item) => (item._id === updated._id ? { ...item, readAt: updated.readAt } : item)),
      );
    } catch (error) {
      setTaskError(error.message);
    }
  }

  const visibleTasks = useMemo(
    () => (selectedFilter === 'all'
      ? tasks
      : tasks.filter((task) => task.priority.toLowerCase() === selectedFilter)),
    [selectedFilter, tasks],
  );
  const unreadCount = notifications.filter((notification) => !notification.readAt).length;

  if (authLoading) {
    return <main className="auth-screen"><p>Checking your session…</p></main>;
  }

  if (!user) {
    return (
      <main className="auth-screen">
        <form className="auth-card" onSubmit={handleAuthSubmit}>
          <p className="auth-eyebrow">PulseWorks AI</p>
          <h1>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="auth-copy">Sign in to your shared task workspace.</p>
          {authMode === 'register' && (
            <label className="form-group">
              <span>Name</span>
              <input
                autoComplete="name"
                required
                maxLength="100"
                value={authValues.name}
                onChange={(event) => setAuthValues({ ...authValues, name: event.target.value })}
              />
            </label>
          )}
          <label className="form-group">
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              required
              value={authValues.email}
              onChange={(event) => setAuthValues({ ...authValues, email: event.target.value })}
            />
          </label>
          <label className="form-group">
            <span>Password</span>
            <input
              type="password"
              autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
              minLength="8"
              required
              value={authValues.password}
              onChange={(event) => setAuthValues({ ...authValues, password: event.target.value })}
            />
          </label>
          {authError && <p className="error-text" role="alert">{authError}</p>}
          <button className="submit-button auth-submit" disabled={authSubmitting}>
            {authSubmitting ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setAuthMode(authMode === 'login' ? 'register' : 'login');
              setAuthError('');
            }}
          >
            {authMode === 'login' ? 'New to PulseWorks? Create an account' : 'Already registered? Sign in'}
          </button>
        </form>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <SystemBanner />
      <Navbar
        taskCount={tasks.length}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        user={user}
        activeView={activeView}
        onChangeView={setActiveView}
        unreadCount={unreadCount}
        onLogout={handleLogout}
      />

      <div className="dashboard-layout">
        <Sidebar
          isOpen={isSidebarOpen}
          selectedFilter={selectedFilter}
          onSelectFilter={setSelectedFilter}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="main-content">
          {taskError && <p className="error-banner" role="alert">{taskError}</p>}
          {workspaceLoading ? (
            <p className="empty-state">Loading your workspace…</p>
          ) : activeView === 'tasks' ? (
            <>
              <TaskForm onAddTask={handleAddTask} people={people} />
              <section className="task-list-section">
                <h2 className="section-heading">Tasks ({visibleTasks.length})</h2>
                {visibleTasks.length === 0 ? (
                  <p className="empty-state">No tasks match this filter.</p>
                ) : (
                  <div className="task-grid">
                    {visibleTasks.map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        onStatusChange={handleStatusChange}
                        onDelete={() => handleDeleteTask(task._id)}
                        canDelete={task.owner?._id === user.id || user.role === 'Admin'}
                        currentUserId={user.id}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : activeView === 'activity' ? (
            <section className="workspace-card">
              <h1 className="section-heading">Activity feed</h1>
              {activities.length ? (
                <ul className="activity-list">
                  {activities.map((activity) => (
                    <li key={activity._id}>
                      <span className="activity-dot" />
                      <div>
                        <p>{activity.summary}</p>
                        <time>{new Date(activity.createdAt).toLocaleString()}</time>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p className="empty-state">Workspace activity will appear here.</p>}
            </section>
          ) : activeView === 'chat' ? (
            <section className="workspace-card chat-card">
              <div className="chat-heading">
                <div>
                  <h1 className="section-heading">Team chat</h1>
                  <p>Messages are shared with everyone in this workspace.</p>
                </div>
                <span className={`online-indicator ${socketConnected ? '' : 'offline-indicator'}`}>
                  {socketConnected ? 'Live' : 'Offline'}
                </span>
              </div>
              <div className="chat-messages" aria-live="polite">
                {messages.map((message) => (
                  <article
                    className={`chat-message ${message.sender?._id === user.id ? 'chat-message-own' : ''}`}
                    key={message._id}
                  >
                    <strong>{message.sender?.name || 'Workspace member'}</strong>
                    <p>{message.content}</p>
                    <time>{new Date(message.createdAt).toLocaleString()}</time>
                  </article>
                ))}
                {!messages.length && <p className="empty-state">Start the conversation.</p>}
              </div>
              <form className="chat-form" onSubmit={handleSendMessage}>
                <input
                  aria-label="Message"
                  maxLength="2000"
                  placeholder="Write a message…"
                  value={chatText}
                  onChange={(event) => setChatText(event.target.value)}
                />
                <button className="submit-button" disabled={!chatText.trim() || chatSending}>
                  Send
                </button>
              </form>
              {chatError && <p className="error-text" role="alert">{chatError}</p>}
              {socketError && <p className="error-text" role="status">Live updates unavailable: {socketError}</p>}
            </section>
          ) : (
            <section className="workspace-card">
              <h1 className="section-heading">Notifications</h1>
              {notifications.length ? (
                <ul className="notification-list">
                  {notifications.map((notification) => (
                    <li className={notification.readAt ? '' : 'notification-unread'} key={notification._id}>
                      <button type="button" onClick={() => markNotificationRead(notification)}>
                        <strong>{notification.actor?.name || 'PulseWorks'}</strong>
                        <span>{notification.message}</span>
                        <time>{new Date(notification.createdAt).toLocaleString()}</time>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <p className="empty-state">You’re all caught up.</p>}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
