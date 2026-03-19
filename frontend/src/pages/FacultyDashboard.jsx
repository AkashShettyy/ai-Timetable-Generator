import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { timetableAPI } from '../api/client'

export default function FacultyDashboard() {
  const { user, logout } = useAuth()
  const [timetables, setTimetables] = useState([])
  const [myClasses, setMyClasses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFacultyData()
  }, [])

  const loadFacultyData = async () => {
    try {
      const response = await timetableAPI.list()
      const allTimetables = response.data.results || response.data || []
      
      // Filter timetables that contain faculty's classes
      const myTimetables = allTimetables.filter(timetable => 
        timetable.entries?.some(entry => entry.faculty?.user?.username === user.username)
      )
      
      setTimetables(myTimetables)
      
      // Extract faculty's classes from active timetable
      const activeTimetable = myTimetables.find(t => t.is_active)
      if (activeTimetable) {
        const facultyClasses = activeTimetable.entries?.filter(
          entry => entry.faculty?.user?.username === user.username
        ) || []
        setMyClasses(facultyClasses)
      }
    } catch (error) {
      console.error('Error loading faculty data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Faculty Dashboard</h1>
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900">Employee ID</h3>
            <p className="text-xl font-bold text-blue-600">{user.profile?.employee_id}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900">Department</h3>
            <p className="text-xl font-bold text-green-600">{user.profile?.department}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900">My Classes</h3>
            <p className="text-xl font-bold text-purple-600">{myClasses.length}</p>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">My Teaching Schedule</h2>
          </div>
          <div className="p-6">
            {myClasses.length === 0 ? (
              <p className="text-gray-500">No classes assigned yet.</p>
            ) : (
              <div className="space-y-4">
                {myClasses.map((classEntry, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <h3 className="font-medium text-gray-900">Course</h3>
                        <p className="text-sm text-gray-600">
                          {classEntry.course?.course_code} - {classEntry.course?.course_name}
                        </p>
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Time</h3>
                        <p className="text-sm text-gray-600">
                          {classEntry.time_slot?.day} {classEntry.time_slot?.start_time} - {classEntry.time_slot?.end_time}
                        </p>
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Room</h3>
                        <p className="text-sm text-gray-600">
                          {classEntry.room?.room_number} ({classEntry.room?.room_type})
                        </p>
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Batch Size</h3>
                        <p className="text-sm text-gray-600">{classEntry.batch_size} students</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Specializations</h2>
          </div>
          <div className="p-6">
            <div className="flex flex-wrap gap-2">
              {user.profile?.specializations?.map((spec, index) => (
                <span
                  key={index}
                  className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                >
                  {spec}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}