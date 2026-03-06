import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const AddStudent = () => {
    const [formData, setFormData] = useState({
        student_id: '',
        full_name: '',
        email: '',
        mobile: '',
        password: '',
        status: '1'
    });
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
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
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/students/");
            setStudents(response.data);
        } catch (error) {
            toast.error("Error fetching students");
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        // Validation
        if (formData.mobile.length !== 10) {
            toast.error("Mobile number must be 10 digits");
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post("http://127.0.0.1:8000/api/students/add/", formData);
            if (response.data.success) {
                toast.success(response.data.message || "Student added successfully");
                setFormData({
                    student_id: '',
                    full_name: '',
                    email: '',
                    mobile: '',
                    password: '',
                    status: '1'
                });
                fetchStudents();
            } else {
                toast.error(response.data.message || "Failed to add student");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='py-5' style={{ background: 'linear-gradient(135deg,#f3f4ff,#fdfbff)', minHeight: '100vh' }}>
            <div className='container'>
                <div className='row mb-4'>
                    <div className='col-md-8 mx-auto'>
                        <div className='mb-4 text-center'>
                            <h4 className='fw-semibold mb-1'>
                                <i className='fa-solid fa-user-graduate text-primary me-2'></i>
                                Admin Add Student
                            </h4>
                            <p className='text-muted small'>Add new students to the library system</p>
                        </div>
                    </div>
                </div>

                <div className="row g-4">
                    <div className="col-md-5">
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <form onSubmit={handleSubmit}>
                                    <div className='mb-3'>
                                        <label className='form-label small fw-medium'>Student ID</label>
                                        <input 
                                            type='text' 
                                            name='student_id'
                                            className='form-control'
                                            placeholder='e.g. STU001'
                                            required
                                            value={formData.student_id}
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
                                            value={formData.full_name}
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
                                            value={formData.email}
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
                                            value={formData.mobile}
                                            onChange={handleChange} 
                                        />
                                    </div>

                                    <div className='mb-3'>
                                        <label className='form-label small fw-medium'>Password</label>
                                        <input 
                                            type='password' 
                                            name='password'
                                            className='form-control'
                                            placeholder='Enter password'
                                            required
                                            minLength="6"
                                            value={formData.password}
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
                                                    checked={formData.status === "1"}
                                                    onChange={handleChange}
                                                    id="status-active"
                                                />
                                                <label className='form-check-label small' htmlFor='status-active'>Active</label>
                                            </div>
                                            <div className='form-check'>
                                                <input 
                                                    type='radio' 
                                                    className='form-check-input'
                                                    name='status'
                                                    value="0"
                                                    checked={formData.status === "0"}
                                                    onChange={handleChange}
                                                    id="status-inactive"
                                                />
                                                <label className='form-check-label small' htmlFor='status-inactive'>Inactive</label>
                                            </div>
                                        </div>
                                    </div>

                                    <button 
                                        type="submit" 
                                        className='btn btn-primary w-100'
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Adding...
                                            </>
                                        ) : (
                                            <>
                                                <i className='fa-solid fa-plus me-2'></i>
                                                Add Student
                                            </>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-7">
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <h5 className='fw-semibold mb-3'>
                                    <i className='fa-solid fa-users text-success me-2'></i>
                                    All Students
                                </h5>
                                <div className='table-responsive'>
                                    <table className='table table-hover'>
                                        <thead className='table-light'>
                                            <tr>
                                                <th className='small'>ID</th>
                                                <th className='small'>Student ID</th>
                                                <th className='small'>Name</th>
                                                <th className='small'>Email</th>
                                                <th className='small'>Mobile</th>
                                                <th className='small'>Status</th>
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
                                                        <td className='small'>{student.id}</td>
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
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddStudent;
