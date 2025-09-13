export interface User {
  id: string
  email: string
  role: 'student' | 'admin'
  full_name: string
  phone?: string
  address?: string
  created_at: string
  updated_at: string
}

export interface Department {
  id: string
  name: string
  description?: string
  created_at: string
}

export interface Session {
  id: string
  name: string
  start_date: string
  end_date: string
  is_active: boolean
  created_at: string
}

export interface Semester {
  id: string
  name: string
  session_id: string
  start_date: string
  end_date: string
  is_active: boolean
  created_at: string
}

export interface Course {
  id: string
  name: string
  code: string
  description?: string
  department_id: string
  semester_id: string
  credits: number
  fee: number
  max_capacity: number
  enrolled_count: number
  is_active: boolean
  created_at: string
}

export interface Enrollment {
  id: string
  student_id: string
  course_id: string
  enrollment_date: string
  status: 'pending' | 'approved' | 'rejected'
  documents_submitted: boolean
  test_completed: boolean
  test_score?: number
  created_at: string
}

export interface LoginHistory {
  id: string
  user_id: string
  login_time: string
  logout_time?: string
  ip_address?: string
  user_agent?: string
}

export interface Report {
  type: 'admission' | 'enquiry' | 'overall'
  data: any[]
  generated_at: string
}