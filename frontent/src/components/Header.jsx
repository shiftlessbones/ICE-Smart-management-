import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

const Header = () => {
  const location = useLocation();
  const adminUser = localStorage.getItem("adminUser");
  const studentUser = localStorage.getItem("studentUser");
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("adminUser");
    navigate("/admin-login");

  }

  const handleStudentLogout = () => {
    localStorage.removeItem("studentUser");
    localStorage.removeItem("studentId");
    navigate("/user-login");
  }
  const isActive = (path) => {
    return location.pathname === path ? 'active text-primary fw-semibold' : '';
  }
  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom shadow-sm sticky-top">
      <div className="container-fluid">
        <Link className="navbar-brand" to="#">
          <span className='rounded-circle '
            style={{ background: '#0d6efd', color: 'white', width: '36px', height: '36px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginRight: '8px' }}>
            <i className='fa-solid fa-book-open-reader'></i>
          </span>
          <span className='fw-bold'> ICE Smart library </span>
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarSupportedContent">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
            {!adminUser && !studentUser && (
              <>
                <li className="nav-item">
                  <Link className={`nav-link ${isActive('/')}`} aria-current="page" to="/">
                    <i className='fa-solid fa-home me-1'></i>Home</Link>
                </li>

                <li className="nav-item">
                  <Link className={`nav-link ${isActive('/user-login')}`} to="/user-login">
                    <i className='fa-solid fa-user me-1'></i>User login</Link>
                </li>

                <li className="nav-item">
                  <Link className={`nav-link ${isActive('/user-register')}`} to="/user-register">
                    <i className='fa-solid fa-user-plus me-1'></i>User register</Link>
                </li>

                <li className="nav-item">
                  <Link className={`nav-link ${isActive('/admin-login')}`} to="/admin-login">
                    <i className='fa-solid fa-shield me-1'></i>Admin login</Link>
                </li>
              </>
            )}

            {adminUser && (
              <>
                <li className="nav-item">
                  <Link className={`nav-link ${isActive('/admin/dashboard')}`} aria-current="page" to="/admin/dashboard">
                    <i className='fa-solid fa-gauge-high me-1'></i>Dashboard</Link>
                </li>

                {/* Dropdown for Categories  */}
                <li className="nav-item dropdown me-2">
                  <button className='nav-link dropdown-toggle btn-link' data-bs-toggle="dropdown">
                    <i className='fa-solid fa-layer-group ms-1'></i>Categories
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <Link className="dropdown-item" to="/admin/category_add">
                        <i className='fa-solid fa-plus me-1'></i>Add Category</Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/admin/category_manage">
                        <i className='fa-solid fa-list me-1'></i>Manage Categories</Link>
                    </li>
                  </ul>
                </li>

                {/* Dropdown for Authors */}
                <li className="nav-item dropdown me-2">
                  <button className='nav-link dropdown-toggle btn-link' data-bs-toggle="dropdown">
                    <i className='fa-solid fa-user-pen me-1'></i>Authors
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <Link className="dropdown-item" to="/admin/author_add">
                        <i className='fa-solid fa-plus me-1'></i>Add Author</Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/admin/author_manage">
                        <i className='fa-solid fa-list me-1'></i>Manage Authors</Link>
                    </li>
                  </ul>
                </li>

                {/* Dropdown for Books */}
                <li className="nav-item dropdown me-2">
                  <button className='nav-link dropdown-toggle btn-link' data-bs-toggle="dropdown">
                    <i className='fa-solid fa-book me-1'></i>Books
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <Link className="dropdown-item" to="/admin/books_add">
                        <i className='fa-solid fa-plus me-1'></i>Add Books</Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/admin/books_manage">
                        <i className='fa-solid fa-list me-1'></i>Manage Books</Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/admin/issued-books">
                        <i className='fa-solid fa-arrow-right-arrow-left  me-1'></i>Issued Books</Link>
                    </li>
                  </ul>
                </li>

                {/* Other admin links */}
                <li className="nav-item">
                  <Link className={`nav-link ${isActive('/admin/issued-books')}`} to="/admin/issued-books">
                    <i className='fa-solid fa-right-from-bracket me-1'></i>Issue Book</Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link ${isActive('/admin/book-requests')}`} to="/admin/book-requests">
                    <i className='fa-solid fa-clipboard-list me-1'></i>Book Requests</Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link ${isActive('/admin/student_add')}`} to="/admin/student_add">
                    <i className='fa-solid fa-users me-1'></i>Student</Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link ${isActive('/admin/change-password')}`} to="/admin/change-password">
                    <i className='fa-solid fa-key me-1'></i>Change Password</Link>
                </li>
                <li className="nav-item">
                  <button className="btn btn-outline-danger" onClick={handleLogout}>
                    <i className='fa-solid fa-right-from-bracket me-1'></i>Logout
                  </button>
                </li>

              </>
            )}

            {studentUser && !adminUser && (
              <>
                <li className="nav-item">
                  <Link className={`nav-link ${isActive('/student/dashboard')}`} to="/student/dashboard">
                    <i className='fa-solid fa-gauge-high me-1'></i>Student Dashboard
                  </Link>
                </li>
          

                <li className="nav-item">
                  <button className="btn btn-outline-danger" onClick={handleStudentLogout}>
                    <i className='fa-solid fa-right-from-bracket me-1'></i>Logout
                  </button>
                </li>
              </>
            )}

          </ul>
        </div>
      </div>
    </nav>
  )
}

export default Header