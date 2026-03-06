import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const AddAuthor = () => {

    const [name, setName] = useState('');
    const [author, setAuthor] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const adminUser = localStorage.getItem("adminUser");

    useEffect(() => {
        if (!adminUser) {
            navigate("/admin-login");
        }
        else {
            fetchAuthors();
        }
    }, []);

    const fetchAuthors = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/authors/");
            setAuthor(response.data);
        } 
        catch (error) {
            console.error(error);
            toast.error("Error fetching authors: ");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post("http://127.0.0.1:8000/api/authors/add/",
                { name }
            );
            if (response.data.success) {
                toast.success(response.data.message || "Author added successfully");
                setName('');
                fetchAuthors();
            }
            else {
                toast.error(response.data.message || "Failed to add author.");
            }
        }
        catch (error) {
            console.error(error);
            toast.error("something went wrong.");
        }
        finally {
            setLoading(false);
        }
    }

    return (
        <div className='py-5' style={{ background: 'linear-gradient(135deg,#f3f4ff,#fdfbff)', minHeight: '100vh' }}>
        <div className='container'>
        <div className='row mb-4'>
        <div className='col-md-8 mx-auto'>
        <div className='mb-4 text-center'>
            <h4 className='fw-semibold mb-1'>
                <i className='fa-solid fa-user-pen text-primary'></i>Admin Add Author</h4>
                <p className='text-muted small'>Please add a new author and manage there status</p>
        </div>
        </div>
        </div>
        <div className="row g-4">
        <div className="col-md-5">
        <div className='card border-0 shadow-sm rounded-4'>
        <div className='card-body p-4'>
        <form onSubmit={handleSubmit}>
        <div className='mb-3'>
                <label className='form-label small fw-medium'>Author Name</label>
                <input type='text' className='form-control'
                placeholder='eg. J.K. Rowling, George R.R. Martin'
                required
                value={name}
                onChange={(e) => setName(e.target.value)} />
        </div>
        <button type='submit' className='btn btn-primary w-100 rounded-4' disabled={loading}>
        {loading ? (
            <>
                 <span className='fa-solid fa-spinner fa-spin me-2'></span> Adding Author...
            </>
          ) : (
            <>
                <i className='fa-solid fa-plus'></i> Add Author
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
            <h6 className='fw-semibold mb-3'>Existing Authors</h6>
            {author.length === 0 ? (
                <p className="text-muted small">No authors found. Add your first author from the form.</p>
        ) : (
        <div className='table-responsive'>
                            <table className='table table-hover'>
                            <thead>
                            <tr>
                                <th>#</th>
                                <th>Name</th>
                                <th>Created</th>
                            </tr>
                            </thead>
                            <tbody>
                            {author.map((auth, index) => (
                                <tr key={auth.id}>
                                <td>{index + 1}</td>
                                <td>{auth.name}</td>
                                <td>{auth.created_at ? new Date(auth.created_at).toLocaleDateString() : ''}</td>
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
        </div>
        </div>
    )
}

export default AddAuthor