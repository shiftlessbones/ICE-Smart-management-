import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios';

const Home = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalCategories: 0,
    totalAuthors: 0,
    totalStudents: 0,
    activeStudents: 0,
    availableBooks: 0,
    booksIssued: 0
  });
  const [studentStats, setStudentStats] = useState({
    borrowed: 0,
    dueSoon: 0
  });
  const [loading, setLoading] = useState(true);
  const studentUser = localStorage.getItem("studentUser");
  const studentId = localStorage.getItem("studentId");

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    setLoading(true);
    try {
      const responses = await Promise.all([
        axios.get("http://127.0.0.1:8000/api/books/"),
        axios.get("http://127.0.0.1:8000/api/categories/"),
        axios.get("http://127.0.0.1:8000/api/authors/"),
        axios.get("http://127.0.0.1:8000/api/students/"),
        axios.get("http://127.0.0.1:8000/api/issued-books/")
      ]);

      const booksData = responses[0].data || [];
      const categoriesData = responses[1].data || [];
      const authorsData = responses[2].data || [];
      const studentsData = responses[3].data || [];
      const issuedData = responses[4].data || [];

      const availableCount = booksData.filter(b => b.quantity > 0).length;
      const activeStudentsCount = studentsData.filter((student) => student.is_active).length;
      const activeIssuedCount = issuedData.filter((item) => !item.is_returned).length;

      setStats({
        totalBooks: booksData.length,
        totalCategories: categoriesData.length,
        totalAuthors: authorsData.length,
        totalStudents: studentsData.length,
        activeStudents: activeStudentsCount,
        availableBooks: availableCount,
        booksIssued: activeIssuedCount
      });

      // If student is logged in, fetch their borrowed books
      if (studentUser && studentId) {
        try {
          const studentIssued = issuedData.filter(
            (item) => item.student_id === studentId && !item.is_returned
          );

          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const dueSoonCount = studentIssued.filter((item) => {
            if (!item.due_date) return false;
            const dueDate = new Date(item.due_date);
            dueDate.setHours(0, 0, 0, 0);
            const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
            return diffDays >= 0 && diffDays <= 2;
          }).length;

          setStudentStats({
            borrowed: studentIssued.length,
            dueSoon: dueSoonCount
          });
        } catch (error) {
          console.error("Error fetching student data");
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#f8f9fa' }}>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #0d6efd 0%, #0dcaf0 100%)',
        color: 'white',
        padding: '80px 20px',
        textAlign: 'center',
        minHeight: '500px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div className='container'>
          <div style={{ marginBottom: '30px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              width: '80px',
              height: '80px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              fontSize: '40px',
              marginBottom: '20px'
            }}>
              <i className='fa-solid fa-book-open-reader'></i>
            </div>
          </div>
          <h1 className='fw-bold mb-3' style={{ fontSize: '48px' }}>
            Welcome to ICE Smart Library
          </h1>
          <p className='lead mb-5' style={{ fontSize: '18px', opacity: 0.95 }}>
            A modern library management system for efficient book organization, student management, and smooth issuance tracking
          </p>
          <div className='d-flex gap-3 justify-content-center flex-wrap'>
            <button 
              className='btn btn-light btn-lg fw-semibold rounded-4 px-5'
              onClick={() => navigate('/admin-login')}
            >
              <i className='fa-solid fa-shield me-2'></i>Admin Login
            </button>
            <button 
              className='btn btn-outline-light btn-lg fw-semibold rounded-4 px-5'
              onClick={() => navigate('/user-login')}
            >
              <i className='fa-solid fa-user me-2'></i>Student Login
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className='py-5'>
        <div className='container'>
          <div className='text-center mb-5'>
            <h2 className='fw-bold mb-2'>Key Features</h2>
            <p className='text-muted'>Everything you need to manage a modern library</p>
          </div>

          <div className='row g-4'>
            <div className='col-md-3'>
              <div className='card border-0 shadow-sm rounded-4 h-100'>
                <div className='card-body p-4 text-center'>
                  <div style={{
                    background: '#e7f1ff',
                    color: '#0d6efd',
                    width: '60px',
                    height: '60px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '50%',
                    fontSize: '28px',
                    marginBottom: '15px'
                  }}>
                    <i className='fa-solid fa-book'></i>
                  </div>
                  <h5 className='fw-bold mb-2'>Book Management</h5>
                  <p className='text-muted small'>Add, edit, and organize books with categories and authors</p>
                </div>
              </div>
            </div>

            <div className='col-md-3'>
              <div className='card border-0 shadow-sm rounded-4 h-100'>
                <div className='card-body p-4 text-center'>
                  <div style={{
                    background: '#f0e7ff',
                    color: '#6f42c1',
                    width: '60px',
                    height: '60px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '50%',
                    fontSize: '28px',
                    marginBottom: '15px'
                  }}>
                    <i className='fa-solid fa-layer-group'></i>
                  </div>
                  <h5 className='fw-bold mb-2'>Categories & Authors</h5>
                  <p className='text-muted small'>Organize books by categories and manage author information</p>
                </div>
              </div>
            </div>

            <div className='col-md-3'>
              <div className='card border-0 shadow-sm rounded-4 h-100'>
                <div className='card-body p-4 text-center'>
                  <div style={{
                    background: '#e7f5f0',
                    color: '#20c997',
                    width: '60px',
                    height: '60px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '50%',
                    fontSize: '28px',
                    marginBottom: '15px'
                  }}>
                    <i className='fa-solid fa-arrow-right-arrow-left'></i>
                  </div>
                  <h5 className='fw-bold mb-2'>Smart Issuance</h5>
                  <p className='text-muted small'>Issue and return books with automatic tracking and fines</p>
                </div>
              </div>
            </div>

            <div className='col-md-3'>
              <div className='card border-0 shadow-sm rounded-4 h-100'>
                <div className='card-body p-4 text-center'>
                  <div style={{
                    background: '#fff3e0',
                    color: '#fd7e14',
                    width: '60px',
                    height: '60px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '50%',
                    fontSize: '28px',
                    marginBottom: '15px'
                  }}>
                    <i className='fa-solid fa-users'></i>
                  </div>
                  <h5 className='fw-bold mb-2'>Student Management</h5>
                  <p className='text-muted small'>Manage student profiles and track their book borrowing history</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Admin Features Section */}
      <section className='py-5' style={{ background: '#f8f9fa' }}>
        <div className='container'>
          <div className='row align-items-center'>
            <div className='col-md-6'>
              <h2 className='fw-bold mb-3'>For Administrators</h2>
              <p className='text-muted mb-4'>
                Get complete control over your library operations with our powerful admin dashboard.
              </p>
              <ul className='list-unstyled'>
                <li className='mb-3 d-flex gap-3'>
                  <i className='fa-solid fa-circle-check text-success fs-5'></i>
                  <span>Real-time dashboard with library statistics</span>
                </li>
                <li className='mb-3 d-flex gap-3'>
                  <i className='fa-solid fa-circle-check text-success fs-5'></i>
                  <span>Complete book inventory management</span>
                </li>
                <li className='mb-3 d-flex gap-3'>
                  <i className='fa-solid fa-circle-check text-success fs-5'></i>
                  <span>Track issued and returned books</span>
                </li>
                <li className='mb-3 d-flex gap-3'>
                  <i className='fa-solid fa-circle-check text-success fs-5'></i>
                  <span>Manage student accounts and records</span>
                </li>
                <li className='mb-3 d-flex gap-3'>
                  <i className='fa-solid fa-circle-check text-success fs-5'></i>
                  <span>Secure account with password protection</span>
                </li>
              </ul>
              <button 
                className='btn btn-primary btn-lg rounded-4 mt-3'
                onClick={() => navigate('/admin-login')}
              >
                <i className='fa-solid fa-shield me-2'></i>Go to Admin Login
              </button>
            </div>
            <div className='col-md-6'>
              <div className='card border-0 shadow-lg rounded-4'>
                <div className='card-body p-0'>
                  <div style={{
                    background: 'linear-gradient(135deg, #0d6efd 0%, #0dcaf0 100%)',
                    padding: '40px',
                    borderRadius: '24px 24px 0 0',
                    color: 'white',
                    textAlign: 'center'
                  }}>
                    <i className='fa-solid fa-gauge-high' style={{ fontSize: '48px' }}></i>
                    <p className='fw-bold mt-3 mb-0'>Admin Dashboard</p>
                  </div>
                  <div className='p-4'>
                    <p className='text-muted mb-3'>
                      <strong className='text-dark'>Total Books:</strong> {loading ? '...' : stats.totalBooks}
                    </p>
                    <p className='text-muted mb-3'>
                      <strong className='text-dark'>Active Students:</strong> {loading ? '...' : stats.activeStudents}
                    </p>
                    <p className='text-muted mb-3'>
                      <strong className='text-dark'>Books Issued:</strong> {loading ? '...' : stats.booksIssued}
                    </p>
                    <p className='text-muted mb-0'>
                      <strong className='text-dark'>Categories:</strong> {loading ? '...' : stats.totalCategories}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Student Features Section */}
      <section className='py-5'>
        <div className='container'>
          <div className='row align-items-center'>
            <div className='col-md-6 order-md-2'>
              <h2 className='fw-bold mb-3'>For Students</h2>
              <p className='text-muted mb-4'>
                Browse books, check availability, and manage your borrowing records easily.
              </p>
              <ul className='list-unstyled'>
                <li className='mb-3 d-flex gap-3'>
                  <i className='fa-solid fa-circle-check text-success fs-5'></i>
                  <span>Browse complete library catalog</span>
                </li>
                <li className='mb-3 d-flex gap-3'>
                  <i className='fa-solid fa-circle-check text-success fs-5'></i>
                  <span>Check book availability and details</span>
                </li>
                <li className='mb-3 d-flex gap-3'>
                  <i className='fa-solid fa-circle-check text-success fs-5'></i>
                  <span>View your borrowing history</span>
                </li>
                <li className='mb-3 d-flex gap-3'>
                  <i className='fa-solid fa-circle-check text-success fs-5'></i>
                  <span>Track due dates and fines</span>
                </li>
                <li className='mb-3 d-flex gap-3'>
                  <i className='fa-solid fa-circle-check text-success fs-5'></i>
                  <span>Secure login with password protection</span>
                </li>
              </ul>
              <button 
                className='btn btn-primary btn-lg rounded-4 mt-3'
                onClick={() => navigate('/user-login')}
              >
                <i className='fa-solid fa-user me-2'></i>Go to Student Login
              </button>
            </div>
            <div className='col-md-6 order-md-1'>
              <div className='card border-0 shadow-lg rounded-4'>
                <div className='card-body p-0'>
                  <div style={{
                    background: 'linear-gradient(135deg, #20c997 0%, #198754 100%)',
                    padding: '40px',
                    borderRadius: '24px 24px 0 0',
                    color: 'white',
                    textAlign: 'center'
                  }}>
                    <i className='fa-solid fa-book-open' style={{ fontSize: '48px' }}></i>
                    <p className='fw-bold mt-3 mb-0'>Book Catalog</p>
                  </div>
                  <div className='p-4'>
                    <p className='text-muted mb-3'>
                      <strong className='text-dark'>Available Books:</strong> {loading ? '...' : stats.availableBooks}
                    </p>
                    <p className='text-muted mb-3'>
                      <strong className='text-dark'>Categories:</strong> {loading ? '...' : stats.totalCategories}
                    </p>
                    <p className='text-muted mb-3'>
                      <strong className='text-dark'>Your Borrowed:</strong> {loading ? '...' : studentStats.borrowed}
                    </p>
                    <p className='text-muted mb-0'>
                      <strong className='text-dark'>Due Soon:</strong> {loading ? '...' : studentStats.dueSoon}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        background: 'linear-gradient(135deg, #0d6efd 0%, #0dcaf0 100%)',
        color: 'white',
        padding: '60px 20px',
        textAlign: 'center'
      }}>
        <div className='container'>
          <h2 className='fw-bold mb-3'>Ready to Get Started?</h2>
          <p className='mb-4' style={{ fontSize: '16px', opacity: 0.95 }}>
            Choose your role and login to access the Smart Library system
          </p>
          <div className='d-flex gap-3 justify-content-center flex-wrap'>
            <button 
              className='btn btn-light btn-lg fw-semibold rounded-4 px-5'
              onClick={() => navigate('/admin-login')}
            >
              <i className='fa-solid fa-shield me-2'></i>Admin Portal
            </button>
            <button 
              className='btn btn-outline-light btn-lg fw-semibold rounded-4 px-5'
              onClick={() => navigate('/user-login')}
            >
              <i className='fa-solid fa-user me-2'></i>Student Portal
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className='bg-dark text-white py-4 mt-5'>
        <div className='container'>
          <div className='row'>
            <div className='col-md-6'>
              <h5 className='fw-bold mb-2'>
                <i className='fa-solid fa-book-open-reader me-2'></i>
                ICE Smart Library
              </h5>
              <p className='text-muted small'>
                A modern solution for library management and student engagement.
              </p>
            </div>
            <div className='col-md-6 text-md-end'>
              <p className='text-muted small mb-0'>
                &copy; 2026 ICE Smart Library. All rights reserved.
              </p>
              <p className='text-muted small'>
                Version 1.0 | <i className='fa-solid fa-envelope me-1'></i>support@icelibrary.edu
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
