from django.contrib import admin
from .models import Faculty, Room, Course, Student, TimeSlot, Timetable, TimetableEntry, Conflict

@admin.register(Faculty)
class FacultyAdmin(admin.ModelAdmin):
    list_display = ['user', 'employee_id', 'department', 'max_hours_per_week']
    list_filter = ['department']
    search_fields = ['user__first_name', 'user__last_name', 'employee_id']

@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ['room_number', 'room_type', 'capacity']
    list_filter = ['room_type']
    search_fields = ['room_number']

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ['course_code', 'course_name', 'credits', 'course_type', 'semester']
    list_filter = ['course_type', 'semester', 'department', 'is_elective']
    search_fields = ['course_code', 'course_name']

@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ['user', 'student_id', 'program', 'semester', 'batch_year']
    list_filter = ['program', 'semester', 'batch_year']
    search_fields = ['user__first_name', 'user__last_name', 'student_id']

@admin.register(TimeSlot)
class TimeSlotAdmin(admin.ModelAdmin):
    list_display = ['day', 'start_time', 'end_time']
    list_filter = ['day']

@admin.register(Timetable)
class TimetableAdmin(admin.ModelAdmin):
    list_display = ['name', 'semester', 'academic_year', 'is_active', 'optimization_score']
    list_filter = ['semester', 'is_active']
    search_fields = ['name', 'academic_year']

@admin.register(TimetableEntry)
class TimetableEntryAdmin(admin.ModelAdmin):
    list_display = ['timetable', 'course', 'faculty', 'room', 'time_slot']
    list_filter = ['timetable', 'course__semester']

@admin.register(Conflict)
class ConflictAdmin(admin.ModelAdmin):
    list_display = ['timetable', 'conflict_type', 'severity', 'resolved']
    list_filter = ['conflict_type', 'severity', 'resolved']