import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  created_at: string;
}

export interface Student {
  id: string;
  user_id: string;
  roll_number: string;
  class: string;
  section: string;
  date_of_birth: string;
  created_at: string;
}

export interface Teacher {
  id: string;
  user_id: string;
  employee_id: string;
  subject: string;
  created_at: string;
}

export interface AdmitCard {
  id: string;
  student_id: string;
  uploaded_by: string;
  exam_name: string;
  exam_date: string;
  file_url: string;
  created_at: string;
}

export interface Marksheet {
  id: string;
  student_id: string;
  uploaded_by: string;
  exam_name: string;
  total_marks: number;
  percentage: number;
  file_url: string;
  created_at: string;
}
