#!/usr/bin/env python3
"""
Seed database with sample data for timetable generation
"""
import os
import sys
import django
from datetime import time

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'timetable_project.settings')
django.setup()

from django.contrib.auth.models import User
from models.models import Faculty, Room, Course, Student, TimeSlot

def create_sample_data():
    print("🌱 Seeding database with sample data...")
    
    # Create time slots
    days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
    times = [
        (time(9, 0), time(10, 0)),
        (time(10, 0), time(11, 0)),
        (time(11, 0), time(12, 0)),
        (time(14, 0), time(15, 0)),
        (time(15, 0), time(16, 0)),
        (time(16, 0), time(17, 0)),
    ]
    
    for day in days:
        for start, end in times:
            TimeSlot.objects.get_or_create(
                day=day,
                start_time=start,
                end_time=end
            )
    
    # Create rooms
    rooms_data = [
        ('A101', 'classroom', 60),
        ('A102', 'classroom', 50),
        ('A103', 'classroom', 45),
        ('B201', 'lab', 30),
        ('B202', 'lab', 25),
        ('C301', 'auditorium', 200),
    ]
    
    for room_num, room_type, capacity in rooms_data:
        Room.objects.get_or_create(
            room_number=room_num,
            defaults={'room_type': room_type, 'capacity': capacity}
        )
    
    # Create faculty users and faculty records
    faculty_data = [
        ('Dr. John Smith', 'john.smith', 'Computer Science', ['Computer Science', 'AI']),
        ('Dr. Sarah Johnson', 'sarah.johnson', 'Mathematics', ['Mathematics', 'Statistics']),
        ('Prof. Mike Wilson', 'mike.wilson', 'Physics', ['Physics', 'Electronics']),
        ('Dr. Lisa Brown', 'lisa.brown', 'Chemistry', ['Chemistry', 'Biochemistry']),
        ('Prof. David Lee', 'david.lee', 'Computer Science', ['Programming', 'Software Engineering']),
    ]
    
    for full_name, username, dept, specs in faculty_data:
        first_name, last_name = full_name.split(' ', 1)
        user, created = User.objects.get_or_create(
            username=username,
            defaults={
                'first_name': first_name,
                'last_name': last_name,
                'email': f'{username}@university.edu'
            }
        )
        if created:
            user.set_password('faculty123')
            user.save()
        
        Faculty.objects.get_or_create(
            user=user,
            defaults={
                'employee_id': f'FAC{user.id:03d}',
                'department': dept,
                'specializations': specs,
                'max_hours_per_week': 20
            }
        )
    
    # Create courses
    courses_data = [
        ('CS101', 'Introduction to Programming', 4, 'theory', 1, 'Computer Science'),
        ('CS102', 'Data Structures', 4, 'theory', 2, 'Computer Science'),
        ('CS201', 'Database Systems', 3, 'theory', 3, 'Computer Science'),
        ('CS202', 'Web Development', 3, 'practical', 3, 'Computer Science'),
        ('MATH101', 'Calculus I', 4, 'theory', 1, 'Mathematics'),
        ('MATH201', 'Statistics', 3, 'theory', 2, 'Mathematics'),
        ('PHY101', 'Physics I', 4, 'theory', 1, 'Physics'),
        ('PHY201', 'Electronics', 3, 'practical', 2, 'Physics'),
        ('CHEM101', 'General Chemistry', 4, 'theory', 1, 'Chemistry'),
        ('CHEM201', 'Organic Chemistry', 3, 'practical', 2, 'Chemistry'),
    ]
    
    for code, name, credits, course_type, sem, dept in courses_data:
        Course.objects.get_or_create(
            course_code=code,
            defaults={
                'course_name': name,
                'credits': credits,
                'course_type': course_type,
                'semester': sem,
                'department': dept
            }
        )
    
    # Create demo users for testing
    print("👤 Creating demo users...")
    
    # Admin user
    admin_user, created = User.objects.get_or_create(
        username='admin',
        defaults={
            'first_name': 'Admin',
            'last_name': 'User',
            'email': 'admin@university.edu',
            'is_superuser': True,
            'is_staff': True
        }
    )
    if created:
        admin_user.set_password('admin123')
        admin_user.save()
    
    # Student user
    student_user, created = User.objects.get_or_create(
        username='student1',
        defaults={
            'first_name': 'John',
            'last_name': 'Student',
            'email': 'student1@university.edu'
        }
    )
    if created:
        student_user.set_password('student123')
        student_user.save()
        
        Student.objects.get_or_create(
            user=student_user,
            defaults={
                'student_id': 'STU001',
                'program': 'Computer Science',
                'semester': 1,
                'batch_year': 2024
            }
        )
    
    print("✅ Sample data created successfully!")
    print(f"📊 Created:")
    print(f"   - {TimeSlot.objects.count()} time slots")
    print(f"   - {Room.objects.count()} rooms")
    print(f"   - {Faculty.objects.count()} faculty members")
    print(f"   - {Course.objects.count()} courses")
    print(f"   - {User.objects.count()} users")
    print("\n👤 Demo accounts:")
    print("   - Admin: admin / admin123")
    print("   - Faculty: john.smith / faculty123")
    print("   - Student: student1 / student123")
    print("\n🚀 Ready to generate timetables!")

if __name__ == '__main__':
    create_sample_data()