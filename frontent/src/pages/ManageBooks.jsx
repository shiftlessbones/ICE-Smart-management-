import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const ManageBooks = () => {
    const [editId, setEditId] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editCategory, setEditCategory] = useState('');
    const [editAuthor, setEditAuthor] = useState('');
    const [editIsbn, setEditIsbn] = useState('');
    const [editPrice, setEditPrice] = useState('');
    const [editQuantity, setEditQuantity] = useState('');

    const [books, setBooks] = useState([]);
    const [categories, setCategories] = useState([]);
    const [authors, setAuthors] = useState([]);
    const [loadingList, setLoadingList] = useState(false);
    const [saving, setSaving] = useState(false);
    const [previewImage, setPreviewImage] = useState('');
    const [previewTitle, setPreviewTitle] = useState('');
    const navigate = useNavigate();
    const adminUser = localStorage.getItem("adminUser");

    useEffect(() => {
        if (!adminUser) {
            navigate("/admin-login");
        } else {
            fetchBooks();
            fetchCategories();
            fetchAuthors();
        }
    }, []);

    const fetchBooks = async () => {
        setLoadingList(true);
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/books/");
            setBooks(response.data);
        } catch (error) {
            toast.error("Error fetching books: ");
        } finally {
            setLoadingList(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/categories/");
            setCategories(response.data);
        } catch (error) {
            toast.error("Error fetching categories: ");
        }
    };

    const fetchAuthors = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/authors/");
            setAuthors(response.data);
        } catch (error) {
            toast.error("Error fetching authors: ");
        }
    };

    const startEdit = (book) => {
        setEditId(book.id);
        setEditTitle(book.title);
        setEditCategory(book.category);
        setEditAuthor(book.author);
        setEditIsbn(book.isbn);
        setEditPrice(book.price);
        setEditQuantity(book.quantity);
    };
    const cancelEdit = () => {
        setEditId(null);
        setEditTitle('');
        setEditCategory('');
        setEditAuthor('');
        setEditIsbn('');
        setEditPrice('');
        setEditQuantity('');
    };

    const openImagePreview = (imageUrl, title) => {
        if (!imageUrl) return;
        setPreviewImage(`http://127.0.0.1:8000${imageUrl}`);
        setPreviewTitle(title || 'Book Cover');
    };

    const closeImagePreview = () => {
        setPreviewImage('');
        setPreviewTitle('');
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await axios.put(
                `http://127.0.0.1:8000/api/update_book/${editId}/`,
                {
                    title: editTitle,
                    category: editCategory,
                    author: editAuthor,
                    isbn: editIsbn,
                    price: editPrice,
                    quantity: editQuantity,
                }
            );
            if (response.data.success) {
                toast.success(response.data.message || "Book Updated");
                cancelEdit();
                fetchBooks();
            } else {
                toast.error(response.data.message || "Update failed.");
            }
        } catch (error) {
            console.error(error);
            toast.error("something went wrong.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        const ok = window.confirm("Are you sure you want to delete this book?");
        if (!ok) return;
        try {
            const response = await axios.delete(`http://127.0.0.1:8000/api/delete_book/${id}/`);
            if (response.data.success) {
                toast.success(response.data.message || "Book Deleted");
                setBooks((prev) => prev.filter((b) => b.id !== id));
            } else {
                toast.error(response.data.message || "Delete failed.");
            }
        } catch (error) {
            console.error(error);
            toast.error("something went wrong.");
        }
    };

    return (
        <div className='py-5' style={{ background: 'linear-gradient(135deg,#f3f4ff,#fdfbff)', minHeight: '100vh' }}>
            <div className='container'>
                <div className='row mab-4'>
                    <div className='col-md-8 mx-auto d-flex justify-content-between align-items-center'>
                        <div className='mb-4 text-center'>
                            <h4 className='fw-semibold mb-1'>
                                <i className='fa-solid fa-book text-primary'></i> Manage Books</h4>
                            <p className='text-muted small'>View, edit and delete books in the library</p>
                        </div>
                        <button className='btn btn-outline-primary btn-sm' onClick={() => navigate("/admin/books_add")}> 
                            <i className='fa-solid fa-plus me-1'></i> Add New
                        </button>
                    </div>
                </div>
                <div className="row g-4">
                    <div className="col-md-4">
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <h6 className='fw-semibold mb-3'>{editId ? "Edit Book" : "Select a book to edit"}</h6>
                                {editId ? (
                                    <form onSubmit={handleUpdate}>
                                        <div className='mb-3'>
                                            <label className='form-label'>Book Name</label>
                                            <input
                                                type='text'
                                                className='form-control'
                                                required
                                                value={editTitle}
                                                onChange={(e) => setEditTitle(e.target.value)}
                                            />
                                        </div>

                                        <div className='mb-3'>
                                            <label className='form-label'>Category</label>
                                            <select
                                                className='form-select'
                                                required
                                                value={editCategory}
                                                onChange={(e) => setEditCategory(e.target.value)}
                                            >
                                                <option value=''>Select Category</option>
                                                {categories.map((cat) => (
                                                    <option key={cat.id} value={cat.id}>
                                                        {cat.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className='mb-3'>
                                            <label className='form-label'>Author</label>
                                            <select
                                                className='form-select'
                                                required
                                                value={editAuthor}
                                                onChange={(e) => setEditAuthor(e.target.value)}
                                            >
                                                <option value=''>Select Author</option>
                                                {authors.map((auth) => (
                                                    <option key={auth.id} value={auth.id}>
                                                        {auth.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className='mb-3'>
                                            <label className='form-label'>ISBN Number</label>
                                            <input
                                                type='text'
                                                className='form-control'
                                                required
                                                value={editIsbn}
                                                onChange={(e) => setEditIsbn(e.target.value)}
                                            />
                                        </div>

                                        <div className='row'>
                                            <div className='col-md-6'>
                                                <div className='mb-3'>
                                                    <label className='form-label'>Price</label>
                                                    <input
                                                        type='number'
                                                        className='form-control'
                                                        step='0.01'
                                                        required
                                                        value={editPrice}
                                                        onChange={(e) => setEditPrice(e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                            <div className='col-md-6'>
                                                <div className='mb-3'>
                                                    <label className='form-label'>Quantity</label>
                                                    <input
                                                        type='number'
                                                        className='form-control'
                                                        required
                                                        value={editQuantity}
                                                        onChange={(e) => setEditQuantity(e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <button type='submit' className='btn btn-primary w-100 rounded-4' disabled={saving}>
                                            {saving ? (
                                                <>
                                                    <span className='fa-solid fa-spinner fa-spin me-2'></span> Updating...
                                                </>
                                            ) : (
                                                <>
                                                    <i className='fa-solid fa-plus'></i> Update Book
                                                </>
                                            )}
                                        </button>
                                    </form>
                                ) : (
                                    <p className='text-muted small'>Click on <strong>Edit</strong> button in the table to modify a book.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="col-md-8">
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <h6 className='fw-semibold mb-3'>Books Listing</h6>
                                {loadingList ? (
                                    <div className='text-center py-4'>
                                        <div className="spinner-border text-primary" role="status"></div>
                                    </div>
                                ) : books.length === 0 ? (
                                    <p className="text-muted small">No books Found. Try adding new one.</p>
                                ) : (
                                    <div className='table-responsive'>
                                        <table className='table table-striped table-hover align-middle'>
                                            <thead className='small text-muted'>
                                                <tr>
                                                    <th>#</th>
                                                    <th>Cover</th>
                                                    <th>Title</th>
                                                    <th>Author</th>
                                                    <th>Category</th>
                                                    <th>ISBN</th>
                                                    <th>Price</th>
                                                    <th>Qty</th>
                                                    <th className='text-center'>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {books.map((b, index) => (
                                                    <tr key={b.id}>
                                                        <td>{index + 1}</td>
                                                        <td>
                                                            {b.cover_image ? (
                                                                <img 
                                                                    src={`http://127.0.0.1:8000${b.cover_image}`} 
                                                                    alt={b.title}
                                                                    style={{ width: '40px', height: '50px', objectFit: 'cover', cursor: 'pointer' }}
                                                                    className='rounded'
                                                                    onClick={() => openImagePreview(b.cover_image, b.title)}
                                                                />
                                                            ) : (
                                                                <div 
                                                                    className='bg-light rounded d-flex align-items-center justify-content-center'
                                                                    style={{ width: '40px', height: '50px' }}
                                                                >
                                                                    <i className='fa-solid fa-book text-muted'></i>
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td>{b.title}</td>
                                                        <td>{b.author_name}</td>
                                                        <td>{b.category_name}</td>
                                                        <td>{b.isbn}</td>
                                                        <td>Rs. {b.price}</td>
                                                        <td>{b.quantity}</td>
                                                        <td className='text-center d-flex'>
                                                            <button className='btn btn-sm btn-outline-primary me-2'
                                                                onClick={() => startEdit(b)}>
                                                                <i className='fa-solid fa-pen-to-square'></i>Edit
                                                            </button>
                                                            <button className='btn btn-sm btn-outline-danger me-2'
                                                                onClick={() => handleDelete(b.id)}>
                                                                <i className='fa-solid fa-trash-can'></i>Delete
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Image Preview Modal */}
            {previewImage && (
                <div 
                    onClick={closeImagePreview} 
                    style={{ 
                        position: 'fixed', 
                        inset: 0, 
                        backgroundColor: 'rgba(0,0,0,0.7)', 
                        zIndex: 1050, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center'
                    }}
                >
                    <div 
                        style={{ 
                            position: 'relative',
                            maxWidth: '80vw',
                            maxHeight: '80vh',
                            backgroundColor: 'white',
                            padding: '20px',
                            borderRadius: '8px',
                            textAlign: 'center'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button 
                            onClick={closeImagePreview}
                            style={{
                                position: 'absolute',
                                top: '10px',
                                right: '10px',
                                border: 'none',
                                backgroundColor: '#dc3545',
                                color: 'white',
                                borderRadius: '50%',
                                width: '30px',
                                height: '30px',
                                cursor: 'pointer',
                                fontSize: '16px'
                            }}
                        >
                            ✕
                        </button>
                        <h6 className='mb-3' style={{ marginTop: '5px' }}>{previewTitle}</h6>
                        <img 
                            src={previewImage} 
                            alt={previewTitle} 
                            style={{ 
                                maxWidth: '100%', 
                                maxHeight: '70vh', 
                                objectFit: 'contain' 
                            }} 
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageBooks;