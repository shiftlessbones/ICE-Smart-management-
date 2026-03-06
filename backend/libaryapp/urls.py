from django.contrib import admin
from django.urls import path
from .views import *

urlpatterns = [
    path('api/admin/login/', admin_login_api),
    
    path('api/categories/add/', add_category),
    path('api/categories/', list_category),
    path( 'api/update_category/<int:id>/', update_category),
    path( 'api/delete_category/<int:id>/', delete_category),
    
    path('api/authors/add/', add_author),
    path('api/authors/', list_authors),
    path( 'api/update_author/<int:id>/', update_author),
    path( 'api/delete_author/<int:id>/', delete_author),
    
    path('api/books/add/', add_book),
    path('api/books/', list_books),             
    path( 'api/update_book/<int:id>/', update_book),
    path( 'api/delete_book/<int:id>/', delete_book),
    
    path('api/students/', list_students),
    path('api/students/add/', add_student),
    path('api/update_student/<int:id>/', update_student),
    path('api/delete_student/<int:id>/', delete_student),
    
    path('api/issued-books/', list_issued_books),
    path('api/issue-book/', issue_book),
    path('api/return-book/<int:id>/', return_book),
    path('api/delete-issued-book/<int:id>/', delete_issued_book),
    
    path('api/change-password/', change_password),
    
    path('api/student/login/', student_login),
    path('api/student/register/', student_register),
    
    # Book Request APIs
    path('api/book-requests/', get_book_requests),
    path('api/request-book/', request_book),
    path('api/approve-request/<int:id>/', approve_request),
    path('api/reject-request/<int:id>/', reject_request),
    path('api/cancel-request/<int:id>/', cancel_request),

]
