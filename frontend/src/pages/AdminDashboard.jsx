import React, { useEffect, useState } from 'react';
import api from '../api';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emptyForm = { name: '', email: '', password: '', role: '' };

export default function AdminDashboard({ currentUser, onLogout, onUpdateCurrentUser }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users');
      setUsers(res.data);
      setPageError('');
    } catch (err) {
      setPageError(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openAddModal = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setErrors({});
    setModalError('');
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({ name: user.name, email: user.email, password: '', role: user.role });
    setErrors({});
    setModalError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setErrors({});
    setModalError('');
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Full Name is required.';
    if (!form.email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!emailRegex.test(form.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!editingUser) {
      if (!form.password) {
        newErrors.password = 'Password is required.';
      } else if (form.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters.';
      }
    } else if (form.password && form.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }
    if (!form.role) newErrors.role = 'Please select a role.';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    try {
      setSaving(true);
      if (editingUser) {
        const payload = {
          name: form.name,
          email: form.email,
          role: form.role,
          ...(form.password ? { password: form.password } : {}),
        };
        const res = await api.put(`/users/${editingUser._id}`, payload);
        if (editingUser._id === currentUser.id) {
          onUpdateCurrentUser({
            id: res.data._id,
            name: res.data.name,
            email: res.data.email,
            role: res.data.role,
          });
        }
      } else {
        await api.post('/users', form);
      }
      closeModal();
      fetchUsers();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Operation failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete user "${user.name}"?`)) return;
    try {
      await api.delete(`/users/${user._id}`);
      if (user._id === currentUser.id) {
        onLogout();
        return;
      }
      fetchUsers();
    } catch (err) {
      setPageError(err.response?.data?.message || 'Failed to delete user.');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <div className="dashboard-header">
          <div>
            <h2>User Management</h2>
            <p className="subtitle" style={{ marginBottom: 0 }}>
              Manage all registered users (Admin Only)
            </p>
          </div>
          <button className="btn btn-primary" onClick={openAddModal}>
            + Add User
          </button>
        </div>

        {pageError && <div className="alert-error">{pageError}</div>}

        {loading ? (
          <p>Loading users...</p>
        ) : users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span
                        className={`badge ${
                          u.role === 'Admin' ? 'badge-admin' : 'badge-user'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          className="btn btn-edit btn-sm"
                          onClick={() => openEditModal(u)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(u)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit User Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingUser ? 'Edit User' : 'Add User'}</h3>

            {modalError && <div className="alert-error">{modalError}</div>}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                {errors.name && <span className="error-text">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="Enter email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label>
                  Password {editingUser ? '(Optional - leave blank to keep current)' : ''}
                </label>
                <input
                  type="password"
                  placeholder={
                    editingUser ? 'Leave blank to keep current' : 'Minimum 6 characters'
                  }
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                {errors.password && <span className="error-text">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label>Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="">Select Role</option>
                  <option value="Admin">Admin</option>
                  <option value="User">User</option>
                </select>
                {errors.role && <span className="error-text">{errors.role}</span>}
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingUser ? 'Update' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
