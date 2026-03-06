import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';


const ManageCategories = () => {
    const [editId, setEditId] = useState(null);
    const [editname, setEditName] = useState('');
    const [editstatus, setEditStatus] = useState('1');
    const [categories, setCategories] = useState([]);
    const [loadingList, setLoadingList] = useState(false);
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();
    const adminUser = localStorage.getItem("adminUser");

    useEffect(() => {
        if (!adminUser) {
            navigate("/admin-login");
        }
        else {
            fetchCategories();
        }
    }, []);

    const fetchCategories = async () => {
        setLoadingList(true);
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/categories/");
            setCategories(response.data);
        } catch (error) {
            toast.error("Error fetching categories: ");
        }
        finally{
            setLoadingList(false); 
        }
    };

    const startEdit = (cat) => {
        setEditId(cat.id);
        setEditName(cat.name);
        setEditStatus(cat.is_active ? "1" : "0");
    }
    const cancelEdit = (cat) => {
        setEditId(null);
        setEditName('');
        setEditStatus('1');
    }

    const handleUpdate  = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await axios.put(`http://127.0.0.1:8000/api/update_category/${editId}/`,
                { name:editname, status:editstatus }
            );
            if (response.data.success) {
                toast.success(response.data.message || "Category Updated");
                cancelEdit();
                fetchCategories();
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
        
        const ok = window.confirm("Are you sure you want to delete this category?");
        if (!ok) return;
        try {
            const response = await axios.delete(`http://127.0.0.1:8000/api/delete_category/${id}/`);
            if (response.data.success) {
                toast.success(response.data.message || "Category Deleted");
                setCategories((prev) => prev.filter((cat) => cat.id !== id));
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
                            <i className='fa-solid fa-layer-group text-primary'></i> Manage Category</h4>
                         <p className='text-muted small'>View ,edit and delete categories form the library</p>
            </div>
                        <button className='btn btn-outline-primary btn-sm'
                        onClick={()=>navigate("/admin/category_add")}>
                            <i className='fa-solid fa-plus me-1'></i> Add New
                        </button>
                        </div>
                        </div>
                        <div className="row g-4">
                            <div className="col-md-4">
                            <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                            <h6 className='fw-semibold mb-3'>{editId ? "Edit Category": "Select a Category to edit"}</h6>
                                {editId ? (
                                    <form onSubmit={handleUpdate}>
                                    <div className='mb-3'>
                                        <label className='form-label'>Category Name</label>
                                        <input type='text' className='form-control'
                                            placeholder='e.g. Programming, Science, Novel'
                                            required
                                            value={editname}
                                            onChange={(e) => setEditName(e.target.value)}
                                            />
                                            </div>
                                    <div className='mb-3'>
                                        <label className='form-label'>Status</label>

                                    <div className='d-flex gap-3'>
                                    <div className='form-check'>
                                        <input type='radio' className='form-check-input'
                                            value="1"
                                            checked={editstatus === "1"}
                                            onChange={(e) => setEditStatus(e.target.value)}
                                            id="status-active"
                                            name='status'
                                            />
                                        <label className='form-check-label small' htmlFor='status-active'>Active</label>

                                    </div>
                                    <div className='form-check'>
                                        <input type='radio' className='form-check-input'
                                            value="0"
                                            checked={editstatus === "0"}
                                            onChange={(e) => setEditStatus(e.target.value)}
                                            id="status-inactive"
                                            name='status'
                                            />
                                        <label className='form-check-label small' htmlFor='status-inactive'>Inactive</label>

                                    </div>
                                    </div>
                                    </div>
                                    <button type='submit' className='btn btn-primary w-100 rounded-4' disabled={saving}>
                                        {saving ? (
                                            <>
                                                <span className='fa-solid fa-spinner fa-spin me-2'></span> Updating...
                                            </>
                                            ) : (
                                            <>
                                                <i className='fa-solid fa-plus'></i> Update Category
                                            </>
                                         )}
                                    </button>
                                    </form>
                                ) : (
                                    <p className="text-muted small">Click on <strong>Edit</strong> button in the table to modify a category.</p>
                                )}

                            </div>
                            </div>
                            </div>

                            <div className="col-md-8">
                            <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                    <h6 className='fw-semibold mb-3'>Categories Listing</h6>
                            {loadingList ? (
                             <div className='text-center py-4'> 
                                <div className="spinner-border text-primary" role="status">

                                </div>
                             </div>
                            ):categories.length === 0 ? (
                                <p className="text-muted small">No categories Found. Try adding new one.</p>
                            ) : (                                
                            <div className='table-responsive'>
                                <table className='table table-striped table-hover align-middle'>
                                <thead className='small text-muted'>
                                    <tr>
                                        <th>#</th>
                                        <th>Name</th>
                                        <th>Status</th>
                                        <th>Created</th>
                                        <th>Updated </th>
                                        <th className='text-center'>Action</th>
                                    </tr>
                            </thead>
                            <tbody>
                                 {categories.map((cat, index) => (
                            <tr key={cat.id}>
                            <td>{index + 1}</td>
                            <td>{cat.name}</td>
                            <td>{cat.is_active ?
                            (
                            <span className='badge bg-success-subtle text-success border border-success-subtle'>
                            Active</span>
                            ) : (
                            <span className='badge bg-secondary-subtle text-secondary border border-secondary-subtle'>
                            Inactive</span>
                            )}</td>
                            <td className='small text-muted'>{new Date(cat.created_at).toLocaleDateString()}</td>
                            <td className='small text-muted'>{new Date(cat.updated_at).toLocaleDateString()}</td>
                            <td className='text-center d-flex'>

                            <button className='btn btn-sm btn-outline-primary me-2'
                                onClick={()=>startEdit(cat)}>
                                <i className='fa-solid fa-pen-to-square'></i>Edit
                            </button>

                            <button className='btn btn-sm btn-outline-danger me-2' 
                                onClick={()=>handleDelete(cat.id)}>                                                                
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


export default ManageCategories