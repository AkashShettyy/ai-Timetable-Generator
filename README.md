# AI Timetable Generator — NEP 2020 Compliant

A conflict-free academic timetable generator for multidisciplinary undergraduate programs, powered by a Genetic Algorithm optimizer.

## Features

- **Genetic Algorithm** — multi-objective scheduling optimization
- **Conflict Detection** — faculty double-booking, room clashes, capacity violations, student clashes
- **Multi-Role Dashboards** — Admin, Faculty, and Student portals
- **Export** — PDF and Excel timetable export
- **Analytics** — faculty load distribution, room utilization, optimization score

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, TailwindCSS |
| Backend | Django 4.2, Django REST Framework |
| Database | SQLite (default) |
| AI Engine | scikit-learn, OR-Tools |
| Visualization | Recharts |

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+

### Setup

```bash
git clone <repository-url>
cd ai-timetable
chmod +x setup.sh
./setup.sh
```

The setup script will:
- Create a Python virtual environment and install dependencies
- Run database migrations
- Seed sample data and demo accounts
- Install frontend dependencies

### Start the App

```bash
# Terminal 1 — Backend
cd backend
source venv/bin/activate
python3 manage.py runserver

# Terminal 2 — Frontend
cd frontend
npm run dev
```

- App: http://localhost:3000
- API: http://localhost:8000/api
- Admin panel: http://localhost:8000/admin

### Demo Accounts

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Faculty | `john.smith` | `faculty123` |
| Student | `student1` | `student123` |

## API Reference

```
POST /api/auth/login/                  # Login
POST /api/auth/logout/                 # Logout
GET  /api/auth/profile/                # Current user profile

POST /api/generate-timetable/          # Generate AI-optimized timetable
GET  /api/timetables/                  # List timetables
GET  /api/timetables/{id}/             # Get timetable
POST /api/timetables/{id}/activate/    # Activate timetable

POST /api/conflicts/check/             # Check for conflicts
GET  /api/analytics/                   # Analytics & insights

GET  /api/export/pdf/{id}/             # Export PDF
GET  /api/export/excel/{id}/           # Export Excel

GET  /api/courses/                     # Course management
GET  /api/faculty/                     # Faculty management
GET  /api/rooms/                       # Room management
GET  /api/students/                    # Student management
```

## Configuration

Copy `backend/.env.example` to `backend/.env` and update as needed:

```bash
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
```

## Project Structure

```
ai-timetable/
├── backend/
│   ├── ai/              # Genetic algorithm optimizer & conflict checker
│   ├── models/          # Django ORM models
│   ├── routes/          # API views, serializers, permissions
│   ├── utils/           # PDF/Excel export utilities
│   ├── seed_data.py     # Sample data seeder
│   └── requirements.txt
└── frontend/
    └── src/
        ├── api/         # Axios API client
        ├── context/     # Auth context
        └── pages/       # Admin, Faculty, Student dashboards
```

## Genetic Algorithm

- Population size: 50 | Generations: 100
- Fitness function penalizes faculty conflicts (−20), room conflicts (−15), capacity violations (−10), and uneven load distribution
- Tournament selection with single-point crossover and random mutation (rate: 0.1)

## License

MIT
