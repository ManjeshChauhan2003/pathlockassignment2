import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../auth/useAuth';

type Project = { id: number; title: string; description?: string; createdAt: string };

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { logout } = useAuth();

  async function load() {
    try {
      setLoading(true);
      const res = await api.get<Project[]>('/api/projects');
      setProjects(res.data);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addProject(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters');
      return;
    }
    try {
      await api.post('/api/projects', { title, description });
      setTitle('');
      setDescription('');
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to create project');
    }
  }

  async function removeProject(id: number) {
    if (!confirm('Delete this project?')) return;
    try {
      await api.delete(`/api/projects/${id}`);
      await load();
    } catch (e: any) {
      setError('Failed to delete project');
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold">Your Projects</h1>
        <button onClick={logout} className="text-sm text-red-600 underline">Logout</button>
      </div>
      {error && <div className="mb-3 text-red-600 text-sm">{error}</div>}
      <form onSubmit={addProject} className="bg-white border rounded p-4 mb-6 space-y-2">
        <div>
          <label className="block text-sm">Title</label>
          <input className="w-full border rounded px-3 py-2" value={title} onChange={(e)=>setTitle(e.target.value)} required minLength={3} maxLength={100} />
        </div>
        <div>
          <label className="block text-sm">Description</label>
          <textarea className="w-full border rounded px-3 py-2" value={description} onChange={(e)=>setDescription(e.target.value)} maxLength={500} />
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Add Project</button>
      </form>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <ul className="space-y-2">
          {projects.map(p => (
            <li key={p.id} className="bg-white border rounded p-4 flex items-center justify-between">
              <div>
                <Link to={`/projects/${p.id}`} className="text-lg font-medium text-blue-700 underline">{p.title}</Link>
                {p.description && <p className="text-sm text-gray-600">{p.description}</p>}
              </div>
              <button onClick={()=>removeProject(p.id)} className="text-sm text-red-600 underline">Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

