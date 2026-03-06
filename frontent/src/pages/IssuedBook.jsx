import React, { useMemo, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const IssuedBooks = () => {
    const [issuedBooks, setIssuedBooks] = useState([]);
    const [loadingList, setLoadingList] = useState(false);
    const [fineInputs, setFineInputs] = useState({});

    const requestIssuedCount = useMemo(
        () => issuedBooks.filter((item) => (item.remark || '').startsWith('Issued via approved request #')).length,
        [issuedBooks]
    );
    const directIssuedCount = useMemo(
        () => issuedBooks.length - requestIssuedCount,
        [issuedBooks, requestIssuedCount]
    );

    const navigate = useNavigate();
    const adminUser = localStorage.getItem("adminUser");

    useEffect(() => {
        if (!adminUser) {
            navigate("/admin-login");
        } else {
            fetchIssuedBooks();
        }
    }, []);

    const fetchIssuedBooks = async () => {
        setLoadingList(true);
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/issued-books/");
            setIssuedBooks(response.data);
        } catch (error) {
            toast.error("Error fetching issued books");
        } finally {
            setLoadingList(false);
        }
    };

    const handleReturnBook = async (id) => {
        const fineAmount = fineInputs[id] !== undefined ? fineInputs[id] : 0;
        const ok = window.confirm("Mark this book as returned?");
        if (!ok) return;
        try {
            const response = await axios.put(`http://127.0.0.1:8000/api/return-book/${id}/`, {
                fine: fineAmount
            });
            if (response.data.success) {
                toast.success(response.data.message || "Book returned successfully");
                setFineInputs((prev) => {
                    const next = { ...prev };
                    delete next[id];
                    return next;
                });
                fetchIssuedBooks();
            } else {
                toast.error(response.data.message || "Failed to mark as returned");
            }
        } catch (error) {
            toast.error("Something went wrong");
        }
    };

    const handleDeleteIssuedRecord = async (id) => {
        const ok = window.confirm("Delete this returned issued record?");
        if (!ok) return;

        try {
            const response = await axios.delete(`http://127.0.0.1:8000/api/delete-issued-book/${id}/`);
            if (response.data.success) {
                toast.success(response.data.message || "Issued record deleted successfully");
                fetchIssuedBooks();
            } else {
                toast.error(response.data.message || "Failed to delete record");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Something went wrong");
        }
    };

    return (
        <div className='py-5' style={{ background: 'linear-gradient(135deg,#f3f4ff,#fdfbff)', minHeight: '100vh' }}>
            <div className='container'>
                <div className='row mb-4'>
                    <div className='col-md-11 mx-auto d-flex justify-content-between align-items-center'>
                        <div className='mb-4'>
                            <h4 className='fw-semibold mb-1'>
                                <i className='fa-solid fa-book-open text-primary me-2'></i>Issued Books Management
                            </h4>
                            <p className='text-muted small'>View all issued books with student details, categories, and authors</p>
                        </div>
                        <div className='d-flex gap-2'>
                            <button
                                className='btn btn-outline-primary btn-sm'
                                onClick={() => navigate('/admin/book-requests')}
                            >
                                <i className='fa-solid fa-clipboard-list me-1'></i> Manage Requests
                            </button>
                        </div>
                    </div>
                </div>

                {/* Statistics Summary */}
                <div className="row mb-4">
                    <div className="col-md-11 mx-auto">
                        <div className="row g-3">
                            <div className="col-md-2">
                                <div className="card border-0 shadow-sm rounded-4 bg-primary text-white">
                                    <div className="card-body p-3">
                                        <h6 className="small mb-1">Total Issued</h6>
                                        <h3 className="mb-0">{issuedBooks.length}</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-2">
                                <div className="card border-0 shadow-sm rounded-4 bg-warning">
                                    <div className="card-body p-3">
                                        <h6 className="small mb-1">Currently Issued</h6>
                                        <h3 className="mb-0">{issuedBooks.filter(b => !b.is_returned).length}</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-2">
                                <div className="card border-0 shadow-sm rounded-4 bg-success text-white">
                                    <div className="card-body p-3">
                                        <h6 className="small mb-1">Returned</h6>
                                        <h3 className="mb-0">{issuedBooks.filter(b => b.is_returned).length}</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-2">
                                <div className="card border-0 shadow-sm rounded-4 bg-info">
                                    <div className="card-body p-3">
                                        <h6 className="small mb-1">Unique Students</h6>
                                        <h3 className="mb-0">{new Set(issuedBooks.filter(b => !b.is_returned).map(b => b.student_id)).size}</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-2">
                                <div className="card border-0 shadow-sm rounded-4 bg-secondary text-white">
                                    <div className="card-body p-3">
                                        <h6 className="small mb-1">Via Requests</h6>
                                        <h3 className="mb-0">{requestIssuedCount}</h3>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row">
                          <div className="col-md-11 mx-auto">
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <h5 className='fw-semibold mb-4'>
                                    <i className='fa-solid fa-list-check text-success me-2'></i>
                                    All Issued Books
                                </h5>
                                {loadingList ? (
                                    <div className='text-center py-4'>
                                        <div className="spinner-border text-primary" role="status"></div>
                                    </div>
                                ) : issuedBooks.length === 0 ? (
                                    <p className="text-muted small text-center py-4">No issued books found.</p>
                                ) : (
                                    <div className='table-responsive'>
                                        <table className='table table-striped table-hover align-middle'>
                                            <thead className='table-light'>
                                                <tr>
                                                    <th className='small'>#</th>
                                                    <th className='small'>Student ID</th>
                                                    <th className='small'>Student Name</th>
                                                    <th className='small'>Book Title</th>
                                                    <th className='small'>Category</th>
                                                    <th className='small'>Author</th>
                                                    <th className='small'>ISBN</th>
                                                    <th className='small'>Issued Date</th>
                                                    <th className='small'>Issue Type</th>
                                                    <th className='small'>Due Date</th>
                                                    <th className='small'>Status</th>
                                                    <th className='small'>Returned Date</th>
                                                    <th className='small'>Late Days</th>
                                                    <th className='small'>Fine</th>
                                                    <th className='small'>Set Fine</th>
                                                    <th className='small text-center'>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {issuedBooks.map((issued, index) => {
                                                    // Count how many books this student has issued (active)
                                                    const studentActiveBooks = issuedBooks.filter(
                                                        item => item.student_id === issued.student_id && !item.is_returned
                                                    ).length;
                                                    
                                                    return (
                                                        <tr key={issued.id}>
                                                            <td className='small'>{index + 1}</td>
                                                            <td className='small fw-medium text-primary'>{issued.student_id}</td>
                                                            <td className='small'>
                                                                {issued.student_name}
                                                                <br/>
                                                                <span className='badge bg-info text-dark'>
                                                                    {studentActiveBooks} book{studentActiveBooks !== 1 ? 's' : ''} issued
                                                                </span>
                                                            </td>
                                                            <td className='small'>{issued.book_title}</td>
                                                            <td className='small'>{issued.category_name || '-'}</td>
                                                            <td className='small'>{issued.author_name || '-'}</td>
                                                            <td className='small'>{issued.isbn || '-'}</td>
                                                            <td className='small'>{new Date(issued.issued_at).toLocaleDateString()}</td>
                                                            <td className='small'>
                                                                {(issued.remark || '').startsWith('Issued via approved request #') ? (
                                                                    <span className='badge bg-secondary'>Request</span>
                                                                ) : (
                                                                    <span className='badge bg-dark'>Direct</span>
                                                                )}
                                                            </td>
                                                            <td className='small'>{issued.due_date ? new Date(issued.due_date).toLocaleDateString() : '-'}</td>
                                                            <td className='small'>
                                                                {issued.is_returned ? (
                                                                    <span className='badge bg-success'>Returned</span>
                                                                ) : (
                                                                    <span className='badge bg-warning text-dark'>Issued</span>
                                                                )}
                                                            </td>
                                                            <td className='small'>
                                                                {issued.returned_at ? new Date(issued.returned_at).toLocaleDateString() : '-'}
                                                            </td>
                                                            <td className='small'>{issued.late_days || 0}</td>
                                                            <td className='small'>Rs. {issued.fine || 0}</td>
                                                            <td className='small'>
                                                                {!issued.is_returned ? (
                                                                    <input
                                                                        type='number'
                                                                        min='0'
                                                                        className='form-control form-control-sm'
                                                                        style={{ minWidth: '110px' }}
                                                                        value={fineInputs[issued.id] ?? 0}
                                                                        onChange={(e) => setFineInputs((prev) => ({
                                                                            ...prev,
                                                                            [issued.id]: e.target.value
                                                                        }))}
                                                                    />
                                                                ) : (
                                                                    <span className='text-muted'>-</span>
                                                                )}
                                                            </td>
                                                            <td className='small text-center'>
                                                                {!issued.is_returned && (
                                                                    <button
                                                                        className='btn btn-sm btn-outline-success'
                                                                        onClick={() => handleReturnBook(issued.id)}
                                                                    >
                                                                        <i className='fa-solid fa-check-circle me-1'></i>Return
                                                                    </button>
                                                                )}
                                                                {issued.is_returned && (
                                                                    <button
                                                                        className='btn btn-sm btn-outline-danger'
                                                                        onClick={() => handleDeleteIssuedRecord(issued.id)}
                                                                    >
                                                                        <i className='fa-solid fa-trash me-1'></i>Delete
                                                                    </button>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IssuedBooks;