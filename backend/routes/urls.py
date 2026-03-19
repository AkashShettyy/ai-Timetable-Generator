from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views, auth_views

router = DefaultRouter()
router.register(r'courses', views.CourseViewSet)
router.register(r'faculty', views.FacultyViewSet)
router.register(r'rooms', views.RoomViewSet)
router.register(r'students', views.StudentViewSet)
router.register(r'timetables', views.TimetableViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('auth/login/', auth_views.login_view, name='login'),
    path('auth/logout/', auth_views.logout_view, name='logout'),
    path('auth/profile/', auth_views.profile_view, name='profile'),
    path('generate-timetable/', views.GenerateTimetableView.as_view(), name='generate-timetable'),
    path('conflicts/check/', views.ConflictCheckView.as_view(), name='check-conflicts'),
    path('analytics/', views.AnalyticsView.as_view(), name='analytics'),
    path('export/pdf/<int:timetable_id>/', views.ExportPDFView.as_view(), name='export-pdf'),
    path('export/excel/<int:timetable_id>/', views.ExportExcelView.as_view(), name='export-excel'),
]