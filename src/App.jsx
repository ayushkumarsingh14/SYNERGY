import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from "react-router-dom";

// Loading spinner
function Spinner({ size = 6 }) {
  return (
    <div className={`animate-spin rounded-full h-${size} w-${size} border-t-2 border-b-2 border-gray-900`} aria-hidden="true"></div>
  );
}

// Notification banner
function Banner({ type = "info", children }) {
  const bg = type === "error" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800";
  return <div className={`${bg} p-3 rounded-md my-2`} role="alert">{children}</div>;
}

// Form for creating/editing users
function UserForm({ initial = {}, onCancel, onSubmit, submitting }) {
  const [form, setForm] = useState({
    name: initial.name || "",
    email: initial.email || "",
    phone: initial.phone || "",
    username: initial.username || "",
    website: initial.website || "",
  });

  useEffect(() => {
    setForm({
      name: initial.name || "",
      email: initial.email || "",
      phone: initial.phone || "",
      username: initial.username || "",
      website: initial.website || "",
    });
  }, [initial]);

  function change(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      alert("Name and email are required.");
      return;
    }
    onSubmit(form);
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Name</label>
        <input name="name" value={form.name} onChange={change} className="mt-1 block w-full rounded-md border p-2" />
      </div>
      <div>
        <label className="block text-sm font-medium">Email</label>
        <input name="email" value={form.email} onChange={change} type="email" className="mt-1 block w-full rounded-md border p-2" />
      </div>
      <div>
        <label className="block text-sm font-medium">Phone</label>
        <input name="phone" value={form.phone} onChange={change} className="mt-1 block w-full rounded-md border p-2" />
      </div>
      <div>
        <label className="block text-sm font-medium">Username</label>
        <input name="username" value={form.username} onChange={change} className="mt-1 block w-full rounded-md border p-2" />
      </div>
      <div>
        <label className="block text-sm font-medium">Website</label>
        <input name="website" value={form.website} onChange={change} className="mt-1 block w-full rounded-md border p-2" />
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={submitting} className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-60">
          {submitting ? "Submitting..." : "Save"}
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 rounded border">Cancel</button>
      </div>
    </form>
  );
}

// Home page: list, create, edit, delete
function Home() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchUsers(); }, []);

  async function fetchUsers() {
    setLoading(true); setError(null);
    try {
      const res = await fetch("https://jsonplaceholder.typicode.com/users");
      if (!res.ok) throw new Error(`Failed to fetch users: ${res.status}`);
      setUsers(await res.json());
    } catch (err) { setError(err.message || "Unknown error"); }
    finally { setLoading(false); }
  }

  async function handleCreate(userData) {
    setSubmitting(true);
    try {
      const res = await fetch("https://jsonplaceholder.typicode.com/users", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(userData)
      });
      if (!res.ok) throw new Error(`Create failed: ${res.status}`);
      const created = await res.json();
      setUsers(prev => [created, ...prev]);
      setShowCreate(false);
    } catch (err) { alert("Create failed: " + err.message); }
    finally { setSubmitting(false); }
  }

  async function handleUpdate(id, userData) {
    setSubmitting(true);
    try {
      const res = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(userData)
      });
      if (!res.ok) throw new Error(`Update failed: ${res.status}`);
      const updated = await res.json();
      setUsers(prev => prev.map(u => (u.id === id ? updated : u)));
      setEditingUser(null);
    } catch (err) { alert("Update failed: " + err.message); }
    finally { setSubmitting(false); }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) { alert("Delete failed: " + err.message); }
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-sm text-gray-600">Fetch, create, edit and delete users (JSONPlaceholder)</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowCreate(s => !s)} className="px-4 py-2 bg-green-600 text-white rounded">{showCreate ? "Close" : "Create User"}</button>
          <button onClick={fetchUsers} className="px-4 py-2 border rounded">Refresh</button>
        </div>
      </header>

      {error && <Banner type="error">{error}</Banner>}

      {showCreate && (
        <div className="mb-4 p-4 border rounded bg-white">
          <h2 className="font-semibold mb-2">New User</h2>
          <UserForm initial={{}} onCancel={() => setShowCreate(false)} onSubmit={handleCreate} submitting={submitting} />
        </div>
      )}

      {editingUser && (
        <div className="mb-4 p-4 border rounded bg-white">
          <h2 className="font-semibold mb-2">Edit User</h2>
          <UserForm initial={editingUser} onCancel={() => setEditingUser(null)} onSubmit={(data) => handleUpdate(editingUser.id, data)} submitting={submitting} />
        </div>
      )}

      <main>
        {loading ? (
          <div className="flex items-center gap-3">
            <Spinner size={6} /> <span>Loading users...</span>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded shadow">
            <table className="min-w-full table-auto">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Email</th>
                  <th className="px-4 py-2 text-left">Phone</th>
                  <th className="px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-t">
                    <td className="px-4 py-3">
                      <Link to={`/users/${user.id}`} className="font-medium text-blue-600">{user.name}</Link>
                      <div className="text-sm text-gray-500">@{user.username || 'n/a'}</div>
                    </td>
                    <td className="px-4 py-3 text-sm">{user.email}</td>
                    <td className="px-4 py-3 text-sm">{user.phone}</td>
                    <td className="px-4 py-3 text-sm flex gap-2">
                      <button onClick={() => setEditingUser(user)} className="px-3 py-1 border rounded">Edit</button>
                      <button onClick={() => handleDelete(user.id)} className="px-3 py-1 border rounded">Delete</button>
                      <Link to={`/users/${user.id}`} className="px-3 py-1 border rounded">Details</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <footer className="mt-6 text-xs text-gray-500">Note: JSONPlaceholder simulates CRUD; POST/PUT/DELETE won't change the real server data.</footer>
    </div>
  );
}

// User detail page
function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true); setError(null);
    fetch(`https://jsonplaceholder.typicode.com/users/${id}`)
      .then(res => { if (!res.ok) throw new Error(`Failed to load user: ${res.status}`); return res.json(); })
      .then(data => setUser(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-4 max-w-3xl mx-auto"><Spinner size={8} /> Loading...</div>;
  if (error) return <div className="p-4 max-w-3xl mx-auto"><Banner type="error">{error}</Banner></div>;
  if (!user) return <div className="p-4 max-w-3xl mx-auto">User not found.</div>;

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">{user.name}</h2>
        <button onClick={() => navigate(-1)} className="px-3 py-1 border rounded">Back</button>
      </div>
      <div className="bg-white p-4 rounded shadow">
        <p><strong>Username:</strong> {user.username}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Phone:</strong> {user.phone}</p>
        <p><strong>Website:</strong> {user.website}</p>
        {user.address && <div className="mt-3"><h4 className="font-medium">Address</h4><p>{user.address.suite}, {user.address.street}, {user.address.city} - {user.address.zipcode}</p></div>}
        {user.company && <div className="mt-3"><h4 className="font-medium">Company</h4><p>{user.company.name} — {user.company.catchPhrase}</p></div>}
      </div>
    </div>
  );
}

// App wrapper with router
export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <nav className="border-b bg-white">
          <div className="max-w-5xl mx-auto p-3 flex items-center justify-between">
            <Link to="/" className="font-bold text-lg">UserManager</Link>
            <div className="space-x-3"><Link to="/" className="text-sm">Home</Link></div>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/users/:id" element={<UserDetail />} />
          <Route path="*" element={<div className="p-4">Page not found. <Link to="/">Go home</Link></div>} />
        </Routes>
      </div>
    </Router>
  );
}
