from django.db import models

#ORM - object Relational Mapper

class TimestampModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        abstract = True


class Category(TimestampModel):
    name = models.CharField(max_length=200)
    is_active =models.BooleanField(default=True)
    
    def __str__(self):
        return self.name
    
class Author(TimestampModel):
    name = models.CharField(max_length=200)
    
    
    def __str__(self):
        return self.name
    
class Student(TimestampModel):
    student_id = models.CharField(max_length=100,unique=True)
    full_name = models.CharField(max_length=100)
    email = models.EmailField(max_length=100,unique=True)
    mobile = models.CharField(max_length=10)
    password = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)
    
    def __str__(self):
        return f"{self.full_name} ({self.student_id})"
    
#foreign key - one to many relationship(many children -> one parent)
class Book(TimestampModel):
    title =models.CharField(max_length=200)
    category = models.ForeignKey(Category,on_delete=models.PROTECT)
    author =models.ForeignKey(Author,on_delete=models.PROTECT)
    isbn = models.CharField(max_length=25,unique=True)
    price = models.DecimalField(max_digits=10,decimal_places=2)
    cover_image = models.ImageField(upload_to='book_covers/',blank=True,null=True)
    pdf_file = models.FileField(upload_to='book_pdfs/', blank=True, null=True)
    pdf_link = models.URLField(blank=True, null=True)
    is_issued = models.BooleanField(default=False)
    quantity = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"{self.title} by {self.isbn}"
    
class IssuedBook(TimestampModel):
    book =models.ForeignKey(Book,on_delete=models.CASCADE)
    student = models.ForeignKey(Student,on_delete=models.CASCADE)
    issued_at =models.DateTimeField(auto_now_add=True)
    returned_at = models.DateTimeField(null=True,blank=True)
    is_returned = models.BooleanField(default=False)
    fine = models.PositiveBigIntegerField(default=0)
    remark = models.TextField(blank=True,null=True)
    
    def __str__(self):
        return f"{self.book.title} issued to {self.student.full_name}"

class BookRequest(TimestampModel):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    
    book = models.ForeignKey(Book, on_delete=models.CASCADE)
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    request_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    admin_remark = models.TextField(blank=True, null=True)
    
    def __str__(self):
        return f"{self.student.full_name} requested {self.book.title}"