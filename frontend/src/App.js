import React, { useState, useEffect } from 'react';
import './App.css';

const API = 'http://localhost:5000/books';
const empty = { bookId: '', title: '', author: '', genre: '', publishedYear: '', rating: 0 };

const GENRES = ['Fiction', 'Non-Fiction', 'Mystery', 'Fantasy', 'Sci-Fi', 'Romance', 'Biography', 'Thriller', 'History', 'Other'];

export default function App() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [toast, setToast] = useState(null);
  const [hoverRating, setHoverRating] = useState(0);

  const fetchBooks = async () => {
    const res = await fetch(API);
    setBooks(await res.json());
  };

  useEffect(() => { fetchBooks(); }, []);

  const notify = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.rating) return notify('Please select a star rating.', 'error');
    const payload = { ...form, publishedYear: Number(form.publishedYear), rating: Number(form.rating) };

    if (editId) {
      const res = await fetch(`${API}/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) { notify('Book updated successfully!'); setEditId(null); }
      else { const d = await res.json(); notify(d.error, 'error'); return; }
    } else {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) notify('Book added successfully!');
      else { const d = await res.json(); notify(d.error, 'error'); return; }
    }
    setForm(empty);
    fetchBooks();
  };

  const handleEdit = (book) => {
    setEditId(book.bookId);
    setForm({ bookId: book.bookId, title: book.title, author: book.author, genre: book.genre, publishedYear: book.publishedYear, rating: book.rating });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (bookId) => {
    if (!window.confirm(`Remove "${bookId}" from your library?`)) return;
    const res = await fetch(`${API}/${bookId}`, { method: 'DELETE' });
    if (res.ok) { notify('Book removed from library.'); fetchBooks(); }
  };

  const cancelEdit = () => { setEditId(null); setForm(empty); };

  const avgRating = books.length ? (books.reduce((s, b) => s + b.rating, 0) / books.length).toFixed(1) : '—';

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="header-title">
            <span className="header-icon">📚</span>
            <div>
              <h1>Book Management</h1>
              <p>Track, manage, and review your reading list</p>
            </div>
          </div>
          <div className="stats">
            <div className="stat"><span className="stat-num">{books.length}</span><span className="stat-label">Total Books</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">{avgRating}</span><span className="stat-label">Avg Rating</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">{new Set(books.map(b => b.genre)).size}</span><span className="stat-label">Genres</span></div>
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          <span>{toast.type === 'success' ? '✅' : '❌'}</span> {toast.msg}
        </div>
      )}

      <main className="main">
        {/* Form Card */}
        <div className={`card form-card ${editId ? 'editing' : ''}`}>
          <div className="card-header">
            <span className="card-icon">{editId ? '✏️' : '➕'}</span>
            <h2>{editId ? `Editing — Book ID: ${editId}` : 'Add a New Book'}</h2>
          </div>

          <form onSubmit={handleSubmit} className="form">
            <div className="field">
              <label>Book ID</label>
              <input name="bookId" placeholder="e.g. BK001" value={form.bookId} onChange={handleChange} required disabled={!!editId} />
            </div>
            <div className="field">
              <label>Title</label>
              <input name="title" placeholder="Book title" value={form.title} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Author</label>
              <input name="author" placeholder="Author name" value={form.author} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Genre</label>
              <select name="genre" value={form.genre} onChange={handleChange} required className="select-input">
                <option value="">Select genre</option>
                {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Published Year</label>
              <input name="publishedYear" placeholder="e.g. 2021" type="number" min="1000" max="2099" value={form.publishedYear} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Your Rating</label>
              <div className="star-picker">
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    className={`star ${star <= (hoverRating || form.rating) ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, rating: star })}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                  >★</span>
                ))}
                <span className="star-label">{form.rating ? `${form.rating} / 5` : 'Click to rate'}</span>
              </div>
            </div>
            <div className="btn-row">
              <button type="submit" className="btn-primary">
                {editId ? '💾 Update Book' : '➕ Add Book'}
              </button>
              {editId && <button type="button" className="btn-secondary" onClick={cancelEdit}>✕ Cancel</button>}
            </div>
          </form>
        </div>

        {/* Books Table Card */}
        <div className="card table-card">
          <div className="card-header">
            <span className="card-icon">📖</span>
            <h2>Your Library</h2>
            <span className="badge">{books.length} {books.length === 1 ? 'book' : 'books'}</span>
          </div>

          {books.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">📭</div>
              <p>Your library is empty.</p>
              <span>Add your first book using the form above!</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Book ID</th>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Genre</th>
                    <th>Year</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((b) => (
                    <tr key={b.bookId} className={editId === b.bookId ? 'row-editing' : ''}>
                      <td><span className="book-id">{b.bookId}</span></td>
                      <td className="td-title">{b.title}</td>
                      <td>{b.author}</td>
                      <td><span className="genre-badge">{b.genre}</span></td>
                      <td>{b.publishedYear}</td>
                      <td>
                        <span className="stars-display">
                          {'★'.repeat(b.rating)}{'☆'.repeat(5 - b.rating)}
                        </span>
                      </td>
                      <td className="td-actions">
                        <button className="btn-edit" onClick={() => handleEdit(b)}>✏️ Edit</button>
                        <button className="btn-delete" onClick={() => handleDelete(b.bookId)}>🗑 Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
