from django.db import models
from django.contrib.auth.models import User

class Faculty(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    employee_id = models.CharField(max_length=20, unique=True)
    department = models.CharField(max_length=100)
    max_hours_per_week = models.IntegerField(default=20)
    specializations = models.JSONField(default=list)
    availability = models.JSONField(default=dict)
    
    def __str__(self):
        return f"{self.user.get_full_name()} ({self.employee_id})"

class Room(models.Model):
    ROOM_TYPES = [
        ('classroom', 'Classroom'),
        ('lab', 'Laboratory'),
        ('auditorium', 'Auditorium'),
        ('seminar', 'Seminar Hall'),
    ]
    
    room_number = models.CharField(max_length=20, unique=True)
    room_type = models.CharField(max_length=20, choices=ROOM_TYPES)
    capacity = models.IntegerField()
    equipment = models.JSONField(default=list)
    
    def __str__(self):
        return f"{self.room_number} ({self.room_type})"

class Course(models.Model):
    COURSE_TYPES = [
        ('theory', 'Theory'),
        ('practical', 'Practical'),
        ('fieldwork', 'Fieldwork'),
        ('internship', 'Internship'),
    ]
    
    course_code = models.CharField(max_length=20, unique=True)
    course_name = models.CharField(max_length=200)
    credits = models.IntegerField()
    course_type = models.CharField(max_length=20, choices=COURSE_TYPES)
    semester = models.IntegerField()
    department = models.CharField(max_length=100)
    is_elective = models.BooleanField(default=False)
    prerequisites = models.ManyToManyField('self', blank=True, symmetrical=False)
    
    def __str__(self):
        return f"{self.course_code} - {self.course_name}"

class Student(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    student_id = models.CharField(max_length=20, unique=True)
    program = models.CharField(max_length=50)
    semester = models.IntegerField()
    batch_year = models.IntegerField()
    electives = models.ManyToManyField(Course, blank=True)
    
    def __str__(self):
        return f"{self.user.get_full_name()} ({self.student_id})"

class TimeSlot(models.Model):
    DAYS = [
        ('monday', 'Monday'),
        ('tuesday', 'Tuesday'),
        ('wednesday', 'Wednesday'),
        ('thursday', 'Thursday'),
        ('friday', 'Friday'),
        ('saturday', 'Saturday'),
    ]
    
    day = models.CharField(max_length=10, choices=DAYS)
    start_time = models.TimeField()
    end_time = models.TimeField()
    
    class Meta:
        unique_together = ['day', 'start_time', 'end_time']
    
    def __str__(self):
        return f"{self.day} {self.start_time}-{self.end_time}"

class Timetable(models.Model):
    name = models.CharField(max_length=100)
    semester = models.IntegerField()
    academic_year = models.CharField(max_length=10)
    created_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=False)
    optimization_score = models.FloatField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} - {self.academic_year}"

class TimetableEntry(models.Model):
    timetable = models.ForeignKey(Timetable, on_delete=models.CASCADE, related_name='entries')
    course = models.ForeignKey(Course, on_delete=models.CASCADE)
    faculty = models.ForeignKey(Faculty, on_delete=models.CASCADE)
    room = models.ForeignKey(Room, on_delete=models.CASCADE)
    time_slot = models.ForeignKey(TimeSlot, on_delete=models.CASCADE)
    batch_size = models.IntegerField()
    
    class Meta:
        unique_together = ['timetable', 'time_slot', 'room']
    
    def __str__(self):
        return f"{self.course.course_code} - {self.time_slot}"

class Conflict(models.Model):
    CONFLICT_TYPES = [
        ('faculty_double_booking', 'Faculty Double Booking'),
        ('room_double_booking', 'Room Double Booking'),
        ('student_clash', 'Student Schedule Clash'),
        ('capacity_exceeded', 'Room Capacity Exceeded'),
    ]
    
    timetable = models.ForeignKey(Timetable, on_delete=models.CASCADE, related_name='conflicts')
    conflict_type = models.CharField(max_length=30, choices=CONFLICT_TYPES)
    description = models.TextField()
    severity = models.CharField(max_length=10, choices=[('low', 'Low'), ('medium', 'Medium'), ('high', 'High')])
    resolved = models.BooleanField(default=False)
    
    def __str__(self):
        return f"{self.conflict_type} - {self.timetable.name}"