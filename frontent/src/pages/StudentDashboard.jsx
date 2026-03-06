import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

const StudentDashboard = () => {
    const [issuedBooks, setIssuedBooks] = useState([]);
    const [books, setBooks] = useState([]);
    const [bookRequests, setBookRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('books');
    const [previewImage, setPreviewImage] = useState('');
    const [previewTitle, setPreviewTitle] = useState('');
    const navigate = useNavigate();

    const studentUser = localStorage.getItem('studentUser');
    const studentId = localStorage.getItem('studentId');

    useEffect(() => {
        if (!studentUser || !studentId) {
            navigate('/user-login');
            return;
        }
        fetchMyIssuedBooks();
        fetchBooks();
        fetchMyBookRequests();
    }, []);

    const fetchMyIssuedBooks = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://127.0.0.1:8000/api/issued-books/');
            const myBooks = response.data.filter((item) => item.student_id === studentId);
            setIssuedBooks(myBooks);
        } catch (error) {
            toast.error('Error fetching your issued books');
        } finally {
            setLoading(false);
        }
    };

    const fetchBooks = async () => {
        try {
            const response = await axios.get('http://127.0.0.1:8000/api/books/');
            setBooks(response.data);
        } catch (error) {
            toast.error('Error fetching books');
        }
    };

    const fetchMyBookRequests = async () => {
        try {
            const response = await axios.get('http://127.0.0.1:8000/api/book-requests/');
            const myRequests = response.data.filter((req) => req.student_id === studentId);
            setBookRequests(myRequests);
        } catch (error) {
            toast.error('Error fetching book requests');
        }
    };

    const handleRequestBook = async (book) => {
        try {
            const response = await axios.post('http://127.0.0.1:8000/api/request-book/', {
                student_id: studentId,
                book_id: book.id,
            });
            if (response.data.success) {
                toast.success(response.data.message);
                fetchMyBookRequests();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to request book');
        }
    };

    const handleCancelRequest = async (requestId) => {
        try {
            const response = await axios.delete(`http://127.0.0.1:8000/api/cancel-request/${requestId}/`);
            if (response.data.success) {
                toast.success(response.data.message);
                fetchMyBookRequests();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            toast.error('Failed to cancel request');
        }
    };

    const stats = useMemo(() => {
        const total = issuedBooks.length;
        const active = issuedBooks.filter((book) => !book.is_returned).length;
        const returned = issuedBooks.filter((book) => book.is_returned).length;
        const totalFine = issuedBooks.reduce((sum, book) => sum + Number(book.fine || 0), 0);
        const totalBooks = books.length;
        const availableBooks = books.filter(b => b.quantity > 0 && !b.is_issued).length;
        return { total, active, returned, totalFine, totalBooks, availableBooks };
    }, [issuedBooks, books]);

    const bookCoverById = useMemo(() => {
        const map = {};
        books.forEach((book) => {
            map[book.id] = book.cover_image || null;
        });
        return map;
    }, [books]);

    const bookCoverByIsbn = useMemo(() => {
        const map = {};
        books.forEach((book) => {
            if (book.isbn) {
                map[book.isbn] = book.cover_image || null;
            }
        });
        return map;
    }, [books]);

    const bookPdfById = useMemo(() => {
        const map = {};
        books.forEach((book) => {
            map[book.id] = {
                pdf_file: book.pdf_file || null,
                pdf_link: book.pdf_link || null,
            };
        });
        return map;
    }, [books]);

    const bookPdfByIsbn = useMemo(() => {
        const map = {};
        books.forEach((book) => {
            if (book.isbn) {
                map[book.isbn] = {
                    pdf_file: book.pdf_file || null,
                    pdf_link: book.pdf_link || null,
                };
            }
        });
        return map;
    }, [books]);

    const getImageUrl = (coverImage) => {
        if (!coverImage) return null;
        if (coverImage.startsWith('http://') || coverImage.startsWith('https://')) {
            return coverImage;
        }
        return `http://127.0.0.1:8000${coverImage}`;
    };

    const getPdfUrl = (pdfFile, pdfLink) => {
        if (pdfLink) return pdfLink;
        if (!pdfFile) return null;
        if (pdfFile.startsWith('http://') || pdfFile.startsWith('https://')) {
            return pdfFile;
        }
        return `http://127.0.0.1:8000${pdfFile}`;
    };

    const openImagePreview = (imageUrl, title) => {
        if (!imageUrl) return;
        setPreviewImage(imageUrl);
        setPreviewTitle(title || 'Book Cover');
    };

    const closeImagePreview = () => {
        setPreviewImage('');
        setPreviewTitle('');
    };

    return (
        <div className='py-5' style={{ background: 'linear-gradient(135deg,#f3f4ff,#fdfbff)', minHeight: '100vh' }}>
            <div className='container'>
                <div className='row mb-4'>
                    <div className='col-md-11 mx-auto'>
                        <h4 className='fw-semibold mb-1'>
                            <i className='fa-solid fa-user-graduate text-primary me-2'></i>
                            Student Dashboard
                        </h4>
                        <p className='text-muted small mb-0'>
                            Welcome, <span className='fw-semibold'>{studentUser}</span> ({studentId})
                        </p>
                    </div>
                </div>

                {/* Statistics Cards - 6 cards */}
                <div className='row g-3 mb-4'>
                    <div className='col-md-3'>
                        <div className='card border-0 shadow-sm rounded-4 bg-info text-white'>
                            <div className='card-body p-3'>
                                <h6 className='small mb-1'>Total Books</h6>
                                <h3 className='mb-0'>{stats.totalBooks}</h3>
                            </div>
                        </div>
                    </div>
                    <div className='col-md-3'>
                        <div className='card border-0 shadow-sm rounded-4 bg-success text-white'>
                            <div className='card-body p-3'>
                                <h6 className='small mb-1'>Available</h6>
                                <h3 className='mb-0'>{stats.availableBooks}</h3>
                            </div>
                        </div>
                    </div>
                    <div className='col-md-3'>
                        <div className='card border-0 shadow-sm rounded-4 bg-primary text-white'>
                            <div className='card-body p-3'>
                                <h6 className='small mb-1'>My Books</h6>
                                <h3 className='mb-0'>{stats.total}</h3>
                            </div>
                        </div>
                    </div>
                    <div className='col-md-3'>
                        <div className='card border-0 shadow-sm rounded-4 bg-warning'>
                            <div className='card-body p-3'>
                                <h6 className='small mb-1'>Pending Requests</h6>
                                <h3 className='mb-0'>{bookRequests.filter(r => r.status === 'pending').length}</h3>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabbed Interface */}
                <div className='row'>
                    <div className='col-md-11 mx-auto'>
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-header bg-white border-0'>
                                <ul className='nav nav-tabs card-header-tabs'>
                                    <li className='nav-item'>
                                        <button
                                            className={`nav-link ${activeTab === 'books' ? 'active' : ''}`}
                                            onClick={() => setActiveTab('books')}
                                        >
                                            <i className='fa-solid fa-book me-2'></i>All Books
                                        </button>
                                    </li>
                                    <li className='nav-item'>
                                        <button
                                            className={`nav-link ${activeTab === 'requests' ? 'active' : ''}`}
                                            onClick={() => setActiveTab('requests')}
                                        >
                                            <i className='fa-solid fa-clipboard-list me-2'></i>My Requests
                                        </button>
                                    </li>
                                    <li className='nav-item'>
                                        <button
                                            className={`nav-link ${activeTab === 'mybooks' ? 'active' : ''}`}
                                            onClick={() => setActiveTab('mybooks')}
                                        >
                                            <i className='fa-solid fa-bookmark me-2'></i>My Issued Books
                                        </button>
                                    </li>
                                </ul>
                            </div>
                            <div className='card-body p-4'>
                                {/* All Books Tab */}
                                {activeTab === 'books' && (
                                    <div className='table-responsive'>
                                        <h5 className='fw-semibold mb-3'>
                                            <i className='fa-solid fa-book text-info me-2'></i>
                                            Browse All Books
                                        </h5>
                                        <table className='table table-striped table-hover align-middle'>
                                            <thead className='table-light'>
                                                <tr>
                                                    <th className='small'>#</th>
                                                    <th className='small'>Title</th>
                                                    <th className='small'>Cover</th>
                                                    <th className='small'>Category</th>
                                                    <th className='small'>Author</th>
                                                    <th className='small'>ISBN</th>
                                                    <th className='small'>PDF</th>
                                                    <th className='small'>Quantity</th>
                                                    <th className='small'>Status</th>
                                                    <th className='small'>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {books.length === 0 ? (
                                                    <tr>
                                                        <td colSpan='10' className='text-center text-muted small py-4'>
                                                            No books available
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    books.map((book, index) => (
                                                        <tr key={book.id}>
                                                            <td className='small'>{index + 1}</td>
                                                            <td className='small fw-medium'>{book.title}</td>
                                                            <td className='small'>
                                                                {book.cover_image ? (
                                                                    <img
                                                                        src={getImageUrl(book.cover_image)}
                                                                        alt={book.title}
                                                                        style={{ width: '64px', height: '88px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer' }}
                                                                        onClick={() => openImagePreview(getImageUrl(book.cover_image), book.title)}
                                                                    />
                                                                ) : (
                                                                    <span className='text-muted small'>No Image</span>
                                                                )}
                                                            </td>
                                                            <td className='small'>{book.category_name || '-'}</td>
                                                            <td className='small'>{book.author_name || '-'}</td>
                                                            <td className='small'>{book.isbn || '-'}</td>
                                                            <td className='small'>
                                                                {getPdfUrl(book.pdf_file, book.pdf_link) ? (
                                                                    <a
                                                                        className='btn btn-sm btn-outline-primary'
                                                                        href={getPdfUrl(book.pdf_file, book.pdf_link)}
                                                                        target='_blank'
                                                                        rel='noreferrer'
                                                                    >
                                                                        <i className='fa-solid fa-file-pdf me-1'></i>View
                                                                    </a>
                                                                ) : (
                                                                    <span className='text-muted small'>No PDF</span>
                                                                )}
                                                            </td>
                                                            <td className='small'>{book.quantity}</td>
                                                            <td className='small'>
                                                                {book.quantity > 0 && !book.is_issued ? (
                                                                    <span className='badge bg-success'>Available</span>
                                                                ) : (
                                                                    <span className='badge bg-danger'>Not Available</span>
                                                                )}
                                                            </td>
                                                            <td className='small'>
                                                                {book.quantity > 0 && !book.is_issued ? (
                                                                    <button
                                                                        className='btn btn-sm btn-primary'
                                                                        onClick={() => handleRequestBook(book)}
                                                                    >
                                                                        <i className='fa-solid fa-hand me-1'></i>Request
                                                                    </button>
                                                                ) : (
                                                                    <span className='text-muted small'>Not Available</span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* My Requests Tab */}
                                {activeTab === 'requests' && (
                                    <div className='table-responsive'>
                                        <h5 className='fw-semibold mb-3'>
                                            <i className='fa-solid fa-clipboard-list text-warning me-2'></i>
                                            My Book Requests
                                        </h5>
                                        {bookRequests.length === 0 ? (
                                            <p className='text-muted small text-center py-4 mb-0'>No book requests found.</p>
                                        ) : (
                                            <table className='table table-striped table-hover align-middle'>
                                                <thead className='table-light'>
                                                    <tr>
                                                        <th className='small'>#</th>
                                                        <th className='small'>Book Title</th>
                                                        <th className='small'>Cover</th>
                                                        <th className='small'>Category</th>
                                                        <th className='small'>Author</th>
                                                        <th className='small'>PDF</th>
                                                        <th className='small'>Request Date</th>
                                                        <th className='small'>Status</th>
                                                        <th className='small'>Admin Remark</th>
                                                        <th className='small'>Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {bookRequests.map((request, index) => (
                                                        <tr key={request.id}>
                                                            <td className='small'>{index + 1}</td>
                                                            <td className='small fw-medium'>{request.book_title}</td>
                                                            <td className='small'>
                                                                {bookCoverById[request.book] ? (
                                                                    <img
                                                                        src={getImageUrl(bookCoverById[request.book])}
                                                                        alt={request.book_title}
                                                                        style={{ width: '64px', height: '88px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer' }}
                                                                        onClick={() => openImagePreview(getImageUrl(bookCoverById[request.book]), request.book_title)}
                                                                    />
                                                                ) : (
                                                                    <span className='text-muted small'>No Image</span>
                                                                )}
                                                            </td>
                                                            <td className='small'>{request.category_name || '-'}</td>
                                                            <td className='small'>{request.author_name || '-'}</td>
                                                            <td className='small'>
                                                                {bookPdfById[request.book] && getPdfUrl(bookPdfById[request.book].pdf_file, bookPdfById[request.book].pdf_link) ? (
                                                                    <a
                                                                        className='btn btn-sm btn-outline-primary'
                                                                        href={getPdfUrl(bookPdfById[request.book].pdf_file, bookPdfById[request.book].pdf_link)}
                                                                        target='_blank'
                                                                        rel='noreferrer'
                                                                    >
                                                                        <i className='fa-solid fa-file-pdf me-1'></i>View
                                                                    </a>
                                                                ) : (
                                                                    <span className='text-muted small'>No PDF</span>
                                                                )}
                                                            </td>
                                                            <td className='small'>{new Date(request.request_date).toLocaleDateString()}</td>
                                                            <td className='small'>
                                                                {request.status === 'pending' && (
                                                                    <span className='badge bg-warning text-dark'>Pending</span>
                                                                )}
                                                                {request.status === 'approved' && (
                                                                    <span className='badge bg-success'>Approved</span>
                                                                )}
                                                                {request.status === 'rejected' && (
                                                                    <span className='badge bg-danger'>Rejected</span>
                                                                )}
                                                            </td>
                                                            <td className='small'>{request.admin_remark || '-'}</td>
                                                            <td className='small'>
                                                                {request.status === 'pending' && (
                                                                    <button
                                                                        className='btn btn-sm btn-danger'
                                                                        onClick={() => handleCancelRequest(request.id)}
                                                                    >
                                                                        <i className='fa-solid fa-times me-1'></i>Cancel
                                                                    </button>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        )}
                                    </div>
                                )}

                                {/* My Issued Books Tab */}
                                {activeTab === 'mybooks' && (
                                    <>
                                        <h5 className='fw-semibold mb-3'>
                                            <i className='fa-solid fa-bookmark text-success me-2'></i>
                                            My Issued Books
                                        </h5>

                                        {loading ? (
                                            <div className='text-center py-4'>
                                                <div className='spinner-border text-primary' role='status'></div>
                                            </div>
                                        ) : issuedBooks.length === 0 ? (
                                            <p className='text-muted small text-center py-4 mb-0'>No issued books found.</p>
                                        ) : (
                                            <div className='table-responsive'>
                                                <table className='table table-striped table-hover align-middle'>
                                                    <thead className='table-light'>
                                                        <tr>
                                                            <th className='small'>#</th>
                                                            <th className='small'>Book</th>
                                                            <th className='small'>Cover</th>
                                                            <th className='small'>Category</th>
                                                            <th className='small'>Author</th>
                                                            <th className='small'>ISBN</th>
                                                            <th className='small'>PDF</th>
                                                            <th className='small'>Status</th>
                                                            <th className='small'>Issued Date</th>
                                                            <th className='small'>Due Date</th>
                                                            <th className='small'>Returned Date</th>
                                                            <th className='small'>Late Days</th>
                                                            <th className='small'>Fine</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {issuedBooks.map((issued, index) => (
                                                            <tr key={issued.id}>
                                                                <td className='small'>{index + 1}</td>
                                                                <td className='small fw-medium'>{issued.book || issued.book_title}</td>
                                                                <td className='small'>
                                                                    {bookCoverByIsbn[issued.isbn] ? (
                                                                        <img
                                                                            src={getImageUrl(bookCoverByIsbn[issued.isbn])}
                                                                            alt={issued.book || issued.book_title}
                                                                            style={{ width: '64px', height: '88px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer' }}
                                                                            onClick={() => openImagePreview(getImageUrl(bookCoverByIsbn[issued.isbn]), issued.book || issued.book_title)}
                                                                        />
                                                                    ) : (
                                                                        <span className='text-muted small'>No Image</span>
                                                                    )}
                                                                </td>
                                                                <td className='small'>{issued.category_name || '-'}</td>
                                                                <td className='small'>{issued.author_name || '-'}</td>
                                                                <td className='small'>{issued.isbn || '-'}</td>
                                                                <td className='small'>
                                                                    {bookPdfByIsbn[issued.isbn] && getPdfUrl(bookPdfByIsbn[issued.isbn].pdf_file, bookPdfByIsbn[issued.isbn].pdf_link) ? (
                                                                        <a
                                                                            className='btn btn-sm btn-outline-primary'
                                                                            href={getPdfUrl(bookPdfByIsbn[issued.isbn].pdf_file, bookPdfByIsbn[issued.isbn].pdf_link)}
                                                                            target='_blank'
                                                                            rel='noreferrer'
                                                                        >
                                                                            <i className='fa-solid fa-file-pdf me-1'></i>View
                                                                        </a>
                                                                    ) : (
                                                                        <span className='text-muted small'>No PDF</span>
                                                                    )}
                                                                </td>
                                                                <td className='small'>
                                                                    {issued.is_returned ? (
                                                                        <span className='badge bg-success'>Returned</span>
                                                                    ) : (
                                                                        <span className='badge bg-warning text-dark'>Issued</span>
                                                                    )}
                                                                </td>
                                                                <td className='small'>{new Date(issued.issued_at).toLocaleDateString()}</td>
                                                                <td className='small'>
                                                                    {issued.due_date ? new Date(issued.due_date).toLocaleDateString() : '-'}
                                                                </td>
                                                                <td className='small'>
                                                                    {issued.returned_at ? new Date(issued.returned_at).toLocaleDateString() : '-'}
                                                                </td>
                                                                <td className='small'>
                                                                    {issued.late_days > 0 ? (
                                                                        <span className='text-danger fw-bold'>{issued.late_days}</span>
                                                                    ) : '-'}
                                                                </td>
                                                                <td className='small'>
                                                                    {issued.fine > 0 ? (
                                                                        <span className='text-danger fw-bold'>Rs. {issued.fine}</span>
                                                                    ) : 'Rs. 0'}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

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
                        justifyContent: 'center',
                        padding: '20px'
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className='bg-white rounded-4 shadow-lg p-3'
                        style={{ maxWidth: '90vw', maxHeight: '90vh' }}
                    >
                        <div className='d-flex justify-content-between align-items-center mb-2'>
                            <h6 className='mb-0 fw-semibold'>{previewTitle}</h6>
                            <button className='btn btn-sm btn-outline-secondary' onClick={closeImagePreview}>
                                <i className='fa-solid fa-xmark'></i>
                            </button>
                        </div>
                        <img
                            src={previewImage}
                            alt={previewTitle}
                            style={{ maxWidth: '80vw', maxHeight: '78vh', objectFit: 'contain', borderRadius: '8px' }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentDashboard;
