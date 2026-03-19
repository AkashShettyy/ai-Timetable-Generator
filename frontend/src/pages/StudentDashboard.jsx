import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { timetableAPI } from '../api/client'

export default function StudentDashboard() {
  const { user, logout } = useAuth()
  const [timetable, setTimetable] = useState(null)
  const [myClasses, setMyClasses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStudentData()
  }, [])

  const loadStudentData = async () => {
    try {
      const response = await timetableAPI.list()
      const timetables = response.data.results || response.data || []
      
      // Get active timetable or first available
      const activeTimetable = timetables.find(t => t.is_active) || timetables[0]
      if (activeTimetable) {
        setTimetable(activeTimetable)
        
        // Show all classes for now (since no timetable data exists yet)
        const studentClasses = activeTimetable.entries || []
        setMyClasses(studentClasses)
      }
    } catch (error) {
      console.error('Error loading student data:', error)
      // Set empty state on error
      setTimetable(null)
      setMyClasses([])
    } finally {
      setLoading(false)
    }
  }

  const groupClassesByDay = () => {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    const grouped = {}
    
    days.forEach(day => {
      grouped[day] = myClasses.filter(cls => cls.time_slot?.day === day)
        .sort((a, b) => a.time_slot?.start_time.localeCompare(b.time_slot?.start_time))
    })
    
    return grouped
  }

  if (loading) return <div className="p-8">Loading...</div>

  const classesByDay = groupClassesByDay()

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Student Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user.first_name} {user.last_name}</span>
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900">Student ID</h3>
            <p className="text-xl font-bold text-blue-600">{user.profile?.student_id || 'STU001'}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900">Program</h3>
            <p className="text-xl font-bold text-green-600">{user.profile?.program || 'Computer Science'}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900">Semester</h3>
            <p className="text-xl font-bold text-purple-600">{user.profile?.semester || 1}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900">Batch Year</h3>
            <p className="text-xl font-bold text-orange-600">{user.profile?.batch_year || 2024}</p>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">My Timetable</h2>
            {timetable && (
              <p className="text-sm text-gray-600">
                {timetable.name} - {timetable.academic_year}
              </p>
            )}
          </div>
          <div className="p-6">
            {!timetable ? (
              <p className="text-gray-500">No active timetable available.</p>
            ) : myClasses.length === 0 ? (
              <p className="text-gray-500">No classes scheduled for your semester.</p>
            ) : (
              <div className="space-y-6">
                {Object.entries(classesByDay).map(([day, classes]) => (
                  <div key={day} className="border rounded-lg">
                    <div className="bg-gray-50 px-4 py-2 border-b">
                      <h3 className="font-medium text-gray-900 capitalize">{day}</h3>
                    </div>
                    <div className="p-4">
                      {classes.length === 0 ? (
                        <p className="text-gray-500 text-sm">No classes</p>
                      ) : (
                        <div className="space-y-3">
                          {classes.map((classEntry, index) => (
                            <div key={index} className="flex justify-between items-center p-3 bg-blue-50 rounded">
                              <div>
                                <h4 className="font-medium text-gray-900">
                                  {classEntry.course?.course_code} - {classEntry.course?.course_name}
                                </h4>
                                <p className="text-sm text-gray-600">
                                  {classEntry.faculty?.user?.first_name} {classEntry.faculty?.user?.last_name}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-medium text-gray-900">
                                  {classEntry.time_slot?.start_time} - {classEntry.time_slot?.end_time}
                                </p>
                                <p className="text-sm text-gray-600">
                                  Room {classEntry.room?.room_number}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}