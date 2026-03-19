from typing import List, Dict
from models.models import TimetableEntry, Conflict

class ConflictChecker:
    def __init__(self, timetable_entries: List[TimetableEntry]):
        self.entries = timetable_entries
    
    def check_all_conflicts(self) -> List[Dict]:
        """Check for all types of conflicts in the timetable"""
        conflicts = []
        
        conflicts.extend(self.check_faculty_conflicts())
        conflicts.extend(self.check_room_conflicts())
        conflicts.extend(self.check_capacity_conflicts())
        conflicts.extend(self.check_student_conflicts())
        
        return conflicts
    
    def check_faculty_conflicts(self) -> List[Dict]:
        """Check for faculty double booking conflicts"""
        conflicts = []
        faculty_schedule = {}
        
        for entry in self.entries:
            faculty_id = entry.faculty.id
            time_key = f"{entry.time_slot.day}_{entry.time_slot.start_time}"
            
            if faculty_id not in faculty_schedule:
                faculty_schedule[faculty_id] = {}
            
            if time_key in faculty_schedule[faculty_id]:
                existing_entry = faculty_schedule[faculty_id][time_key]
                conflicts.append({
                    'type': 'faculty_double_booking',
                    'severity': 'high',
                    'description': f"Faculty {entry.faculty.user.get_full_name()} is double-booked on {entry.time_slot.day} at {entry.time_slot.start_time}. Courses: {existing_entry.course.course_code} and {entry.course.course_code}",
                    'entries': [existing_entry.id, entry.id]
                })
            else:
                faculty_schedule[faculty_id][time_key] = entry
        
        return conflicts
    
    def check_room_conflicts(self) -> List[Dict]:
        """Check for room double booking conflicts"""
        conflicts = []
        room_schedule = {}
        
        for entry in self.entries:
            room_id = entry.room.id
            time_key = f"{entry.time_slot.day}_{entry.time_slot.start_time}"
            
            if room_id not in room_schedule:
                room_schedule[room_id] = {}
            
            if time_key in room_schedule[room_id]:
                existing_entry = room_schedule[room_id][time_key]
                conflicts.append({
                    'type': 'room_double_booking',
                    'severity': 'high',
                    'description': f"Room {entry.room.room_number} is double-booked on {entry.time_slot.day} at {entry.time_slot.start_time}. Courses: {existing_entry.course.course_code} and {entry.course.course_code}",
                    'entries': [existing_entry.id, entry.id]
                })
            else:
                room_schedule[room_id][time_key] = entry
        
        return conflicts
    
    def check_capacity_conflicts(self) -> List[Dict]:
        """Check for room capacity violations"""
        conflicts = []
        
        for entry in self.entries:
            if entry.batch_size > entry.room.capacity:
                conflicts.append({
                    'type': 'capacity_exceeded',
                    'severity': 'medium',
                    'description': f"Room {entry.room.room_number} capacity ({entry.room.capacity}) exceeded by {entry.course.course_code} with {entry.batch_size} students",
                    'entries': [entry.id]
                })
        
        return conflicts
    
    def check_student_conflicts(self) -> List[Dict]:
        """Check for student schedule conflicts (same semester courses at same time)"""
        conflicts = []
        semester_schedule = {}
        
        for entry in self.entries:
            semester = entry.course.semester
            time_key = f"{entry.time_slot.day}_{entry.time_slot.start_time}"
            
            if semester not in semester_schedule:
                semester_schedule[semester] = {}
            
            if time_key in semester_schedule[semester]:
                existing_entry = semester_schedule[semester][time_key]
                # Only flag if both are core courses (not electives)
                if not entry.course.is_elective and not existing_entry.course.is_elective:
                    conflicts.append({
                        'type': 'student_clash',
                        'severity': 'medium',
                        'description': f"Semester {semester} students have conflicting courses on {entry.time_slot.day} at {entry.time_slot.start_time}: {existing_entry.course.course_code} and {entry.course.course_code}",
                        'entries': [existing_entry.id, entry.id]
                    })
            else:
                semester_schedule[semester][time_key] = entry
        
        return conflicts
    
    def generate_conflict_summary(self, conflicts: List[Dict]) -> str:
        """Generate a natural language summary of conflicts"""
        if not conflicts:
            return "No conflicts detected. The timetable is optimally scheduled."
        
        summary_parts = []
        conflict_counts = {}
        
        for conflict in conflicts:
            conflict_type = conflict['type']
            conflict_counts[conflict_type] = conflict_counts.get(conflict_type, 0) + 1
        
        if conflict_counts.get('faculty_double_booking', 0) > 0:
            count = conflict_counts['faculty_double_booking']
            summary_parts.append(f"{count} faculty double-booking conflict{'s' if count > 1 else ''}")
        
        if conflict_counts.get('room_double_booking', 0) > 0:
            count = conflict_counts['room_double_booking']
            summary_parts.append(f"{count} room double-booking conflict{'s' if count > 1 else ''}")
        
        if conflict_counts.get('capacity_exceeded', 0) > 0:
            count = conflict_counts['capacity_exceeded']
            summary_parts.append(f"{count} room capacity violation{'s' if count > 1 else ''}")
        
        if conflict_counts.get('student_clash', 0) > 0:
            count = conflict_counts['student_clash']
            summary_parts.append(f"{count} student schedule clash{'es' if count > 1 else ''}")
        
        if summary_parts:
            return f"Found {', '.join(summary_parts)}. Manual adjustment recommended."
        
        return "Conflicts detected but could not be categorized."