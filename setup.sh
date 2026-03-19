#!/bin/bash
set -e

echo "🚀 Setting up AI Timetable Generator..."

# ── Backend ──────────────────────────────────────────────────────────────────
echo ""
echo "📦 Setting up backend..."
cd backend

python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Create .env if it doesn't exist
if [ ! -f .env ]; then
  cp .env.example .env
  # Generate a random secret key
  SECRET=$(python3 -c "import secrets; print(secrets.token_urlsafe(50))")
  sed -i.bak "s/your-secret-key-here-change-in-production/$SECRET/" .env && rm -f .env.bak
  echo "✅ Created .env with a generated SECRET_KEY"
fi

echo "🗄️  Running migrations..."
python3 manage.py migrate --run-syncdb

echo "🌱 Seeding sample data..."
python3 seed_data.py

cd ..

# ── Frontend ─────────────────────────────────────────────────────────────────
echo ""
echo "🎨 Setting up frontend..."
cd frontend
npm install
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "🚀 Start the app:"
echo "   Backend:  cd backend && source venv/bin/activate && python3 manage.py runserver"
echo "   Frontend: cd frontend && npm run dev"
echo ""
echo "🌐 URLs:"
echo "   App:    http://localhost:3000"
echo "   API:    http://localhost:8000/api"
echo "   Admin:  http://localhost:8000/admin"
echo ""
echo "👤 Demo accounts:"
echo "   Admin:   admin / admin123"
echo "   Faculty: john.smith / faculty123"
echo "   Student: student1 / student123"
