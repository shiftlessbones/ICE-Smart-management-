from rest_framework import serializers
from datetime import timedelta

from .models import *

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id","name","is_active","created_at","updated_at"]
        
class AuthorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Author
        fields = ["id","name","created_at","updated_at"]

class BookSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    author_name = serializers.CharField(source='author.name', read_only=True)
    
    class Meta:
        model = Book
        fields = ["id","title","category","category_name","author","author_name","isbn","price","cover_image","pdf_file","pdf_link","is_issued","quantity","created_at","updated_at"]

class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ["id","student_id","full_name","email","mobile","is_active","created_at","updated_at"]
        extra_kwargs = {'password': {'write_only': True}}

class IssuedBookSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source='book.title', read_only=True)
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    student_id = serializers.CharField(source='student.student_id', read_only=True)
    category_name = serializers.CharField(source='book.category.name', read_only=True)
    author_name = serializers.CharField(source='book.author.name', read_only=True)
    isbn = serializers.CharField(source='book.isbn', read_only=True)
    due_date = serializers.SerializerMethodField()
    late_days = serializers.SerializerMethodField()
    
    class Meta:
        model = IssuedBook
        fields = ["id","book","book_title","category_name","author_name","isbn","student","student_name","student_id","issued_at","due_date","late_days","returned_at","is_returned","fine","remark","created_at","updated_at"]

    def get_due_date(self, obj):
        if not obj.issued_at:
            return None
        return (obj.issued_at + timedelta(days=7)).date()

    def get_late_days(self, obj):
        if not obj.returned_at or not obj.issued_at:
            return 0
        due_date = (obj.issued_at + timedelta(days=7)).date()
        late = (obj.returned_at.date() - due_date).days
        return late if late > 0 else 0

class BookRequestSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source='book.title', read_only=True)
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    student_id = serializers.CharField(source='student.student_id', read_only=True)
    category_name = serializers.CharField(source='book.category.name', read_only=True)
    author_name = serializers.CharField(source='book.author.name', read_only=True)
    
    class Meta:
        model = BookRequest
        fields = ["id", "book", "book_title", "student", "student_name", "student_id", 
                  "category_name", "author_name", "request_date", "status", "admin_remark", 
                  "created_at", "updated_at"]
