import React, { useState, useEffect } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const AddBook = () => {

    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [author, setAuthor] = useState('');
    const [isbn, setIsbn] = useState('');
    const [price, setPrice] = useState('');
    const [quantity, setQuantity] = useState('');
    const [coverImage, setCoverImage] = useState(null);
    const [pdfFile, setPdfFile] = useState(null);
    const [pdfLink, setPdfLink] = useState('');
    
    const [categories, setCategories] = useState([]);
    const [authors, setAuthors] = useState([]);
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [previewImage, setPreviewImage] = useState('');
    const [previewTitle, setPreviewTitle] = useState('');
    const navigate = useNavigate();
    const adminUser = localStorage.getItem("adminUser");

    useEffect(() => {
        if (!adminUser) {
            navigate("/admin-login");
        }
        else {
            fetchCategories();
            fetchAuthors();
            fetchBooks();
        }
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/categories/");
            setCategories(response.data);
        } 
        catch (error) {
            console.error(error);
            toast.error("Error fetching categories");
        }
    };

    const fetchAuthors = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/authors/");
            setAuthors(response.data);
        } 
        catch (error) {
            console.error(error);
            toast.error("Error fetching authors");
        }
    };

    const fetchBooks = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/books/");
            setBooks(response.data);
        }
        catch (error) {
            console.error(error);
            toast.error("Error fetching books");
        }
    };

    const openImagePreview = (imageUrl, title) => {
        if (!imageUrl) return;
        setPreviewImage(`http://127.0.0.1:8000${imageUrl}`);
        setPreviewTitle(title || 'Book Cover');
    };

    const closeImagePreview = () => {
        setPreviewImage('');
        setPreviewTitle('');
    };

    const handleImageChange = (e) => {
        setCoverImage(e.target.files[0]);
    };

    const handlePdfChange = (e) => {
        setPdfFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!title || !category || !author || !isbn || !price || !quantity) {
            toast.error("Please fill all fields");
            return;
        }

        if (pdfFile && pdfLink.trim()) {
            toast.error("Please choose either PDF file or PDF link, not both");
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('category', category);
            formData.append('author', author);
            formData.append('isbn', isbn);
            formData.append('price', price);
            formData.append('quantity', quantity);
            if (coverImage) {
                formData.append('cover_image', coverImage);
            }
            if (pdfFile) {
                formData.append('pdf_file', pdfFile);
            }
            if (pdfLink.trim()) {
                formData.append('pdf_link', pdfLink.trim());
            }

            const response = await axios.post("http://127.0.0.1:8000/api/books/add/", formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                }
            });
            
            if (response.data.success) {
                toast.success(response.data.message || "Book added successfully");
                setTitle('');
                setCategory('');
                setAuthor('');
                setIsbn('');
                setPrice('');
                setQuantity('');
                setCoverImage(null);
                setPdfFile(null);
                setPdfLink('');
                fetchBooks();
            }
            else {
                toast.error(response.data.message || "Failed to add book");
            }
        }
        catch (error) {
            console.error(error);
            toast.error("something went wrong");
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
                                <i className='fa-solid fa-book text-primary'></i> Admin Add Book</h4>
                            <p className='text-muted small'>Please add a new book with category, author, ISBN, price and stock</p>
                        </div>
                    </div>
                </div>
                <div className="row g-4">
                    <div className="col-md-6">
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <form onSubmit={handleSubmit}>
                                    <div className='mb-3'>
                                        <label className='form-label small fw-medium'>Book Name</label>
                                        <input type='text' className='form-control'
                                            placeholder='e.g. Python for Beginners'
                                            required
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)} />
                                    </div>

                                    <div className='mb-3'>
                                        <label className='form-label small fw-medium'>Category</label>
                                        <select className='form-select' required value={category} onChange={(e) => setCategory(e.target.value)}>
                                            <option value="">Select Category</option>
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className='mb-3'>
                                        <label className='form-label small fw-medium'>Author</label>
                                        <select className='form-select' required value={author} onChange={(e) => setAuthor(e.target.value)}>
                                            <option value="">Select Author</option>
                                            {authors.map((auth) => (
                                                <option key={auth.id} value={auth.id}>{auth.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className='mb-3'>
                                        <label className='form-label small fw-medium'>ISBN Number</label>
                                        <input type='text' className='form-control'
                                            placeholder='Unique ISBN'
                                            required
                                            value={isbn}
                                            onChange={(e) => setIsbn(e.target.value)} />
                                        <small className='text-muted'>ISBN must be unique for each book</small>
                                    </div>

                                    <div className='row'>
                                        <div className='col-md-6'>
                                            <div className='mb-3'>
                                                <label className='form-label small fw-medium'>Price</label>
                                                <input type='number' className='form-control' step="0.01"
                                                    placeholder='0.00'
                                                    required
                                                    value={price}
                                                    onChange={(e) => setPrice(e.target.value)} />
                                            </div>
                                        </div>
                                        <div className='col-md-6'>
                                            <div className='mb-3'>
                                                <label className='form-label small fw-medium'>Quantity</label>
                                                <input type='number' className='form-control'
                                                    placeholder='0'
                                                    required
                                                    value={quantity}
                                                    onChange={(e) => setQuantity(e.target.value)} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className='mb-3'>
                                        <label className='form-label small fw-medium'>Book Cover</label>
                                        <input type='file' className='form-control' accept='image/*'
                                            onChange={handleImageChange} />
                                    </div>

                                    <div className='mb-3'>
                                        <label className='form-label small fw-medium'>Book PDF File (Optional)</label>
                                        <input
                                            type='file'
                                            className='form-control'
                                            accept='application/pdf'
                                            onChange={handlePdfChange}
                                        />
                                    </div>

                                    <div className='mb-3'>
                                        <label className='form-label small fw-medium'>Book PDF Link (Optional)</label>
                                        <input
                                            type='url'
                                            className='form-control'
                                            placeholder='https://example.com/book.pdf'
                                            value={pdfLink}
                                            onChange={(e) => setPdfLink(e.target.value)}
                                        />
                                        <small className='text-muted'>Use either PDF File or PDF Link.</small>
                                    </div>

                                    <button type='submit' className='btn btn-primary w-100 rounded-4' disabled={loading}>
                                        {loading ? (
                                            <>
                                                <span className='fa-solid fa-spinner fa-spin me-2'></span> Adding Book...
                                            </>
                                        ) : (
                                            <>
                                                <i className='fa-solid fa-plus'></i> Add Book
                                            </>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-6">
                        <div className='card border-0 shadow-sm rounded-4'>
                            <div className='card-body p-4'>
                                <h5 className='fw-semibold mb-3'>
                                    <i className='fa-solid fa-list me-2'></i>Books List</h5>
                                <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                                    {books.length > 0 ? (
                                        <div className='table-responsive'>
                                            <table className='table table-sm'>
                                                <thead>
                                                    <tr>
                                                        <th>Cover</th>
                                                        <th>Title</th>
                                                        <th>Author</th>
                                                        <th>Category</th>
                                                        <th>ISBN</th>
                                                        <th>PDF</th>
                                                        <th>Price</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {books.map((book) => (
                                                        <tr key={book.id}>
                                                            <td>
                                                                {book.cover_image ? (
                                                                    <img 
                                                                        src={`http://127.0.0.1:8000${book.cover_image}`} 
                                                                        alt={book.title}
                                                                        style={{ width: '30px', height: '40px', objectFit: 'cover', cursor: 'pointer' }}
                                                                        className='rounded'
                                                                        onClick={() => openImagePreview(book.cover_image, book.title)}
                                                                    />
                                                                ) : (
                                                                    <i className='fa-solid fa-book text-muted'></i>
                                                                )}
                                                            </td>
                                                            <td className='small'>{book.title}</td>
                                                            <td className='small'>{book.author_name}</td>
                                                            <td className='small'>{book.category_name}</td>
                                                            <td className='small'>{book.isbn}</td>
                                                            <td className='small'>
                                                                {book.pdf_file ? (
                                                                    <a href={`http://127.0.0.1:8000${book.pdf_file}`} target='_blank' rel='noreferrer'>View PDF</a>
                                                                ) : book.pdf_link ? (
                                                                    <a href={book.pdf_link} target='_blank' rel='noreferrer'>Open Link</a>
                                                                ) : (
                                                                    <span className='text-muted'>-</span>
                                                                )}
                                                            </td>
                                                            <td className='small'>Rs. {book.price}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <p className='text-muted text-center py-5'>No books added yet</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Image Preview Modal */}
            {previewImage && (
                <div 
                    onClick={closeImagePreview} 
                    style={{ 
                        position: 'fixed', 
                        inset: 0, 
                        backgroundColor: 'rgba(0,0,0,0.7)', 
                        zIndex: 1050, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center'
                    }}
                >
                    <div 
                        style={{ 
                            position: 'relative',
                            maxWidth: '80vw',
                            maxHeight: '80vh',
                            backgroundColor: 'white',
                            padding: '20px',
                            borderRadius: '8px',
                            textAlign: 'center'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button 
                            onClick={closeImagePreview}
                            style={{
                                position: 'absolute',
                                top: '10px',
                                right: '10px',
                                border: 'none',
                                backgroundColor: '#dc3545',
                                color: 'white',
                                borderRadius: '50%',
                                width: '30px',
                                height: '30px',
                                cursor: 'pointer',
                                fontSize: '16px'
                            }}
                        >
                            ✕
                        </button>
                        <h6 className='mb-3' style={{ marginTop: '5px' }}>{previewTitle}</h6>
                        <img 
                            src={previewImage} 
                            alt={previewTitle} 
                            style={{ 
                                maxWidth: '100%', 
                                maxHeight: '70vh', 
                                objectFit: 'contain' 
                            }} 
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default AddBook;
