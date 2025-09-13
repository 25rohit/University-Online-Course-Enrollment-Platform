
import { 
  BookOpen, 
  Users, 
  GraduationCap, 
  BarChart3, 
  Settings, 
  Calendar,
  Building,
  Clock,
  FileText
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { user } = useAuth()

  const studentMenuItems = [
    { id: 'courses', label: 'Available Courses', icon: BookOpen },
    { id: 'enrollments', label: 'My Enrollments', icon: GraduationCap },
    { id: 'profile', label: 'Profile Settings', icon: Settings },
    { id: 'history', label: 'Enrollment History', icon: Clock },
  ]

  const adminMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'students', label: 'Student Management', icon: Users },
    { id: 'courses', label: 'Course Management', icon: BookOpen },
    { id: 'departments', label: 'Departments', icon: Building },
    { id: 'sessions', label: 'Sessions', icon: Calendar },
    { id: 'reports', label: 'Reports', icon: FileText },
  ]

  const menuItems = user?.role === 'admin' ? adminMenuItems : studentMenuItems

  return (
    <div className="w-64 bg-gray-50 min-h-screen border-r border-gray-200">
      <nav className="mt-8 px-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.id}>
                <button
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-left text-sm font-medium rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-500'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}