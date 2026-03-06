import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const ManageStudents = () => {
    const [editId, setEditId] = useState(null);
    const [editData, setEditData] = useState({
        student_id: '',
        full_name: '',
        email: '',
        mobile: '',
        password: '',
        status: '1'
    });
    const [students, setStudents] = useState([]);
    const [loadingList, setLoadingList] = useState(false);
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();
    const adminUser = localStorage.getItem("adminUser");

    useEffect(() => {
        if (!adminUser) {
            navigate("/admin-login");
        } else {
            fetchStudents();
        }
    }, []);

    const fetchStudents = async () => {
        setLoadingList(true);
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/students/");
            setStudents(response.data);
        } catch (error) {
            toast.error("Error fetching students");
        } finally {
            setLoadingList(false);
        }
    };

    const startEdit = (student) => {
        setEditId(student.id);
        setEditData({
            student_id: student.student_id,
            full_name: student.full_name,
            email: student.email,
            mobile: student.mobile,
            password: '',
            status: student.is_active ? "1" : "0"
        });
    };

    const cancelEdit = () => {
        setEditId(null);
        setEditData({
            student_id: '',
            full_name: '',
            email: '',
            mobile: '',
            password: '',
            status: '1'
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEditData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setSaving(true);

        // Validation
        if (editData.mobile.length !== 10) {
            toast.error("Mobile number must be 10 digits");
            setSaving(false);
            return;
        }

        try {
            const response = await axios.put(
                `http://127.0.0.1:8000/api/update_student/${editId}/`,
                editData
            );
            if (response.data.success) {
                toast.success(response.data.message || "Student updated successfully");
                cancelEdit();
                fetchStudents();
            } else {
                toast.error(response.data.message || "Update failed");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Something went wrong");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        const ok = window.confirm("Are you sure you want to delete this student?");
        if (!ok) return;

        try {
            const response = await axios.delete(`http://127.0.0.1:8000/api/delete_student/${id}/`);
            if (response.data.success) {
                toast.success(response.data.message || "Student deleted successfully");
                setStudents((prev) => prev.filter((student) => student.id !== id));
            } else {
                toast.error(response.data.message || "Delete failed");
            }
        } catch (error) {
            console.error(error);
            toast.error("Something went wrong");
        }
    };

    return (
        <div className='py-5' style={{ background: 'linear-gradient(135deg,#f3f4ff,#fdfbff)', minHeight: '100vh' }}>
            <div className='container'>
                <div className='row mb-4'>
                    <div className='col-md-10 mx-auto d-flex justify-content-between align-items-center'>
                        <div className='mb-4'>
                            <h4 className='fw-semibold mb-1'>
                                <i className='fa-solid fa-users text-primary me-2'></i>
                                Manage Students
                            </h4>
                            <p className='text-muted small'>View, edit and delete students from the library</p>
                        </div>
                        <button 
                            className='btn btn-outline-primary btn-sm'
                            onClick={() => navigate("/admin/student_add")}
                        >
                            <i className='fa-solid fa-plus me-1'></i> Add New
                        </button>
                    </div>
                </div>

                <div className="row g-4">
                    <div className="col-md-4">
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <h6 className='fw-semibold mb-3'>
                                    {editId ? "Edit Student" : "Select a Student to edit"}
                                </h6>
                                {editId ? (
                                    <form onSubmit={handleUpdate}>
                                        <div className='mb-3'>
                                            <label className='form-label small fw-medium'>Student ID</label>
                                            <input 
                                                type='text' 
                                                name='student_id'
                                                className='form-control'
                                                placeholder='e.g. STU001'
                                                required
                                                value={editData.student_id}
                                                onChange={handleChange}
                                            />
                                        </div>

                                        <div className='mb-3'>
                                            <label className='form-label small fw-medium'>Full Name</label>
                                            <input 
                                                type='text' 
                                                name='full_name'
                                                className='form-control'
                                                placeholder='e.g. John Doe'
                                                required
                                                value={editData.full_name}
                                                onChange={handleChange}
                                            />
                                        </div>

                                        <div className='mb-3'>
                                            <label className='form-label small fw-medium'>Email</label>
                                            <input 
                                                type='email' 
                                                name='email'
                                                className='form-control'
                                                placeholder='e.g. john@example.com'
                                                required
                                                value={editData.email}
                                                onChange={handleChange}
                                            />
                                        </div>

                                        <div className='mb-3'>
                                            <label className='form-label small fw-medium'>Mobile Number</label>
                                            <input 
                                                type='text' 
                                                name='mobile'
                                                className='form-control'
                                                placeholder='10-digit mobile number'
                                                required
                                                maxLength="10"
                                                pattern="[0-9]{10}"
                                                value={editData.mobile}
                                                onChange={handleChange}
                                            />
                                        </div>

                                        <div className='mb-3'>
                                            <label className='form-label small fw-medium'>
                                                Password 
                                                <span className='text-muted ms-1'>(leave blank to keep current)</span>
                                            </label>
                                            <input 
                                                type='password' 
                                                name='password'
                                                className='form-control'
                                                placeholder='Enter new password'
                                                minLength="6"
                                                value={editData.password}
                                                onChange={handleChange}
                                            />
                                        </div>

                                        <div className='mb-3'>
                                            <label className='form-label small fw-medium'>Status</label>
                                            <div className='d-flex gap-3'>
                                                <div className='form-check'>
                                                    <input 
                                                        type='radio' 
                                                        className='form-check-input'
                                                        name='status'
                                                        value="1"
                                                        checked={editData.status === "1"}
                                                        onChange={handleChange}
                                                        id="status-active"
                                                    />
                                                    <label className='form-check-label small' htmlFor='status-active'>
                                                        Active
                                                    </label>
                                                </div>
                                                <div className='form-check'>
                                                    <input 
                                                        type='radio' 
                                                        className='form-check-input'
                                                        name='status'
                                                        value="0"
                                                        checked={editData.status === "0"}
                                                        onChange={handleChange}
                                                        id="status-inactive"
                                                    />
                                                    <label className='form-check-label small' htmlFor='status-inactive'>
                                                        Inactive
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <div className='d-flex gap-2'>
                                            <button type="submit" className='btn btn-primary flex-fill' disabled={saving}>
                                                {saving ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                                        Saving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className='fa-solid fa-save me-2'></i>
                                                        Update
                                                    </>
                                                )}
                                            </button>
                                            <button 
                                                type="button" 
                                                className='btn btn-secondary flex-fill' 
                                                onClick={cancelEdit}
                                            >
                                                <i className='fa-solid fa-times me-2'></i>
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className='text-center text-muted py-5'>
                                        <i className='fa-solid fa-hand-pointer fa-3x mb-3 opacity-25'></i>
                                        <p className='small'>Click on a student from the list to edit</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="col-md-8">
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <h5 className='fw-semibold mb-3'>
                                    <i className='fa-solid fa-list text-success me-2'></i>
                                    All Students
                                </h5>
                                {loadingList ? (
                                    <div className='text-center py-5'>
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className='table-responsive'>
                                        <table className='table table-hover'>
                                            <thead className='table-light'>
                                                <tr>
                                                    <th className='small'>Student ID</th>
                                                    <th className='small'>Name</th>
                                                    <th className='small'>Email</th>
                                                    <th className='small'>Mobile</th>
                                                    <th className='small'>Status</th>
                                                    <th className='small text-center'>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {students.length === 0 ? (
                                                    <tr>
                                                        <td colSpan="6" className='text-center text-muted py-4'>
                                                            No students found
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    students.map((student) => (
                                                        <tr key={student.id}>
                                                            <td className='small fw-medium'>{student.student_id}</td>
                                                            <td className='small'>{student.full_name}</td>
                                                            <td className='small'>{student.email}</td>
                                                            <td className='small'>{student.mobile}</td>
                                                            <td className='small'>
                                                                {student.is_active ? (
                                                                    <span className='badge bg-success'>Active</span>
                                                                ) : (
                                                                    <span className='badge bg-danger'>Inactive</span>
                                                                )}
                                                            </td>
                                                            <td className='small text-center'>
                                                                <button
                                                                    className='btn btn-sm btn-outline-primary me-1'
                                                                    onClick={() => startEdit(student)}
                                                                    disabled={editId === student.id}
                                                                >
                                                                    <i className='fa-solid fa-pen'></i>
                                                                </button>
                                                                <button
                                                                    className='btn btn-sm btn-outline-danger'
                                                                    onClick={() => handleDelete(student.id)}
                                                                >
                                                                    <i className='fa-solid fa-trash'></i>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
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

export default ManageStudents;
