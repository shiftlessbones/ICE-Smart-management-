import { useState } from 'react'
import Header from './components/Header'
import { Route, Routes } from 'react-router-dom'
import AdminLogin from './pages/AdminLogin' 
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AdminDashboard from './pages/AdminDashboard';
import AddCategory from './pages/AddCategory';
import ManageCategories from './pages/ManageCategories';
import AddAuthor from './pages/AddAuthor';
import ManageAuthor from './pages/ManageAuthors';
import AddBook from './pages/AddBook';
import ManageBooks from './pages/ManageBooks';
import IssuedBooks from './pages/IssuedBook';
import ChangePassword from './pages/ChangePassword';
import Home from './pages/Home';
import UserLogin from './pages/UserLogin';
import UserRegister from './pages/UserRegister';
import AddStudent from './pages/AddStudent';
import ManageStudents from './pages/ManageStudents';
import StudentDashboard from './pages/StudentDashboard';
import ManageBookRequests from './pages/ManageBookRequests';

// additional imports can go here
function App() {
  return (
    <>
      <Header />
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" />
      <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/admin-login" element={<AdminLogin/>} />
        <Route path="/user-login" element={<UserLogin/>} />
        <Route path="/user-register" element={<UserRegister/>} />
        <Route path="/student/dashboard" element={<StudentDashboard/>} />
        <Route path="/admin/dashboard" element={<AdminDashboard/>} />
        <Route path="/admin/category_add" element={<AddCategory/>} />
        <Route path="/admin/category_manage" element={<ManageCategories/>} />
        <Route path="/admin/author_add" element={<AddAuthor/>} />
        <Route path="/admin/author_manage" element={<ManageAuthor/>} />
        <Route path="/admin/books_add" element={<AddBook/>} />
        <Route path="/admin/books_manage" element={<ManageBooks/>} /> 
        <Route path="/admin/student_add" element={<AddStudent/>} />
        <Route path="/admin/student_manage" element={<ManageStudents/>} />
        <Route path="/admin/book-requests" element={<ManageBookRequests/>} />
        <Route path="/admin/issued-books" element={<IssuedBooks/>} />
        <Route path="/admin/change-password" element={<ChangePassword/>} />
      </Routes>
    </>
  )
}

export default App
