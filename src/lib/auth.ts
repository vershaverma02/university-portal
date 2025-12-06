import { supabase, User } from './supabase';

export const hashPassword = async (password: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};

export const login = async (email: string, password: string): Promise<{ user: User | null; error: string | null }> => {
  try {
    const hashedPassword = await hashPassword(password);

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('password_hash', hashedPassword)
      .maybeSingle();

    if (error) {
      return { user: null, error: error.message };
    }

    if (!data) {
      return { user: null, error: 'Invalid email or password' };
    }

    localStorage.setItem('currentUser', JSON.stringify(data));
    return { user: data as User, error: null };
  } catch (err) {
    return { user: null, error: 'Login failed. Please try again.' };
  }
};

export const register = async (
  email: string,
  password: string,
  fullName: string,
  role: 'student' | 'teacher',
  additionalData: { rollNumber?: string; class?: string; section?: string; dateOfBirth?: string; employeeId?: string; subject?: string }
): Promise<{ user: User | null; error: string | null }> => {
  try {
    const hashedPassword = await hashPassword(password);

    const { data: existingUser } = await supabase
      .from('users')
      .select('email')
      .eq('email', email)
      .maybeSingle();

    if (existingUser) {
      return { user: null, error: 'Email already registered' };
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert({
        email,
        password_hash: hashedPassword,
        role,
        full_name: fullName,
      })
      .select()
      .single();

    if (userError) {
      return { user: null, error: userError.message };
    }

    if (role === 'student' && additionalData.rollNumber) {
      const { error: studentError } = await supabase
        .from('students')
        .insert({
          user_id: userData.id,
          roll_number: additionalData.rollNumber,
          class: additionalData.class || '',
          section: additionalData.section || '',
          date_of_birth: additionalData.dateOfBirth || '',
        });

      if (studentError) {
        await supabase.from('users').delete().eq('id', userData.id);
        return { user: null, error: 'Failed to create student profile' };
      }
    }

    if (role === 'teacher' && additionalData.employeeId) {
      const { error: teacherError } = await supabase
        .from('teachers')
        .insert({
          user_id: userData.id,
          employee_id: additionalData.employeeId,
          subject: additionalData.subject || '',
        });

      if (teacherError) {
        await supabase.from('users').delete().eq('id', userData.id);
        return { user: null, error: 'Failed to create teacher profile' };
      }
    }

    return { user: userData as User, error: null };
  } catch (err) {
    return { user: null, error: 'Registration failed. Please try again.' };
  }
};

export const logout = () => {
  localStorage.removeItem('currentUser');
};

export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem('currentUser');
  if (!userStr) return null;
  return JSON.parse(userStr) as User;
};
