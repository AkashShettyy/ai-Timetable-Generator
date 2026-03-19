from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from .permissions import IsAdminUser, IsFacultyUser, IsStudentUser, IsAdminOrFaculty

from models.models import Course, Faculty, Room, Student, Timetable, TimetableEntry, TimeSlot, Conflict
from .serializers import (
    CourseSerializer, FacultySerializer, RoomSerializer, StudentSerializer,
    TimetableSerializer, GenerateTimetableSerializer, AnalyticsSerializer
)
from ai.optimizer import GeneticAlgorithmOptimizer
from ai.conflict_checker import ConflictChecker
from utils.export_utils import generate_pdf_timetable, generate_excel_timetable

class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    permission_classes = [IsAdminUser]

class FacultyViewSet(viewsets.ModelViewSet):
    queryset = Faculty.objects.all()
    serializer_class = FacultySerializer
    permission_classes = [IsAdminUser]

class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    permission_classes = [IsAdminUser]

class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    permission_classes = [IsAdminUser]

class TimetableViewSet(viewsets.ModelViewSet):
    queryset = Timetable.objects.all()
    serializer_class = TimetableSerializer
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            # Allow all authenticated users to view timetables
            return []
        return [IsAdminUser()]
    
    def get_queryset(self):
        user = self.request.user
        try:
            student = Student.objects.get(user=user)
            # Students can only view active timetables
            return Timetable.objects.filter(is_active=True)
        except Student.DoesNotExist:
            try:
                faculty = Faculty.objects.get(user=user)
                # Faculty can view timetables containing their courses
                return Timetable.objects.filter(entries__faculty=faculty).distinct()
            except Faculty.DoesNotExist:
                # Admin sees all
                return Timetable.objects.all()
    
    @action(detail=True, methods=['post'])
    def activate(self, request, pk=None):
        timetable = self.get_object()
        Timetable.objects.filter(is_active=True).update(is_active=False)
        timetable.is_active = True
        timetable.save()
        return Response({'status': 'timetable activated'})

class GenerateTimetableView(APIView):
    permission_classes = [IsAdminUser]
    def post(self, request):
        serializer = GenerateTimetableSerializer(data=request.data)
        if serializer.is_valid():
            data = serializer.validated_data
            
            # Get courses for the semester
            courses = Course.objects.filter(id__in=data['course_ids'])
            faculty = Faculty.objects.all()
            rooms = Room.objects.all()
            time_slots = TimeSlot.objects.all()
            
            if not all([courses.exists(), faculty.exists(), rooms.exists(), time_slots.exists()]):
                return Response(
                    {'error': 'Insufficient data for timetable generation'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Run AI optimization
            optimizer = GeneticAlgorithmOptimizer(
                courses=list(courses),
                faculty=list(faculty),
                rooms=list(rooms),
                time_slots=list(time_slots)
            )
            
            optimized_schedule, fitness_score = optimizer.optimize()
            
            # Create timetable
            timetable = Timetable.objects.create(
                name=data['name'],
                semester=data['semester'],
                academic_year=data['academic_year'],
                optimization_score=fitness_score
            )
            
            # Create timetable entries
            for entry_data in optimized_schedule:
                TimetableEntry.objects.create(
                    timetable=timetable,
                    course=entry_data['course'],
                    faculty=entry_data['faculty'],
                    room=entry_data['room'],
                    time_slot=entry_data['time_slot'],
                    batch_size=entry_data['batch_size']
                )
            
            # Check for conflicts and create conflict records
            entries = TimetableEntry.objects.filter(timetable=timetable)
            conflict_checker = ConflictChecker(list(entries))
            conflicts = conflict_checker.check_all_conflicts()
            
            for conflict_data in conflicts:
                Conflict.objects.create(
                    timetable=timetable,
                    conflict_type=conflict_data['type'],
                    description=conflict_data['description'],
                    severity=conflict_data['severity']
                )
            
            return Response({
                'timetable_id': timetable.id,
                'optimization_score': fitness_score,
                'conflicts_count': len(conflicts),
                'message': 'Timetable generated successfully'
            })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ConflictCheckView(APIView):
    permission_classes = [IsAdminOrFaculty]
    def post(self, request):
        timetable_id = request.data.get('timetable_id')
        timetable = get_object_or_404(Timetable, id=timetable_id)
        
        entries = TimetableEntry.objects.filter(timetable=timetable)
        conflict_checker = ConflictChecker(list(entries))
        conflicts = conflict_checker.check_all_conflicts()
        
        summary = conflict_checker.generate_conflict_summary(conflicts)
        
        return Response({
            'conflicts': conflicts,
            'summary': summary,
            'total_conflicts': len(conflicts)
        })

class AnalyticsView(APIView):
    permission_classes = [IsAdminOrFaculty]
    def get(self, request):
        timetable_id = request.query_params.get('timetable_id')
        
        if timetable_id:
            timetable = get_object_or_404(Timetable, id=timetable_id)
            entries = TimetableEntry.objects.filter(timetable=timetable)
        else:
            # Get active timetable
            timetable = Timetable.objects.filter(is_active=True).first()
            if not timetable:
                return Response({'error': 'No active timetable found'}, status=status.HTTP_404_NOT_FOUND)
            entries = TimetableEntry.objects.filter(timetable=timetable)
        
        # Calculate faculty load distribution
        faculty_load = {}
        for entry in entries:
            faculty_name = entry.faculty.user.get_full_name()
            faculty_load[faculty_name] = faculty_load.get(faculty_name, 0) + entry.course.credits
        
        # Calculate room utilization
        room_utilization = {}
        total_slots = TimeSlot.objects.count()
        for room in Room.objects.all():
            used_slots = entries.filter(room=room).count()
            utilization_rate = (used_slots / total_slots) * 100 if total_slots > 0 else 0
            room_utilization[room.room_number] = round(utilization_rate, 2)
        
        # Get conflict summary
        conflict_checker = ConflictChecker(list(entries))
        conflicts = conflict_checker.check_all_conflicts()
        conflict_summary = conflict_checker.generate_conflict_summary(conflicts)
        
        analytics_data = {
            'faculty_load_distribution': faculty_load,
            'room_utilization': room_utilization,
            'conflict_summary': conflict_summary,
            'optimization_score': timetable.optimization_score or 0
        }
        
        serializer = AnalyticsSerializer(analytics_data)
        return Response(serializer.data)

class ExportPDFView(APIView):
    permission_classes = [IsAdminOrFaculty]
    def get(self, request, timetable_id):
        timetable = get_object_or_404(Timetable, id=timetable_id)
        pdf_content = generate_pdf_timetable(timetable)
        
        response = HttpResponse(pdf_content, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="timetable_{timetable.name}.pdf"'
        return response

class ExportExcelView(APIView):
    permission_classes = [IsAdminOrFaculty]
    def get(self, request, timetable_id):
        timetable = get_object_or_404(Timetable, id=timetable_id)
        excel_content = generate_excel_timetable(timetable)
        
        response = HttpResponse(
            excel_content,
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = f'attachment; filename="timetable_{timetable.name}.xlsx"'
        return response