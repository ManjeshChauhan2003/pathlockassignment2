import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';

type Task = { id: number; title: string; dueDate?: string; isCompleted: boolean; projectId: number };

export default function ProjectDetails() {
  const { projectId } = useParams();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      setLoading(true);
      const res = await api.get<Task[]>(`/api/projects/${projectId}/tasks`);
      setTasks(res.data);
    } catch (e: any) {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectId) load();
  }, [projectId]);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (title.trim().length < 1) { setError('Task title is required'); return; }
    try {
      await api.post(`/api/projects/${projectId}/tasks`, { title, dueDate: dueDate || null });
      setTitle(''); setDueDate('');
      await load();
    } catch {
      setError('Failed to add task');
    }
  }

  async function toggleComplete(task: Task) {
    try {
      await api.put(`/api/tasks/${task.id}`, { title: task.title, dueDate: task.dueDate ?? null, isCompleted: !task.isCompleted });
      await load();
    } catch {
      setError('Failed to update task');
    }
  }

  async function removeTask(id: number) {
    try {
      await api.delete(`/api/tasks/${id}`);
      await load();
    } catch {
      setError('Failed to delete task');
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold">Project</h1>
        <Link className="text-blue-700 underline" to="/">Back</Link>
      </div>
      {error && <div className="mb-3 text-red-600 text-sm">{error}</div>}
      <form onSubmit={addTask} className="bg-white border rounded p-4 mb-6 grid gap-2 sm:grid-cols-4">
        <input className="border rounded px-3 py-2 sm:col-span-2" placeholder="Task title" value={title} onChange={(e)=>setTitle(e.target.value)} required />
        <input className="border rounded px-3 py-2" type="date" value={dueDate} onChange={(e)=>setDueDate(e.target.value)} />
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Add</button>
      </form>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <ul className="space-y-2">
          {tasks.map(t => (
            <li key={t.id} className="bg-white border rounded p-4 flex items-center justify-between">
              <div>
                <p className={`font-medium ${t.isCompleted ? 'line-through text-gray-500' : ''}`}>{t.title}</p>
                {t.dueDate && <p className="text-sm text-gray-600">Due: {new Date(t.dueDate).toLocaleDateString()}</p>}
              </div>
              <div className="flex items-center gap-3">
                <button onClick={()=>toggleComplete(t)} className="text-sm text-green-700 underline">
                  {t.isCompleted ? 'Mark Incomplete' : 'Mark Complete'}
                </button>
                <button onClick={()=>removeTask(t.id)} className="text-sm text-red-600 underline">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

