from rest_framework import serializers
from models.models import Course, Faculty, Room, Student, Timetable, TimetableEntry, TimeSlot, Conflict
from django.contrib.auth.models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email']

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = '__all__'

class FacultySerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Faculty
        fields = '__all__'

class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = '__all__'

class StudentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    electives = CourseSerializer(many=True, read_only=True)
    
    class Meta:
        model = Student
        fields = '__all__'

class TimeSlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimeSlot
        fields = '__all__'

class TimetableEntrySerializer(serializers.ModelSerializer):
    course = CourseSerializer(read_only=True)
    faculty = FacultySerializer(read_only=True)
    room = RoomSerializer(read_only=True)
    time_slot = TimeSlotSerializer(read_only=True)
    
    class Meta:
        model = TimetableEntry
        fields = '__all__'

class TimetableSerializer(serializers.ModelSerializer):
    entries = TimetableEntrySerializer(many=True, read_only=True)
    
    class Meta:
        model = Timetable
        fields = '__all__'

class ConflictSerializer(serializers.ModelSerializer):
    class Meta:
        model = Conflict
        fields = '__all__'

class GenerateTimetableSerializer(serializers.Serializer):
    semester = serializers.IntegerField()
    academic_year = serializers.CharField(max_length=10)
    name = serializers.CharField(max_length=100)
    course_ids = serializers.ListField(child=serializers.IntegerField())
    
class AnalyticsSerializer(serializers.Serializer):
    faculty_load_distribution = serializers.DictField()
    room_utilization = serializers.DictField()
    conflict_summary = serializers.CharField()
    optimization_score = serializers.FloatField()