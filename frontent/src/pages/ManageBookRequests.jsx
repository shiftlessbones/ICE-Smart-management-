import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const ManageBookRequests = () => {
    const [bookRequests, setBookRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [adminRemark, setAdminRemark] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    useEffect(() => {
        fetchBookRequests();
    }, []);

    const fetchBookRequests = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://127.0.0.1:8000/api/book-requests/');
            setBookRequests(response.data);
        } catch (error) {
            toast.error('Error fetching book requests');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (requestId) => {
        try {
            const response = await axios.put(`http://127.0.0.1:8000/api/approve-request/${requestId}/`, {
                admin_remark: adminRemark,
            });
            if (response.data.success) {
                toast.success(response.data.message);
                fetchBookRequests();
                setSelectedRequest(null);
                setAdminRemark('');
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to approve request');
        }
    };

    const handleReject = async (requestId) => {
        if (!adminRemark.trim()) {
            toast.error('Please provide a remark for rejection');
            return;
        }
        try {
            const response = await axios.put(`http://127.0.0.1:8000/api/reject-request/${requestId}/`, {
                admin_remark: adminRemark,
            });
            if (response.data.success) {
                toast.success(response.data.message);
                fetchBookRequests();
                setSelectedRequest(null);
                setAdminRemark('');
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            toast.error('Failed to reject request');
        }
    };

    const filteredRequests =
        filterStatus === 'all'
            ? bookRequests
            : bookRequests.filter((req) => req.status === filterStatus);

    const stats = {
        total: bookRequests.length,
        pending: bookRequests.filter((r) => r.status === 'pending').length,
        approved: bookRequests.filter((r) => r.status === 'approved').length,
        rejected: bookRequests.filter((r) => r.status === 'rejected').length,
    };

    return (
        <div className='py-5' style={{ background: 'linear-gradient(135deg,#f3f4ff,#fdfbff)', minHeight: '100vh' }}>
        <div className='container'>
            <div className='row mb-4'>
             <div className='mb-4 text-center'>

                <div className='col-md-8 mx-auto d-flex justify-content-between align-items-center'>
                            <h4 className='text-center mb-4'>
                                <i className='fa-solid fa-clipboard-list me-2'></i>Manage Book Requests
                            </h4>
                            <p className='text-center text-muted mb-4'>
                                View, approve or reject book requests from students
                            </p>
                </div>

                            <div className='row mb-4'>
                                <div className='col-md-3'>
                                    <div className='card text-center shadow-sm border-0'>
                                        <div className='card-body'>
                                            <h6 className='card-title text-muted small mb-2'>Total Requests</h6>
                                            <h3 className='text-primary mb-0'>{stats.total}</h3>
                                        </div>
                                    </div>
                                </div>
                                <div className='col-md-3'>
                                    <div className='card text-center shadow-sm border-0'>
                                        <div className='card-body'>
                                            <h6 className='card-title text-muted small mb-2'>Pending</h6>
                                            <h3 className='text-warning mb-0'>{stats.pending}</h3>
                                        </div>
                                    </div>
                                </div>
                                <div className='col-md-3'>
                                    <div className='card text-center shadow-sm border-0'>
                                        <div className='card-body'>
                                            <h6 className='card-title text-muted small mb-2'>Approved</h6>
                                            <h3 className='text-success mb-0'>{stats.approved}</h3>
                                        </div>
                                    </div>
                                </div>
                                <div className='col-md-3'>
                                    <div className='card text-center shadow-sm border-0'>
                                        <div className='card-body'>
                                            <h6 className='card-title text-muted small mb-2'>Rejected</h6>
                                            <h3 className='text-danger mb-0'>{stats.rejected}</h3>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className='card shadow-lg mb-4'>
                                <div className='card-body'>
                                    <div className='btn-group' role='group'>
                                        <button
                                            className={`btn ${filterStatus === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                                            onClick={() => setFilterStatus('all')}
                                        >
                                            All Requests
                                        </button>
                                        <button
                                            className={`btn ${filterStatus === 'pending' ? 'btn-warning' : 'btn-outline-warning'}`}
                                            onClick={() => setFilterStatus('pending')}
                                        >
                                            Pending
                                        </button>
                                        <button
                                            className={`btn ${filterStatus === 'approved' ? 'btn-success' : 'btn-outline-success'}`}
                                            onClick={() => setFilterStatus('approved')}
                                        >
                                            Approved
                                        </button>
                                        <button
                                            className={`btn ${filterStatus === 'rejected' ? 'btn-danger' : 'btn-outline-danger'}`}
                                            onClick={() => setFilterStatus('rejected')}
                                        >
                                            Rejected
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className='card shadow-lg'>
                                <div className='card-header bg-white'>
                                    <h5 className='mb-0'>Book Requests</h5>
                                </div>
                                <div className='card-body'>
                                    {loading ? (
                                        <div className='text-center py-5'>
                                            <div className='spinner-border text-primary' role='status'>
                                                <span className='visually-hidden'>Loading...</span>
                                            </div>
                                        </div>
                                    ) : filteredRequests.length === 0 ? (
                                        <div className='alert alert-info text-center'>No book requests found.</div>
                                    ) : (
                                        <div className='table-responsive'>
                                            <table className='table table-hover table-striped align-middle'>
                                                <thead className='table-dark'>
                                                    <tr>
                                                        <th>#</th>
                                                        <th>Student ID</th>
                                                        <th>Student Name</th>
                                                        <th>Book Title</th>
                                                        <th>Category</th>
                                                        <th>Author</th>
                                                        <th>Request Date</th>
                                                        <th>Status</th>
                                                        <th>Admin Remark</th>
                                                        <th>Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredRequests.map((request, index) => (
                                                        <tr key={request.id}>
                                                            <td>{index + 1}</td>
                                                            <td>
                                                                <span className='badge bg-info'>{request.student_id}</span>
                                                            </td>
                                                            <td className='fw-medium'>{request.student_name}</td>
                                                            <td>{request.book_title}</td>
                                                            <td>{request.category_name || '-'}</td>
                                                            <td>{request.author_name || '-'}</td>
                                                            <td>{new Date(request.request_date).toLocaleDateString()}</td>
                                                            <td>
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
                                                            <td>{request.admin_remark || '-'}</td>
                                                            <td>
                                                                {request.status === 'pending' && (
                                                                    <div className='btn-group' role='group'>
                                                                        <button
                                                                            className='btn btn-sm btn-success'
                                                                            onClick={() => setSelectedRequest(request)}
                                                                            data-bs-toggle='modal'
                                                                            data-bs-target='#remarkModal'
                                                                        >
                                                                            <i className='fa-solid fa-check me-1'></i>Approve
                                                                        </button>
                                                                        <button
                                                                            className='btn btn-sm btn-danger'
                                                                            onClick={() => setSelectedRequest(request)}
                                                                            data-bs-toggle='modal'
                                                                            data-bs-target='#remarkModal'
                                                                        >
                                                                            <i className='fa-solid fa-times me-1'></i>Reject
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>
                        

                        <div className='modal fade' id='remarkModal' tabIndex='-1'>
                            <div className='modal-dialog'>
                                <div className='modal-content'>
                                    <div className='modal-header'>
                                        <h5 className='modal-title'>{selectedRequest && 'Add Remark'}</h5>
                                        <button type='button' className='btn-close' data-bs-dismiss='modal'></button>
                                    </div>
                                    <div className='modal-body'>
                                        {selectedRequest && (
                                            <>
                                                <div className='mb-3'>
                                                    <p className='mb-2'>
                                                        <strong>Student:</strong> {selectedRequest.student_name} ({selectedRequest.student_id})
                                                    </p>
                                                    <p className='mb-2'>
                                                        <strong>Book:</strong> {selectedRequest.book_title}
                                                    </p>
                                                </div>
                                                <div className='mb-3'>
                                                    <label className='form-label'>Admin Remark (Optional)</label>
                                                    <textarea
                                                        className='form-control'
                                                        rows='3'
                                                        value={adminRemark}
                                                        onChange={(e) => setAdminRemark(e.target.value)}
                                                        placeholder='Enter remark...'
                                                    ></textarea>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                    <div className='modal-footer'>
                                        <button type='button' className='btn btn-secondary' data-bs-dismiss='modal'>
                                            Close
                                        </button>
                                        <button
                                            type='button'
                                            className='btn btn-success'
                                            onClick={() => handleApprove(selectedRequest?.id)}
                                            data-bs-dismiss='modal'
                                        >
                                            <i className='fa-solid fa-check me-1'></i>Approve
                                        </button>
                                        <button
                                            type='button'
                                            className='btn btn-danger'
                                            onClick={() => handleReject(selectedRequest?.id)}
                                            data-bs-dismiss='modal'
                                        >
                                            <i className='fa-solid fa-times me-1'></i>Reject
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                </div>
            </div>
        </div>
        </div>
    );
};

export default ManageBookRequests;
