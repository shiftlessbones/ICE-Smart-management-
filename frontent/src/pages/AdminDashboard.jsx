import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
    const adminUser = localStorage.getItem("adminUser");
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalBooks: 0,
        totalCategories: 0,
        totalAuthors: 0,
        totalStudents: 0,
        issuedBooks: 0,
        returnedBooks: 0
    });
    const [recentBooks, setRecentBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [previewImage, setPreviewImage] = useState('');
    const [previewTitle, setPreviewTitle] = useState('');

    useEffect(() => {
        if (!adminUser) {
            navigate("/admin-login");
        } else {
            fetchDashboardData();
        }
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [booksRes, categoriesRes, authorsRes, studentsRes, issuedRes] = await Promise.all([
                axios.get("http://127.0.0.1:8000/api/books/"),
                axios.get("http://127.0.0.1:8000/api/categories/"),
                axios.get("http://127.0.0.1:8000/api/authors/"),
                axios.get("http://127.0.0.1:8000/api/students/"),
                axios.get("http://127.0.0.1:8000/api/issued-books/")
            ]);

            const issued = issuedRes.data.filter(b => !b.is_returned);
            const returned = issuedRes.data.filter(b => b.is_returned);

            setStats({
                totalBooks: booksRes.data.length,
                totalCategories: categoriesRes.data.length,
                totalAuthors: authorsRes.data.length,
                totalStudents: studentsRes.data.length,
                issuedBooks: issued.length,
                returnedBooks: returned.length
            });

            // Get 5 most recent books
            setRecentBooks(booksRes.data.slice(0, 5));
        } catch (error) {
            toast.error("Error fetching dashboard data");
        } finally {
            setLoading(false);
        }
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

    const StatCard = ({ icon, label, value, color, path }) => (
        <div className="col-md-4 mb-3">
            <div className={`card border-0 shadow-sm rounded-4 h-100`}>
                <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-start">
                        <div>
                            <p className="text-muted small mb-1">{label}</p>
                            <h3 className="fw-bold mb-0" style={{ color }}>{value}</h3>
                        </div>
                        <div 
                            className="rounded-circle d-flex align-items-center justify-content-center"
                            style={{ width: '50px', height: '50px', background: `${color}20`, color }}
                        >
                            <i className={`fa-solid ${icon} fs-5`}></i>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className='py-5' style={{ background: 'linear-gradient(135deg,#f3f4ff,#fdfbff)', minHeight: '100vh' }}>
            <div className='container'>
                {/* Welcome Section */}
                <div className='row mb-4'>
                    <div className='col-md-12'>
                        <div className='card border-0 shadow-sm rounded-4' style={{ background: 'linear-gradient(135deg,#0d6efd,#0dcaf0)' }}>
                            <div className='card-body p-5'>
                                <h2 className='text-white fw-bold mb-2'>
                                    <i className='fa-solid fa-wave-square me-2'></i>Welcome Back, {adminUser}!
                                </h2>
                                <p className='text-white-50'>Manage your library efficiently. Here's your dashboard overview.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className='row mb-4'>
                    <StatCard icon='fa-book' label='Total Books' value={stats.totalBooks} color='#0d6efd' />
                    <StatCard icon='fa-layer-group' label='Total Categories' value={stats.totalCategories} color='#6f42c1' />
                    <StatCard icon='fa-user-pen' label='Total Authors' value={stats.totalAuthors} color='#20c997' />
                    <StatCard icon='fa-users' label='Total Students' value={stats.totalStudents} color='#fd7e14' />
                    <StatCard icon='fa-arrow-right-arrow-left' label='Issued Books' value={stats.issuedBooks} color='#dc3545' />
                    <StatCard icon='fa-check-circle' label='Returned Books' value={stats.returnedBooks} color='#198754' />
                </div>

                {/* Quick Actions & Recent Books */}
                <div className='row'>
                    {/* Quick Actions */}
                    <div className='col-md-4'>
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <h6 className='fw-semibold mb-3'>
                                    <i className='fa-solid fa-bolt me-2 text-warning'></i>Quick Actions
                                </h6>
                                <div className='d-grid gap-2'>
                                    <button 
                                        className='btn btn-outline-primary btn-sm'
                                        onClick={() => navigate('/admin/books_add')}
                                    >
                                        <i className='fa-solid fa-plus me-2'></i>Add New Book
                                    </button>
                                    <button 
                                        className='btn btn-outline-secondary btn-sm'
                                        onClick={() => navigate('/admin/category_add')}
                                    >
                                        <i className='fa-solid fa-folder-plus me-2'></i>Add Category
                                    </button>
                                    <button 
                                        className='btn btn-outline-info btn-sm'
                                        onClick={() => navigate('/admin/author_add')}
                                    >
                                        <i className='fa-solid fa-user-plus me-2'></i>Add Author
                                    </button>
                                    <button 
                                        className='btn btn-outline-danger btn-sm'
                                        onClick={() => navigate('/admin/issued-books')}
                                    >
                                        <i className='fa-solid fa-arrow-right-arrow-left me-2'></i>Issue Book
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Status Summary */}
                        <div className='card border-0 shadow-sm rounded-4 mt-3'>
                            <div className='card-body p-4'>
                                <h6 className='fw-semibold mb-3'>
                                    <i className='fa-solid fa-chart-pie me-2 text-info'></i>Status Summary
                                </h6>
                                <div className='mb-3'>
                                    <div className='d-flex justify-content-between mb-2'>
                                        <small className='text-muted'>Library Completeness</small>
                                        <small className='fw-semibold'>80%</small>
                                    </div>
                                    <div className='progress rounded-3'>
                                        <div 
                                            className='progress-bar bg-success' 
                                            style={{ width: '80%' }}
                                        ></div>
                                    </div>
                                </div>
                                <small className='text-muted'>All systems operational</small>
                            </div>
                        </div>
                    </div>

                    {/* Recent Books */}
                    <div className='col-md-8'>
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <div className='d-flex justify-content-between align-items-center mb-3'>
                                    <h6 className='fw-semibold mb-0'>
                                        <i className='fa-solid fa-book me-2 text-primary'></i>Recently Added Books
                                    </h6>
                                    <button 
                                        className='btn btn-link btn-sm text-primary'
                                        onClick={() => navigate('/admin/books_manage')}
                                    >
                                        View All →
                                    </button>
                                </div>

                                {loading ? (
                                    <div className='text-center py-4'>
                                        <div className='spinner-border text-primary' role='status'></div>
                                    </div>
                                ) : recentBooks.length === 0 ? (
                                    <p className='text-muted small text-center py-3'>No books added yet</p>
                                ) : (
                                    <div className='table-responsive'>
                                        <table className='table table-hover table-sm'>
                                            <thead className='small text-muted'>
                                                <tr>
                                                    <th>Title</th>
                                                    <th>Author</th>
                                                    <th>Category</th>
                                                    <th>Price</th>
                                                    <th className='text-center'>Stock</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {recentBooks.map((book) => (
                                                    <tr key={book.id}>
                                                        <td className='small'>
                                                            <div className='d-flex align-items-center gap-2'>
                                                                {book.cover_image ? (
                                                                    <img 
                                                                        src={`http://127.0.0.1:8000${book.cover_image}`} 
                                                                        alt={book.title}
                                                                        style={{ width: '25px', height: '35px', objectFit: 'cover', cursor: 'pointer' }}
                                                                        className='rounded'
                                                                        onClick={() => openImagePreview(book.cover_image, book.title)}
                                                                    />
                                                                ) : (
                                                                    <i className='fa-solid fa-book text-muted'></i>
                                                                )}
                                                                <span>{book.title}</span>
                                                            </div>
                                                        </td>
                                                        <td className='small'>{book.author_name}</td>
                                                        <td className='small'>{book.category_name}</td>
                                                        <td className='small'>Rs. {book.price}</td>
                                                        <td className='text-center'>
                                                            <span className={`badge ${book.quantity > 0 ? 'bg-success' : 'bg-danger'}`}>
                                                                {book.quantity}
                                                            </span>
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

                {/* Features Overview */}
                <div className='row mt-4'>
                    <div className='col-md-12'>
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <h6 className='fw-semibold mb-4'>
                                    <i className='fa-solid fa-star me-2 text-warning'></i>Features Overview
                                </h6>
                                <div className='row'>
                                    <div className='col-md-3 text-center mb-3'>
                                        <div className='mb-2'>
                                            <i className='fa-solid fa-book fs-3 text-primary'></i>
                                        </div>
                                        <p className='small fw-semibold mb-1'>Book Management</p>
                                        <small className='text-muted'>Add, edit & delete books</small>
                                    </div>
                                    <div className='col-md-3 text-center mb-3'>
                                        <div className='mb-2'>
                                            <i className='fa-solid fa-arrow-right-arrow-left fs-3 text-danger'></i>
                                        </div>
                                        <p className='small fw-semibold mb-1'>Issue Management</p>
                                        <small className='text-muted'>Track book issuance</small>
                                    </div>
                                    <div className='col-md-3 text-center mb-3'>
                                        <div className='mb-2'>
                                            <i className='fa-solid fa-users fs-3 text-success'></i>
                                        </div>
                                        <p className='small fw-semibold mb-1'>Student Tracking</p>
                                        <small className='text-muted'>Manage students</small>
                                    </div>
                                    <div className='col-md-3 text-center mb-3'>
                                        <div className='mb-2'>
                                            <i className='fa-solid fa-key fs-3 text-warning'></i>
                                        </div>
                                        <p className='small fw-semibold mb-1'>Security</p>
                                        <small className='text-muted'>Change password</small>
                                    </div>
                                </div>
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

export default AdminDashboard;