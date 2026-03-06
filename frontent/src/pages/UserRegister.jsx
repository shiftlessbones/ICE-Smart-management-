import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';

const UserRegister = () => {
    const [formData, setFormData] = useState({
        studentId: '',
        fullName: '',
        email: '',
        mobile: '',
        password: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const navigate = useNavigate();
    const studentUser = localStorage.getItem("studentUser");

    useEffect(() => {
        if (studentUser) {
            navigate("/student/dashboard");
        }
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.studentId || !formData.fullName || !formData.email || !formData.mobile || !formData.password || !formData.confirmPassword) {
            toast.error("Please fill all fields");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        if (formData.password.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }

        if (formData.mobile.length !== 10) {
            toast.error("Mobile number must be 10 digits");
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/api/student/register/",
                {
                    student_id: formData.studentId,
                    full_name: formData.fullName,
                    email: formData.email,
                    mobile: formData.mobile,
                    password: formData.password
                }
            );

            if (response.data.success) {
                toast.success(response.data.message || "Registration successful! Please login");
                navigate("/user-login");
            } else {
                toast.error(response.data.message || "Registration failed");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Error during registration");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ background: '#f8f9fa', minHeight: '100vh' }} className='d-flex align-items-center py-5'>
            <div className='container'>
                <div className='row'>
                    <div className='col-md-6 mx-auto'>
                        <div className='card border-0 shadow-lg rounded-4'>
                            {/* Header */}
                            <div style={{ background: '#0d6efd', color: 'white' }} className='card-body p-5 text-center rounded-top-4'>
                                <div style={{ fontSize: '48px', marginBottom: '15px' }}>
                                    <i className='fa-solid fa-user-plus'></i>
                                </div>
                                <h3 className='fw-bold mb-1'>Student Registration</h3>
                                <p className='opacity-75 small'>Create your library account</p>
                            </div>

                            {/* Form */}
                            <div className='card-body p-5'>
                                <form onSubmit={handleSubmit}>
                                    <div className='row'>
                                        <div className='col-md-6 mb-3'>
                                            <label className='form-label fw-medium'>Student ID *</label>
                                            <input
                                                type='text'
                                                className='form-control rounded-3'
                                                placeholder='e.g. JEC080BCT000'
                                                name='studentId'
                                                value={formData.studentId}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                        <div className='col-md-6 mb-3'>
                                            <label className='form-label fw-medium'>Full Name *</label>
                                            <input
                                                type='text'
                                                className='form-control rounded-3'
                                                placeholder='Your full name'
                                                name='fullName'
                                                value={formData.fullName}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className='row'>
                                        <div className='col-md-6 mb-3'>
                                            <label className='form-label fw-medium'>Email *</label>
                                            <input
                                                type='email'
                                                className='form-control rounded-3'
                                                placeholder='your@email.com'
                                                name='email'
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                        <div className='col-md-6 mb-3'>
                                            <label className='form-label fw-medium'>Mobile Number *</label>
                                            <input
                                                type='tel'
                                                className='form-control rounded-3'
                                                placeholder='10 digit number'
                                                name='mobile'
                                                value={formData.mobile}
                                                onChange={handleChange}
                                                maxLength='10'
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className='row'>
                                        <div className='col-md-6 mb-3'>
                                            <label className='form-label fw-medium'>Password *</label>
                                            <div className='input-group'>
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    className='form-control rounded-start-3'
                                                    placeholder='At least 6 characters'
                                                    name='password'
                                                    value={formData.password}
                                                    onChange={handleChange}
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
                                        <div className='col-md-6 mb-3'>
                                            <label className='form-label fw-medium'>Confirm Password *</label>
                                            <div className='input-group'>
                                                <input
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    className='form-control rounded-start-3'
                                                    placeholder='Re-enter password'
                                                    name='confirmPassword'
                                                    value={formData.confirmPassword}
                                                    onChange={handleChange}
                                                    required
                                                />
                                                <button
                                                    type='button'
                                                    className='btn btn-outline-secondary rounded-end-3'
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                >
                                                    <i className={`fa-solid fa-${showConfirmPassword ? 'eye-slash' : 'eye'}`}></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className='alert alert-info small mb-3'>
                                        <i className='fa-solid fa-circle-info me-2'></i>
                                        All fields are required. Choose a strong password.
                                    </div>

                                    <button
                                        type='submit'
                                        className='btn btn-lg w-100 rounded-3 fw-semibold text-white'
                                        style={{ background: '#0d6efd', border: 'none' }}
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className='fa-solid fa-spinner fa-spin me-2'></span>
                                                Creating Account...
                                            </>
                                        ) : (
                                            <>
                                                <i className='fa-solid fa-user-plus me-2'></i>
                                                Register
                                            </>
                                        )}
                                    </button>
                                </form>

                                <hr className='my-4' />

                                <p className='text-center text-muted small mb-0'>
                                    Already have an account?{' '}
                                    <Link to='/user-login' className='fw-semibold text-decoration-none' style={{ color: '#f5576c' }}>
                                        Login here
                                    </Link>
                                </p>
                            </div>

                            {/* Footer */}
                            <div className='card-footer bg-light rounded-bottom-4 p-4 text-center border-0'>
                                <small className='text-muted'>
                                    <i className='fa-solid fa-shield-halved me-1'></i>
                                    Your data will be kept confidential and secure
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

export default UserRegister;
