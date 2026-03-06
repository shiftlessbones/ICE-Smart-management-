import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';


const ManageAuthors = () => {
    const [editId, setEditId] = useState(null);
    const [editname, setEditName] = useState('');

    const [authors, setAuthors] = useState([]);
    const [loadingList, setLoadingList] = useState(false);
    const [saving, setSaving] = useState(false);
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
        setLoadingList(true);
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/authors/");
            setAuthors(response.data);
        } catch (error) {
            toast.error("Error fetching authors: ");
        }
        finally{
            setLoadingList(false); 
        }
    };

    const startEdit = (author) => {
        setEditId(author.id);
        setEditName(author.name);
    }
    const cancelEdit = (author) => {
        setEditId(null);
        setEditName('');
    }

    const handleUpdate  = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await axios.put(`http://127.0.0.1:8000/api/update_author/${editId}/`,
                { name:editname }
            );
            if (response.data.success) {
                toast.success(response.data.message || "Author Updated");
                cancelEdit();
                fetchAuthors();
            }
            else {
                toast.error(response.data.message || "Update failed.");
            }
        }
        catch (error) {
            console.error(error);
            toast.error("something went wrong.");
        }
        finally {
            setSaving(false);
        }
    }
    const handleDelete = async (id) => {
        
        const ok = window.confirm("Are you sure you want to delete this author?");
        if (!ok) return;
        try {
            const response = await axios.delete(`http://127.0.0.1:8000/api/delete_author/${id}/`);
            if (response.data.success) {
                toast.success(response.data.message || "Author Deleted");
                setAuthors((prev) => prev.filter((author) => author.id !== id));
            }
            else {
                toast.error(response.data.message || "Delete failed.");
            }
        }
        catch (error) {
            console.error(error);
            toast.error("something went wrong.");
        }
        
    }



    return (
            <div className='py-5' style={{ background: 'linear-gradient(135deg,#f3f4ff,#fdfbff)', minHeight: '100vh' }}>
            <div className='container'>
            <div className='row mab-4'>
            <div className='col-md-8 mx-auto d-flex justify-content-between align-items-center'>
            <div className='mb-4 text-center'>
                        <h4 className='fw-semibold mb-1'>
                            <i className='fa-solid fa-layer-group text-primary'></i> Manage Authors</h4>
                         <p className='text-muted small'>View ,edit and delete authors form the library</p>
            </div>
                        <button className='btn btn-outline-primary btn-sm'
                        onClick={()=>navigate("/admin/author_add")}>
                            <i className='fa-solid fa-plus me-1'></i> Add New
                        </button>
                        </div>
                        </div>
                        <div className="row g-4">
                            <div className="col-md-4">
                            <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                            <h6 className='fw-semibold mb-3'>{editId ? "Edit Author": "Select an Author to edit"}</h6>
                                {editId ? (
                                    <form onSubmit={handleUpdate}>
                                    <div className='mb-3'>
                                        <label className='form-label'>Author Name</label>
                                        <input type='text' className='form-control'
                                            placeholder='e.g. J.K. Rowling, George R.R. Martin, etc.'
                                            required
                                            value={editname}
                                            onChange={(e) => setEditName(e.target.value)}
                                            />
                                            </div>
                                    <button type='submit' className='btn btn-primary w-100 rounded-4' disabled={saving}>
                                        {saving ? (
                                            <>
                                                <span className='fa-solid fa-spinner fa-spin me-2'></span> Updating...
                                            </>
                                            ) : (
                                            <>
                                                <i className='fa-solid fa-plus'></i> Update Author
                                            </>
                                         )}
                                    </button>
                                    </form>
                                ) : (
                                    <p className="text-muted small">Click on <strong>Edit</strong> button in the table to modify an author.</p>
                                )}
                            </div>
                            </div>
                            </div>

                            <div className="col-md-8">
                            <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                    <h6 className='fw-semibold mb-3'>Authors Listing</h6>
                            {loadingList ? (
                             <div className='text-center py-4'> 
                                <div className="spinner-border text-primary" role="status">

                                </div>
                             </div>
                            ):authors.length === 0 ? (
                                <p className="text-muted small">No authors Found. Try adding new one.</p>
                            ) : (                                
                            <div className='table-responsive'>
                                <table className='table table-striped table-hover align-middle'>
                                <thead className='small text-muted'>
                                    <tr>
                                        <th>#</th>
                                        <th>Name</th>
                                        <th>Created</th>
                                        <th>Updated </th>
                                        <th className='text-center'>Action</th>
                                    </tr>
                            </thead>
                            <tbody>
                                 {authors.map((auth, index) => (
                            <tr key={auth.id}>
                            <td>{index + 1}</td>
                            <td>{auth.name}</td>
                            <td className='small text-muted'>{new Date(auth.created_at).toLocaleDateString()}</td>
                            <td className='small text-muted'>{new Date(auth.updated_at).toLocaleDateString()}</td>
                            <td className='text-center d-flex'>

                            <button className='btn btn-sm btn-outline-primary me-2'
                                onClick={()=>startEdit(auth)}>
                                <i className='fa-solid fa-pen-to-square'></i>Edit
                            </button>

                            <button className='btn btn-sm btn-outline-danger me-2' 
                                onClick={()=>handleDelete(auth.id)}>                                                                
                                <i className='fa-solid fa-trash-can'></i>Delete
                            </button>
                            </td>                                     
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


export default ManageAuthors