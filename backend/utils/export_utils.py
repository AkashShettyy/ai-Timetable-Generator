from io import BytesIO
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from models.models import TimetableEntry, TimeSlot

def generate_pdf_timetable(timetable):
    """Generate PDF export of timetable"""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    elements = []
    
    styles = getSampleStyleSheet()
    title_style = styles['Title']
    
    # Title
    title = Paragraph(f"Timetable: {timetable.name}", title_style)
    elements.append(title)
    elements.append(Spacer(1, 20))
    
    # Get entries and organize by day and time
    entries = TimetableEntry.objects.filter(timetable=timetable).select_related(
        'course', 'faculty', 'room', 'time_slot'
    )
    
    # Create timetable grid
    time_slots = TimeSlot.objects.all().order_by('day', 'start_time')
    days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    
    # Build table data
    table_data = [['Time'] + [day.title() for day in days]]
    
    # Group entries by time slot
    entries_by_slot = {}
    for entry in entries:
        slot_key = f"{entry.time_slot.day}_{entry.time_slot.start_time}"
        if slot_key not in entries_by_slot:
            entries_by_slot[slot_key] = []
        entries_by_slot[slot_key].append(entry)
    
    # Get unique time slots
    unique_times = set()
    for slot in time_slots:
        unique_times.add(f"{slot.start_time}-{slot.end_time}")
    
    for time_str in sorted(unique_times):
        row = [time_str]
        for day in days:
            cell_content = ""
            for slot in time_slots:
                if f"{slot.start_time}-{slot.end_time}" == time_str and slot.day == day:
                    slot_key = f"{day}_{slot.start_time}"
                    if slot_key in entries_by_slot:
                        for entry in entries_by_slot[slot_key]:
                            cell_content += f"{entry.course.course_code}\n{entry.faculty.user.get_full_name()}\n{entry.room.room_number}\n\n"
            row.append(cell_content.strip())
        table_data.append(row)
    
    # Create table
    table = Table(table_data)
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ('FONTSIZE', (0, 1), (-1, -1), 8),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]))
    
    elements.append(table)
    doc.build(elements)
    
    buffer.seek(0)
    return buffer.getvalue()

def generate_excel_timetable(timetable):
    """Generate Excel export of timetable"""
    wb = Workbook()
    ws = wb.active
    ws.title = "Timetable"
    
    # Styling
    header_font = Font(bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
    center_alignment = Alignment(horizontal="center", vertical="center")
    
    # Headers
    days = ['Time', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    for col, day in enumerate(days, 1):
        cell = ws.cell(row=1, column=col, value=day)
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = center_alignment
    
    # Get entries and organize
    entries = TimetableEntry.objects.filter(timetable=timetable).select_related(
        'course', 'faculty', 'room', 'time_slot'
    )
    
    time_slots = TimeSlot.objects.all().order_by('start_time')
    entries_by_slot = {}
    
    for entry in entries:
        slot_key = f"{entry.time_slot.day}_{entry.time_slot.start_time}"
        if slot_key not in entries_by_slot:
            entries_by_slot[slot_key] = []
        entries_by_slot[slot_key].append(entry)
    
    # Get unique time ranges
    unique_times = set()
    for slot in time_slots:
        unique_times.add(f"{slot.start_time}-{slot.end_time}")
    
    row = 2
    for time_str in sorted(unique_times):
        ws.cell(row=row, column=1, value=time_str)
        
        day_names = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
        for col, day in enumerate(day_names, 2):
            cell_content = ""
            for slot in time_slots:
                if f"{slot.start_time}-{slot.end_time}" == time_str and slot.day == day:
                    slot_key = f"{day}_{slot.start_time}"
                    if slot_key in entries_by_slot:
                        for entry in entries_by_slot[slot_key]:
                            cell_content += f"{entry.course.course_code}\n{entry.faculty.user.get_full_name()}\n{entry.room.room_number}\n\n"
            
            cell = ws.cell(row=row, column=col, value=cell_content.strip())
            cell.alignment = Alignment(wrap_text=True, vertical="top")
        
        row += 1
    
    # Adjust column widths
    for col in range(1, 8):
        ws.column_dimensions[chr(64 + col)].width = 20
    
    # Save to BytesIO
    buffer = BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    return buffer.getvalue()