import { useState, useEffect } from 'react';
import { getAllUsers, createUser, updateUser, deleteUser } from './api/api';
import UserTable from './components/UserTable';
import UserForm from './components/UserForm';
import SearchBar from './components/SearchBar';
import './App.css';

function App() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const itemsPerPage = 5;

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter((user) =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
    setCurrentPage(1); // Reset về trang 1 khi search
  }, [searchTerm, users]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllUsers();
      setUsers(data);
      setFilteredUsers(data);
    } catch (err) {
      setError('Failed to load users. Please try again later.');
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (userData) => {
    try {
      setError(null);
      // Tạo ID tạm thời cho user mới (vì API không trả về ID thật)
      const tempId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;
      const newUser = await createUser({
        ...userData,
        id: tempId,
      });
      
      // Cập nhật UI manually
      setUsers((prevUsers) => [...prevUsers, { ...newUser, id: tempId }]);
      setIsFormOpen(false);
      alert('User created successfully!');
    } catch (err) {
      setError('Failed to create user. Please try again.');
      console.error('Error creating user:', err);
    }
  };

  const handleUpdateUser = async (userData) => {
    try {
      setError(null);
      await updateUser(editingUser.id, userData);
      
      // Cập nhật UI manually
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === editingUser.id ? { ...user, ...userData } : user
        )
      );
      setEditingUser(null);
      setIsFormOpen(false);
      alert('User updated successfully!');
    } catch (err) {
      setError('Failed to update user. Please try again.');
      console.error('Error updating user:', err);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      setError(null);
      await deleteUser(id);
      
      // Cập nhật UI manually
      setUsers((prevUsers) => prevUsers.filter((user) => user.id !== id));
      alert('User deleted successfully!');
    } catch (err) {
      setError('Failed to delete user. Please try again.');
      console.error('Error deleting user:', err);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  };

  const handleFormSave = (userData) => {
    if (editingUser) {
      handleUpdateUser(userData);
    } else {
      handleCreateUser(userData);
    }
  };

  const handleFormCancel = () => {
    setIsFormOpen(false);
    setEditingUser(null);
  };

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>User Management System</h1>
        <p className="subtitle">CRUD Application with JSONPlaceholder API</p>
      </header>

      {error && (
        <div className="error-message">
          {error}
          <button className="error-close" onClick={() => setError(null)}>
            ×
          </button>
        </div>
      )}

      <div className="toolbar">
        <SearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />
        <button className="btn-add" onClick={handleAddNew}>
          + Add New User
        </button>
      </div>

      <UserTable
        users={filteredUsers}
        onEdit={handleEdit}
        onDelete={handleDeleteUser}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        totalItems={filteredUsers.length}
        onPageChange={setCurrentPage}
      />

      <UserForm
        user={editingUser}
        onSave={handleFormSave}
        onCancel={handleFormCancel}
        isOpen={isFormOpen}
      />
    </div>
  );
}

export default App;
