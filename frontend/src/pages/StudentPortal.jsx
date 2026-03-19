import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { GraduationCap, Calendar, BookOpen } from 'lucide-react'

const StudentPortal = () => {
  const [timetable, setTimetable] = useState([])
  const [courses, setCourses] = useState([])

  useEffect(() => {
    // Mock data - replace with actual API calls
    setTimetable([
      { day: 'Monday', time: '9:00-10:00', course: 'Mathematics', faculty: 'Dr. Smith', room: 'A101' },
      { day: 'Tuesday', time: '10:00-11:00', course: 'Physics', faculty: 'Dr. Johnson', room: 'B201' },
      { day: 'Wednesday', time: '11:00-12:00', course: 'Chemistry', faculty: 'Dr. Brown', room: 'C301' },
    ])
    setCourses([
      { code: 'MATH101', name: 'Calculus I', credits: 4, type: 'Core' },
      { code: 'PHYS101', name: 'Physics I', credits: 4, type: 'Core' },
      { code: 'CHEM101', name: 'Chemistry I', credits: 3, type: 'Elective' },
    ])
  }, [])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
        <GraduationCap className="h-6 w-6 mr-2 text-primary-600" />
        Student Portal
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Timetable */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            My Timetable
          </h2>
          <div className="space-y-3">
            {timetable.map((item, index) => (
              <div key={index} className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-green-800 dark:text-green-200">
                      {item.course}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {item.faculty} • {item.room}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {item.day}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {item.time}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Enrolled Courses */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <BookOpen className="h-5 w-5 mr-2" />
            Enrolled Courses
          </h2>
          <div className="space-y-3">
            {courses.map((course, index) => (
              <div key={index} className="border border-gray-200 dark:border-gray-600 p-3 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {course.code}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {course.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      course.type === 'Core' 
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200'
                        : 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-200'
                    }`}>
                      {course.type}
                    </span>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {course.credits} credits
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default StudentPortal