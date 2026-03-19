import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Calendar, 
  BarChart3, 
  Users, 
  GraduationCap,
  Settings,
  Sparkles
} from 'lucide-react'

const Sidebar = () => {
  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/generate', icon: Sparkles, label: 'AI Generator' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/faculty', icon: Users, label: 'Faculty Portal' },
    { to: '/student', icon: GraduationCap, label: 'Student Portal' },
  ]

  return (
    <div className="bg-white dark:bg-gray-800 w-64 min-h-screen shadow-lg">
      <div className="p-6">
        <div className="flex items-center space-x-2">
          <Calendar className="h-8 w-8 text-primary-600" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            AI Timetable
          </h1>
        </div>
      </div>
      
      <nav className="mt-6">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center px-6 py-3 text-sm font-medium transition-colors duration-200 ${
                isActive
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 border-r-2 border-primary-600'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
              }`
            }
          >
            <item.icon className="h-5 w-5 mr-3" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export default Sidebar