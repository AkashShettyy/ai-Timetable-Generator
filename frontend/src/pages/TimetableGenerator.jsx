import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Upload, Download, CheckCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { timetableAPI, courseAPI } from '../api/client'

const TimetableGenerator = () => {
  const [courses, setCourses] = useState([])
  const [generating, setGenerating] = useState(false)
  const [generatedTimetable, setGeneratedTimetable] = useState(null)
  const { register, handleSubmit, watch } = useForm()

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const response = await courseAPI.list()
      setCourses(response.data.results || response.data)
    } catch (error) {
      toast.error('Failed to fetch courses')
    }
  }

  const onSubmit = async (data) => {
    setGenerating(true)
    try {
      const response = await timetableAPI.generate({
        ...data,
        course_ids: data.course_ids.map(Number)
      })
      
      setGeneratedTimetable(response.data)
      toast.success('Timetable generated successfully!')
    } catch (error) {
      toast.error('Failed to generate timetable')
    } finally {
      setGenerating(false)
    }
  }

  const selectedCourses = watch('course_ids') || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
          <Sparkles className="h-6 w-6 mr-2 text-primary-600" />
          AI Timetable Generator
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration Form */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6"
          >
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Generation Parameters
            </h2>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Timetable Name
                  </label>
                  <input
                    {...register('name', { required: true })}
                    className="input-field"
                    placeholder="e.g., Semester 1 - 2024"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Semester
                  </label>
                  <select {...register('semester', { required: true })} className="input-field">
                    <option value="">Select Semester</option>
                    {[1,2,3,4,5,6,7,8].map(sem => (
                      <option key={sem} value={sem}>Semester {sem}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Academic Year
                </label>
                <input
                  {...register('academic_year', { required: true })}
                  className="input-field"
                  placeholder="2024-25"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Select Courses ({selectedCourses.length} selected)
                </label>
                <div className="max-h-48 overflow-y-auto border border-gray-300 dark:border-gray-600 rounded-md p-3 space-y-2">
                  {courses.map(course => (
                    <label key={course.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        value={course.id}
                        {...register('course_ids')}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {course.course_code} - {course.course_name} ({course.credits} credits)
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={generating || selectedCourses.length === 0}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {generating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Generating AI Timetable...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Timetable
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>

        {/* AI Status Panel */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              AI Optimization Status
            </h3>
            
            {generating ? (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Initializing genetic algorithm...
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-primary-600 h-2 rounded-full animate-pulse" style={{width: '60%'}}></div>
                </div>
              </div>
            ) : generatedTimetable ? (
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-medium">Generation Complete</span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                  <p>Optimization Score: {Math.round(generatedTimetable.optimization_score)}%</p>
                  <p>Conflicts Found: {generatedTimetable.conflicts_count}</p>
                </div>
                <button className="w-full btn-secondary text-sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export Results
                </button>
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Configure parameters and click generate to start AI optimization.
              </p>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Quick Import
            </h3>
            <button className="w-full btn-secondary text-sm">
              <Upload className="h-4 w-4 mr-2" />
              Import CSV Data
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default TimetableGenerator