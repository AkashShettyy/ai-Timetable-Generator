from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.views.decorators.csrf import csrf_exempt
from models.models import Faculty, Student

@api_view(['POST'])
@permission_classes([AllowAny])
@csrf_exempt
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)
    
    user = authenticate(username=username, password=password)
    if user:
        login(request, user)
        
        # Determine user role
        role = 'admin'
        profile_data = {}
        
        # Check if user is faculty
        try:
            faculty = Faculty.objects.get(user=user)
            role = 'faculty'
            profile_data = {
                'employee_id': faculty.employee_id,
                'department': faculty.department,
                'specializations': faculty.specializations
            }
        except Faculty.DoesNotExist:
            # Check if user is student
            try:
                student = Student.objects.get(user=user)
                role = 'student'
                profile_data = {
                    'student_id': student.student_id,
                    'program': student.program,
                    'semester': student.semester,
                    'batch_year': student.batch_year
                }
            except Student.DoesNotExist:
                # Default to admin - check if superuser
                if user.is_superuser or user.is_staff:
                    role = 'admin'
                else:
                    # Regular user without profile, treat as admin
                    role = 'admin'
        
        return Response({
            'success': True,
            'user': {
                'id': user.id,
                'username': user.username,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'email': user.email,
                'role': role,
                'profile': profile_data
            }
        })
    
    return Response({'error': 'Invalid username or password'}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['POST'])
@permission_classes([AllowAny])
@csrf_exempt
def logout_view(request):
    logout(request)
    return Response({'success': True, 'message': 'Logged out successfully'})

@api_view(['GET'])
@permission_classes([AllowAny])
def profile_view(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    
    user = request.user
    role = 'admin'
    profile_data = {}
    
    # Check if user is faculty
    try:
        faculty = Faculty.objects.get(user=user)
        role = 'faculty'
        profile_data = {
            'employee_id': faculty.employee_id,
            'department': faculty.department,
            'specializations': faculty.specializations
        }
    except Faculty.DoesNotExist:
        # Check if user is student
        try:
            student = Student.objects.get(user=user)
            role = 'student'
            profile_data = {
                'student_id': student.student_id,
                'program': student.program,
                'semester': student.semester,
                'batch_year': student.batch_year
            }
        except Student.DoesNotExist:
            # Default to admin
            pass
    
    return Response({
        'user': {
            'id': user.id,
            'username': user.username,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'email': user.email,
            'role': role,
            'profile': profile_data
        }
    })