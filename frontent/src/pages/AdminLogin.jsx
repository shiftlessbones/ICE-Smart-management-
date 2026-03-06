import React , {useState} from 'react'
import axios from 'axios';
import {toast} from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const AdminLogin = () => {

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post("http://127.0.0.1:8000/api/admin/login/",
                {username,password});
            if (response.data.success) {
                toast.success(response.data.message || "Login successful");
                localStorage.setItem("adminUser", response.data.username );
                navigate("/admin/dashboard");
            }
            else {
                toast.error(response.data.message || "Invalid credentials. Please try again.");
            }
        }
        catch (error) {
            console.error(error);
        
        if (error.response?.data?.message){
            toast.error(error.response.data.message);
        }
        else {
            toast.error("something went wrong.");
        }
        }
        finally {
            setLoading(false);
        }
    }

    const [showPassword, setShowPassword] = React.useState(false);

    const togglePassword = () => {
    setShowPassword(!showPassword);
  };
  return (
    <div className='py-5' style={{background: 'linear-gradient(135deg,#f3f4ff,#fdfbff)', minHeight: '100vh'}}>
        <div className='container'>
            <div className='row justify-content-center'>
                <div className='col-md-5'>
                    <div className='mb-4 text-center'>
                        <h4 className='fw-semibold mb-1'>
                        <i className='fa-solid fa-shield-halved text-primary'></i>Admin Sign In</h4>
                        <p className='text-muted small'>Please sign in to your admin account</p>
                    </div>
                    <div className='card border-0 shadow-sm rounded-4'>
                        <div className='card-body p-4'>
                            <form onSubmit={handleSubmit}>
                                <div className='mb-3'>
                                    <label className='form-label'>Username</label>
                                    <div className='input-group'>
                                        <span className='input-group-text bg-transparent'>
                                            <i className='fa-solid fa-user text-primary'></i>
                                        </span>
                                        <input type='text' className='form-control' 
                                            placeholder='Enter your username' 
                                            required  
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}/>
                                    </div>
                                </div>
                                <div className='mb-3'>
                                    <label className='form-label'>Password</label>
                                    <div className='input-group'>
                                        <span className='input-group-text bg-transparent'>
                                            <i className='fa-solid fa-key text-primay'></i>
                                        </span>
                                        <input type={showPassword ? 'text' : 'password'} className='form-control'
                                         placeholder='Enter your password' 
                                         required 
                                         value={password}
                                         onChange={(e) => setPassword(e.target.value)}/>
                                        <span className="input-group-text bg-transparent" style={{cursor: 'pointer'}}   onClick={togglePassword}  >
                                        <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                        </span>
                                    </div>
                                </div>
                                <button type='submit' className='btn btn-primary w-100 rounded-4' disabled={loading}>
                                    {loading ? (
                                        <>
                                            <span className='fa-solid fa-spinner fa-spin me-2'></span> Signing In...
                                        </>
                                    ) : (
                                        <>
                                            <i className='fa-solid fa-right-to-bracket'></i> Sign In
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                        </div>
                </div>
            </div>
        </div>
    </div>
  )
}

export default AdminLogin