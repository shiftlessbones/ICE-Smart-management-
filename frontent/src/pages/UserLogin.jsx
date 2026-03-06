import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';

const UserLogin = () => {
    const [studentId, setStudentId] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();
    const studentUser = localStorage.getItem("studentUser");

    useEffect(() => {
        if (studentUser) {
            navigate("/student/dashboard");
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!studentId || !password) {
            toast.error("Please fill all fields");
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/api/student/login/",
                { student_id: studentId, password }
            );

            if (response.data.success) {
                localStorage.setItem("studentUser", response.data.full_name);
                localStorage.setItem("studentId", response.data.student_id);
                toast.success("Login successful");
                navigate("/student/dashboard");
            } else {
                toast.error(response.data.message || "Login failed");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Invalid credentials");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh' }} className='d-flex align-items-center py-5'>
            <div className='container'>
                <div className='row'>
                    <div className='col-md-5 mx-auto'>
                        <div className='card border-0 shadow-lg rounded-4'>
                            {/* Header */}
                            <div style={{ background: '#0d6efd', color: 'white' }} className='card-body p-5 text-center rounded-top-4'>
                                <div style={{ fontSize: '48px', marginBottom: '15px' }}>
                                    <i className='fa-solid fa-user-graduate'></i>
                                </div>
                                <h3 className='fw-bold mb-1'>Student Login</h3>
                                <p className='opacity-75 small'>Access your library account</p>
                            </div>

                            {/* Form */}
                            <div className='card-body p-5'>
                                <form onSubmit={handleSubmit}>
                                    <div className='mb-4'>
                                        <label className='form-label fw-medium'>Student ID</label>
                                        <input
                                            type='text'
                                            className='form-control form-control-lg rounded-3'
                                            placeholder='e.g. STU001'
                                            value={studentId}
                                            onChange={(e) => setStudentId(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className='mb-4'>
                                        <label className='form-label fw-medium'>Password</label>
                                        <div className='input-group input-group-lg'>
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                className='form-control rounded-start-3'
                                                placeholder='Enter your password'
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                required
                                            />
                                            <button
                                                type='button'
                                                className='btn btn-outline-secondary rounded-end-3'
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                <i className={`fa-solid fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        type='submit'
                                        className='btn btn-lg w-100 rounded-3 fw-semibold'
                                        style={{ background: '#0d6efd', color: 'white', border: 'none' }}
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className='fa-solid fa-spinner fa-spin me-2'></span>
                                                Logging in...
                                            </>
                                        ) : (
                                            <>
                                                <i className='fa-solid fa-sign-in-alt me-2'></i>
                                                Login
                                            </>
                                        )}
                                    </button>
                                </form>

                                <hr className='my-4' />

                                <p className='text-center text-muted small mb-0'>
                                    Don't have an account?{' '}
                                    <Link to='/user-register' className='fw-semibold text-decoration-none' style={{ color: '#667eea' }}>
                                        Register here
                                    </Link>
                                </p>
                            </div>

                            {/* Footer */}
                            <div className='card-footer bg-light rounded-bottom-4 p-4 text-center border-0'>
                                <small className='text-muted'>
                                    <i className='fa-solid fa-lock me-1'></i>
                                    Your information is secure and encrypted
                                </small>
                            </div>
                        </div>

                        {/* Back to Home */}
                        <div className='text-center mt-4'>
                            <Link to='/' className='text-white text-decoration-none fw-semibold'>
                                <i className='fa-solid fa-arrow-left me-2'></i>Back to Home
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserLogin;
