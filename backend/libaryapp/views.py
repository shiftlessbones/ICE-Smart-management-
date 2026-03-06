from unicodedata import category
from datetime import datetime, timedelta
import re

from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import transaction
from django.db.models.deletion import ProtectedError
from django.utils import timezone

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import *
from .serializers import *


@api_view(["POST"])
def admin_login_api(request):
    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(username=username, password=password)
    if user is not None and user.is_staff:
        return Response(
            {
                "success": True,
                "message": "Login successful",
                "username": username,
            },
            status=200,
        )
    else:
        return Response(
            {
                "success": False,
                "message": "Invalid credentials",
            },
            status=401,
        )


@api_view(["POST"])
def add_category(request):
    name = request.data.get("name")
    category_status = request.data.get("status", "1")

    is_active = True if str(category_status) == "1" else False

    category = Category.objects.create(name=name, is_active=is_active)
    serializer = CategorySerializer(category)

    return Response(
        {
            "success": True,
            "message": "Category added successfully",
            "category": serializer.data,
        },
        status=status.HTTP_201_CREATED

    )

@api_view(["GET"])
def list_category(request):
    Categories = Category.objects.all().order_by("-id")
    
    serializer = CategorySerializer(Categories, many=True)
    
    return Response( serializer.data, status= status.HTTP_200_OK)


from django.shortcuts import get_object_or_404
@api_view(["PUT"])
def update_category(request, id):
    category = get_object_or_404(Category, id=id)
    name = request.data.get("name")
    category_status = request.data.get("status","1")
    
    is_active = True if str(category_status) == "1" else False
    
    category.name = name
    category.is_active = is_active
    category.save()
    
    serializer = CategorySerializer(category)
    
    return Response(
        {
            "success": True,
            "message": "Category had been updated",
            "category": serializer.data,
        },
        status=status.HTTP_200_OK
    )
    
@api_view(["DELETE"])
def delete_category(request, id):
    category = get_object_or_404(Category, id=id)
    try:
        category.delete()
    except ProtectedError:
        return Response(
            {
                "success": False,
                "message": "Cannot delete category because it is linked to existing books"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    
    return Response(
        {
            "success": True,
            "message": "Category deleted successfully",
        },
        status=status.HTTP_200_OK
    )
    
@api_view(["POST"])
def add_author(request):
    name = request.data.get("name")
    
    author = Author.objects.create(name=name)
    serializer = AuthorSerializer(author)
    
    return Response(
        {
            "success": True,
            "message": "Author added successfully",
            "author": serializer.data,
        },
        status=status.HTTP_201_CREATED

    )
    
@api_view(["GET"])
def list_authors(request):
    authors = Author.objects.all().order_by("-id")
    
    serializer = AuthorSerializer(authors, many=True)
    
    return Response( serializer.data, status= status.HTTP_200_OK)

@api_view(["PUT"])
def update_author(request, id):
    author = get_object_or_404(Author, id=id)
    name = request.data.get("name")
    
    
    author.name = name
    author.save()
    
    serializer = AuthorSerializer(author)
    
    return Response(
        {
            "success": True,
            "message": "Author had been updated",
            "author": serializer.data,
        },
        status=status.HTTP_200_OK
    )
    
@api_view(["DELETE"])
def delete_author(request, id):
    author = get_object_or_404(Author, id=id)
    try:
        author.delete()
    except ProtectedError:
        return Response(
            {
                "success": False,
                "message": "Cannot delete author because it is linked to existing books"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    
    return Response(
        {
            "success": True,
            "message": "Author deleted successfully",
        },
        status=status.HTTP_200_OK
    )
    
@api_view(["POST"])
def add_book(request):
    title = request.data.get("title")
    category_id = request.data.get("category")
    author_id = request.data.get("author")
    isbn = request.data.get("isbn")
    price = request.data.get("price")
    cover_image = request.data.get("cover_image")
    pdf_file = request.FILES.get("pdf_file")
    pdf_link = (request.data.get("pdf_link") or "").strip()
    quantity = request.data.get("quantity")

    if pdf_file and pdf_link:
        return Response(
            {
                "success": False,
                "message": "Please provide either a PDF file or a PDF link, not both"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if pdf_file:
        if not str(pdf_file.name).lower().endswith('.pdf'):
            return Response(
                {
                    "success": False,
                    "message": "Only PDF files are allowed"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

    book = Book.objects.create(
        title=title,
        category_id=category_id,
        author_id=author_id,
        isbn=isbn,
        price=price,
        cover_image=cover_image,
        pdf_file=pdf_file,
        pdf_link=pdf_link if pdf_link else None,
        quantity=quantity
    )
    serializer = BookSerializer(book)
    return Response(
        {
            "success": True,
            "message": "Book added successfully",
            "book": serializer.data,
        },
        status=status.HTTP_201_CREATED

    )

@api_view(["GET"])
def list_books(request):
    books = Book.objects.all().order_by("-id")
    
    serializer = BookSerializer(books, many=True)
    
    return Response( serializer.data, status= status.HTTP_200_OK)

@api_view(["PUT"])
def update_book(request, id):
    book = get_object_or_404(Book, id=id)
    title = request.data.get("title")
    category_id = request.data.get("category")
    author_id = request.data.get("author")
    isbn = request.data.get("isbn")
    price = request.data.get("price")
    cover_image = request.data.get("cover_image")
    pdf_file = request.FILES.get("pdf_file")
    pdf_link = request.data.get("pdf_link")
    quantity = request.data.get("quantity")
    
    book.title = title
    book.category_id = category_id
    book.author_id = author_id
    book.isbn = isbn
    book.price = price
    if cover_image:
        book.cover_image = cover_image
    if pdf_file:
        if not str(pdf_file.name).lower().endswith('.pdf'):
            return Response(
                {
                    "success": False,
                    "message": "Only PDF files are allowed"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        book.pdf_file = pdf_file
    if pdf_link is not None:
        clean_link = str(pdf_link).strip()
        book.pdf_link = clean_link if clean_link else None
    book.quantity = quantity
    book.save()
    
    serializer = BookSerializer(book)
    
    return Response(
        {
            "success": True,
            "message": "Book had been updated",
            "book": serializer.data,
        },
        status=status.HTTP_200_OK
    )
    
@api_view(["DELETE"])
def delete_book(request, id):
    book = get_object_or_404(Book, id=id)
    book.delete()
    
    
    return Response(
        {
            "success": True,
            "message": "Book deleted successfully",
        },
        status=status.HTTP_200_OK
    )

# Student endpoints
@api_view(["GET"])
def list_students(request):
    students = Student.objects.all().order_by("-id")
    serializer = StudentSerializer(students, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(["POST"])
def add_student(request):
    student_id = request.data.get("student_id")
    full_name = request.data.get("full_name")
    email = request.data.get("email")
    mobile = request.data.get("mobile")
    password = request.data.get("password")
    student_status = request.data.get("status", "1")
    
    is_active = True if str(student_status) == "1" else False
    
    # Check if student_id already exists
    if Student.objects.filter(student_id=student_id).exists():
        return Response(
            {
                "success": False,
                "message": "Student ID already exists"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Check if email already exists
    if Student.objects.filter(email=email).exists():
        return Response(
            {
                "success": False,
                "message": "Email already exists"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    student = Student.objects.create(
        student_id=student_id,
        full_name=full_name,
        email=email,
        mobile=mobile,
        password=password,
        is_active=is_active
    )
    serializer = StudentSerializer(student)
    
    return Response(
        {
            "success": True,
            "message": "Student added successfully",
            "student": serializer.data,
        },
        status=status.HTTP_201_CREATED
    )

@api_view(["PUT"])
def update_student(request, id):
    student = get_object_or_404(Student, id=id)
    
    student_id = request.data.get("student_id")
    full_name = request.data.get("full_name")
    email = request.data.get("email")
    mobile = request.data.get("mobile")
    password = request.data.get("password")
    student_status = request.data.get("status", "1")
    
    is_active = True if str(student_status) == "1" else False
    
    # Check if student_id exists for another student
    if Student.objects.filter(student_id=student_id).exclude(id=id).exists():
        return Response(
            {
                "success": False,
                "message": "Student ID already exists"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Check if email exists for another student
    if Student.objects.filter(email=email).exclude(id=id).exists():
        return Response(
            {
                "success": False,
                "message": "Email already exists"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    student.student_id = student_id
    student.full_name = full_name
    student.email = email
    student.mobile = mobile
    if password:  # Only update password if provided
        student.password = password
    student.is_active = is_active
    student.save()
    
    serializer = StudentSerializer(student)
    
    return Response(
        {
            "success": True,
            "message": "Student updated successfully",
            "student": serializer.data,
        },
        status=status.HTTP_200_OK
    )

@api_view(["DELETE"])
def delete_student(request, id):
    student = get_object_or_404(Student, id=id)
    student.delete()
    
    return Response(
        {
            "success": True,
            "message": "Student deleted successfully",
        },
        status=status.HTTP_200_OK
    )

# Issued Books endpoints
@api_view(["GET"])
def list_issued_books(request):
    approved_requests = BookRequest.objects.select_related("book", "student").filter(status="approved")
    for book_request in approved_requests:
        already_exists = IssuedBook.objects.filter(
            remark__startswith=f"Issued via approved request #{book_request.id}",
            book=book_request.book,
            student=book_request.student,
        ).exists()

        if already_exists:
            continue

        book = book_request.book
        if book.quantity <= 0 or book.is_issued:
            continue

        with transaction.atomic():
            IssuedBook.objects.create(
                book=book,
                student=book_request.student,
                remark=f"Issued via approved request #{book_request.id}",
            )
            book.is_issued = True
            book.quantity -= 1
            book.save(update_fields=["is_issued", "quantity", "updated_at"])

    issued_books = IssuedBook.objects.all().order_by("-id")
    serializer = IssuedBookSerializer(issued_books, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(["POST"])
def issue_book(request):
    book_id = request.data.get("book")
    student_id = request.data.get("student")
    remark = request.data.get("remark", "")
    issued_date = request.data.get("issued_date")
    
    try:
        book = Book.objects.get(id=book_id)
        student = Student.objects.get(id=student_id)
        
        # Check if book is available
        if book.is_issued or book.quantity <= 0:
            return Response(
                {
                    "success": False,
                    "message": "Book is not available for issue"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        issue_datetime = timezone.now()
        if issued_date:
            try:
                parsed_date = datetime.strptime(issued_date, "%Y-%m-%d")
                issue_datetime = timezone.make_aware(
                    datetime.combine(parsed_date.date(), datetime.min.time())
                )
            except ValueError:
                return Response(
                    {
                        "success": False,
                        "message": "Invalid issue date format. Use YYYY-MM-DD"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

        # Issue the book
        issued_book = IssuedBook.objects.create(
            book=book,
            student=student,
            remark=remark
        )
        issued_book.issued_at = issue_datetime
        issued_book.save(update_fields=["issued_at", "updated_at"])
        
        # Update book status
        book.is_issued = True
        book.quantity -= 1
        book.save()
        
        serializer = IssuedBookSerializer(issued_book)
        
        return Response(
            {
                "success": True,
                "message": f"Book '{book.title}' issued to {student.full_name}",
                "issued_book": serializer.data
            },
            status=status.HTTP_201_CREATED
        )
    except Book.DoesNotExist:
        return Response(
            {"success": False, "message": "Book not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    except Student.DoesNotExist:
        return Response(
            {"success": False, "message": "Student not found"},
            status=status.HTTP_404_NOT_FOUND
        )

@api_view(["PUT"])
def return_book(request, id):
    try:
        issued_book = IssuedBook.objects.get(id=id)
        
        if issued_book.is_returned:
            return Response(
                {
                    "success": False,
                    "message": "Book already returned"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Mark as returned
        issued_book.is_returned = True
        issued_book.returned_at = timezone.now()

        fine_value = request.data.get("fine", 0)
        try:
            fine_value = int(fine_value)
            if fine_value < 0:
                return Response(
                    {
                        "success": False,
                        "message": "Fine amount cannot be negative"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )
        except (TypeError, ValueError):
            return Response(
                {
                    "success": False,
                    "message": "Invalid fine amount"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        issued_book.fine = fine_value

        issued_book.save()
        
        # Update book status
        book = issued_book.book
        book.is_issued = False
        book.quantity += 1
        book.save()
        
        serializer = IssuedBookSerializer(issued_book)
        
        return Response(
            {
                "success": True,
                "message": "Book returned successfully",
                "issued_book": serializer.data
            },
            status=status.HTTP_200_OK
        )
    except IssuedBook.DoesNotExist:
        return Response(
            {"success": False, "message": "Issued book record not found"},
            status=status.HTTP_404_NOT_FOUND
        )

@api_view(["DELETE"])
def delete_issued_book(request, id):
    try:
        issued_book = IssuedBook.objects.get(id=id)

        if not issued_book.is_returned:
            return Response(
                {
                    "success": False,
                    "message": "Only returned records can be deleted"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        linked_request_id = None
        remark = issued_book.remark or ""
        match = re.search(r"Issued via approved request #(\d+)", remark)
        if match:
            linked_request_id = int(match.group(1))

        issued_book.delete()

        if linked_request_id:
            BookRequest.objects.filter(id=linked_request_id).delete()

        return Response(
            {
                "success": True,
                "message": "Issued record deleted successfully"
            },
            status=status.HTTP_200_OK
        )
    except IssuedBook.DoesNotExist:
        return Response(
            {"success": False, "message": "Issued book record not found"},
            status=status.HTTP_404_NOT_FOUND
        )

@api_view(["POST"])
def change_password(request):
    username = request.data.get("username")
    current_password = request.data.get("current_password")
    new_password = request.data.get("new_password")
    
    try:
        user = User.objects.get(username=username)
        
        # Verify current password
        if not user.check_password(current_password):
            return Response(
                {
                    "success": False,
                    "message": "Current password is incorrect"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if new password is different from current
        if user.check_password(new_password):
            return Response(
                {
                    "success": False,
                    "message": "New password must be different from current password"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Set new password
        user.set_password(new_password)
        user.save()
        
        return Response(
            {
                "success": True,
                "message": "Password changed successfully"
            },
            status=status.HTTP_200_OK
        )
    except User.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "User not found"
            },
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {
                "success": False,
                "message": f"Error: {str(e)}"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(["POST"])
def student_login(request):
    student_id = request.data.get("student_id")
    password = request.data.get("password")
    
    try:
        student = Student.objects.get(student_id=student_id)
        
        if not student.is_active:
            return Response(
                {
                    "success": False,
                    "message": "Your account has been deactivated"
                },
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Check password (compare directly since it's stored as plain text)
        if student.password != password:
            return Response(
                {
                    "success": False,
                    "message": "Invalid student ID or password"
                },
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        return Response(
            {
                "success": True,
                "message": "Login successful",
                "student_id": student.student_id,
                "full_name": student.full_name,
                "email": student.email
            },
            status=status.HTTP_200_OK
        )
    except Student.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Invalid student ID or password"
            },
            status=status.HTTP_401_UNAUTHORIZED
        )

@api_view(["POST"])
def student_register(request):
    student_id = request.data.get("student_id")
    full_name = request.data.get("full_name")
    email = request.data.get("email")
    mobile = request.data.get("mobile")
    password = request.data.get("password")
    
    # Validation
    if not all([student_id, full_name, email, mobile, password]):
        return Response(
            {
                "success": False,
                "message": "All fields are required"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Check if student already exists
    if Student.objects.filter(student_id=student_id).exists():
        return Response(
            {
                "success": False,
                "message": "Student ID already exists"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if Student.objects.filter(email=email).exists():
        return Response(
            {
                "success": False,
                "message": "Email already registered"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        student = Student.objects.create(
            student_id=student_id,
            full_name=full_name,
            email=email,
            mobile=mobile,
            password=password,  # In production, use proper password hashing
            is_active=True
        )
        
        serializer = StudentSerializer(student)
        
        return Response(
            {
                "success": True,
                "message": "Registration successful! Please login to continue",
                "student": serializer.data
            },
            status=status.HTTP_201_CREATED
        )
    except Exception as e:
        return Response(
            {
                "success": False,
                "message": f"Error during registration: {str(e)}"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

# =============== Book Request APIs ===============

@api_view(['GET'])
def get_book_requests(request):
    """Get all book requests"""
    try:
        requests_data = BookRequest.objects.all().order_by('-request_date')
        serializer = BookRequestSerializer(requests_data, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response(
            {
                "success": False,
                "message": f"Error fetching requests: {str(e)}"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(['POST'])
def request_book(request):
    """Student requests a book"""
    student_id = request.data.get('student_id')
    book_id = request.data.get('book_id')
    
    if not student_id or not book_id:
        return Response(
            {
                "success": False,
                "message": "Student ID and Book ID are required"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        student = Student.objects.get(student_id=student_id)
        book = Book.objects.get(id=book_id)

        if book.is_issued or book.quantity <= 0:
            return Response(
                {
                    "success": False,
                    "message": "Book is not available for request"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if student already has a pending request for this book
        existing_request = BookRequest.objects.filter(
            student=student,
            book=book,
            status='pending'
        ).exists()
        
        if existing_request:
            return Response(
                {
                    "success": False,
                    "message": "You already have a pending request for this book"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create the book request
        book_request = BookRequest.objects.create(
            student=student,
            book=book,
            status='pending'
        )
        
        serializer = BookRequestSerializer(book_request)
        
        return Response(
            {
                "success": True,
                "message": "Book request submitted successfully",
                "data": serializer.data
            },
            status=status.HTTP_201_CREATED
        )
        
    except Student.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Student not found"
            },
            status=status.HTTP_404_NOT_FOUND
        )
    except Book.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Book not found"
            },
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {
                "success": False,
                "message": f"Error creating request: {str(e)}"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(['PUT'])
def approve_request(request, id):
    """Admin approves a book request"""
    try:
        book_request = BookRequest.objects.select_related('book', 'student').get(id=id)
        
        if book_request.status != 'pending':
            return Response(
                {
                    "success": False,
                    "message": "This request has already been processed"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        with transaction.atomic():
            book = book_request.book
            student = book_request.student

            if book.is_issued or book.quantity <= 0:
                return Response(
                    {
                        "success": False,
                        "message": "Book is no longer available to issue"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            already_issued = IssuedBook.objects.filter(
                book=book,
                student=student,
                is_returned=False,
            ).exists()
            if already_issued:
                return Response(
                    {
                        "success": False,
                        "message": "This student already has this book issued"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            issued_book = IssuedBook.objects.create(
                book=book,
                student=student,
                remark=f"Issued via approved request #{book_request.id}"
            )

            book.is_issued = True
            book.quantity -= 1
            book.save(update_fields=["is_issued", "quantity", "updated_at"])

            book_request.status = 'approved'
            book_request.admin_remark = request.data.get('admin_remark', '')
            book_request.save(update_fields=["status", "admin_remark", "updated_at"])
        
        serializer = BookRequestSerializer(book_request)
        issued_serializer = IssuedBookSerializer(issued_book)
        
        return Response(
            {
                "success": True,
                "message": "Request approved and book issued successfully",
                "data": serializer.data,
                "issued_book": issued_serializer.data
            },
            status=status.HTTP_200_OK
        )
        
    except BookRequest.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Request not found"
            },
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {
                "success": False,
                "message": f"Error approving request: {str(e)}"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(['PUT'])
def reject_request(request, id):
    """Admin rejects a book request"""
    try:
        book_request = BookRequest.objects.get(id=id)
        
        if book_request.status != 'pending':
            return Response(
                {
                    "success": False,
                    "message": "This request has already been processed"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        book_request.status = 'rejected'
        book_request.admin_remark = request.data.get('admin_remark', '')
        book_request.save()
        
        serializer = BookRequestSerializer(book_request)
        
        return Response(
            {
                "success": True,
                "message": "Request rejected successfully",
                "data": serializer.data
            },
            status=status.HTTP_200_OK
        )
        
    except BookRequest.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Request not found"
            },
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {
                "success": False,
                "message": f"Error rejecting request: {str(e)}"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(['DELETE'])
def cancel_request(request, id):
    """Student cancels their pending book request"""
    try:
        book_request = BookRequest.objects.get(id=id)
        
        if book_request.status != 'pending':
            return Response(
                {
                    "success": False,
                    "message": "Only pending requests can be cancelled"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        book_request.delete()
        
        return Response(
            {
                "success": True,
                "message": "Request cancelled successfully"
            },
            status=status.HTTP_200_OK
        )
        
    except BookRequest.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Request not found"
            },
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {
                "success": False,
                "message": f"Error cancelling request: {str(e)}"
            },
            status=status.HTTP_400_BAD_REQUEST
        )