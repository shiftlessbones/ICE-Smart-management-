import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const ChangePassword = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    
    const navigate = useNavigate();
    const adminUser = localStorage.getItem("adminUser");

    useEffect(() => {
        if (!adminUser) {
            navigate("/admin-login");
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.error("Please fill all fields");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("New password and confirm password do not match");
            return;
        }

        if (newPassword.length < 6) {
            toast.error("New password must be at least 6 characters long");
            return;
        }

        if (currentPassword === newPassword) {
            toast.error("New password must be different from current password");
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/api/change-password/",
                {
                    username: adminUser,
                    current_password: currentPassword,
                    new_password: newPassword
                }
            );

            if (response.data.success) {
                toast.success(response.data.message || "Password changed successfully");
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setTimeout(() => {
                    navigate("/admin/dashboard");
                }, 2000);
            } else {
                toast.error(response.data.message || "Failed to change password");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='py-5' style={{ background: 'linear-gradient(135deg,#f3f4ff,#fdfbff)', minHeight: '100vh' }}>
            <div className='container'>
                <div className='row'>
                    <div className='col-md-6 mx-auto'>
                        <div className='card border-0 shadow-lg rounded-4'>
                            <div className='card-body p-5'>
                                <div className='text-center mb-4'>
                                    <div style={{
                                        background: '#0d6efd',
                                        color: 'white',
                                        width: '60px',
                                        height: '60px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        borderRadius: '50%',
                                        fontSize: '28px',
                                        marginBottom: '16px'
                                    }}>
                                        <i className='fa-solid fa-key'></i>
                                    </div>
                                    <h3 className='fw-semibold mb-2'>Change Password</h3>
                                    <p className='text-muted small'>Update your account password securely</p>
                                </div>

                                <form onSubmit={handleSubmit}>
                                    <div className='mb-3'>
                                        <label className='form-label fw-medium'>Current Password</label>
                                        <div className='input-group'>
                                            <input 
                                                type={showCurrent ? 'text' : 'password'}
                                                className='form-control'
                                                placeholder='Enter your current password'
                                                value={currentPassword}
                                                onChange={(e) => setCurrentPassword(e.target.value)}
                                                required
                                            />
                                            <button 
                                                type='button'
                                                className='btn btn-outline-secondary'
                                                onClick={() => setShowCurrent(!showCurrent)}
                                            >
                                                <i className={`fa-solid fa-${showCurrent ? 'eye-slash' : 'eye'}`}></i>
                                            </button>
                                        </div>
                                    </div>

                                    <div className='mb-3'>
                                        <label className='form-label fw-medium'>New Password</label>
                                        <div className='input-group'>
                                            <input 
                                                type={showNew ? 'text' : 'password'}
                                                className='form-control'
                                                placeholder='Enter your new password'
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                required
                                            />
                                            <button 
                                                type='button'
                                                className='btn btn-outline-secondary'
                                                onClick={() => setShowNew(!showNew)}
                                            >
                                                <i className={`fa-solid fa-${showNew ? 'eye-slash' : 'eye'}`}></i>
                                            </button>
                                        </div>
                                        <small className='text-muted d-block mt-1'>
                                            At least 6 characters
                                        </small>
                                    </div>

                                    <div className='mb-4'>
                                        <label className='form-label fw-medium'>Confirm Password</label>
                                        <div className='input-group'>
                                            <input 
                                                type={showConfirm ? 'text' : 'password'}
                                                className='form-control'
                                                placeholder='Confirm your new password'
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                required
                                            />
                                            <button 
                                                type='button'
                                                className='btn btn-outline-secondary'
                                                onClick={() => setShowConfirm(!showConfirm)}
                                            >
                                                <i className={`fa-solid fa-${showConfirm ? 'eye-slash' : 'eye'}`}></i>
                                            </button>
                                        </div>
                                    </div>

                                    <button 
                                        type='submit' 
                                        className='btn btn-primary w-100 rounded-4 fw-semibold py-2 mb-3'
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className='fa-solid fa-spinner fa-spin me-2'></span>
                                                Updating Password...
                                            </>
                                        ) : (
                                            <>
                                                <i className='fa-solid fa-lock me-2'></i>
                                                Update Password
                                            </>
                                        )}
                                    </button>

                                    <button 
                                        type='button'
                                        className='btn btn-outline-secondary w-100 rounded-4'
                                        onClick={() => navigate("/admin/dashboard")}
                                    >
                                        <i className='fa-solid fa-arrow-left me-2'></i>
                                        Back to Dashboard
                                    </button>
                                </form>

                                <div className='alert alert-info mt-4 small' role='alert'>
                                    <i className='fa-solid fa-circle-info me-2'></i>
                                    <strong>Security Tip:</strong> Never share your password with anyone. Keep it strong and unique.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChangePassword;
