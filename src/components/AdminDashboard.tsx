import { useState, useEffect } from 'react';
import { Users, UserPlus, Trash2, GraduationCap, BookOpen, Megaphone, X, CalendarDays } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { hashPassword } from '../lib/auth';

interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'teacher' | 'admin';
  created_at: string;
}

interface Student {
  id: number;
  user_id: string;
  roll_number: string;
  class: string;
  section: string;
  date_of_birth: string;
}

interface Teacher {
  id: number;
  user_id: string;
  employee_id: string;
  subject: string;
}

interface Announcement {
  id: number;
  title: string;
  message: string;
  expires_at: string;
  is_active: boolean;
}

export const AdminDashboard = () => {
  const { logout } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddAnnouncement, setShowAddAnnouncement] = useState(false);
  const [loading, setLoading] = useState(false);

  const [expandedStudentId, setExpandedStudentId] = useState<number | null>(null);
const [studentAdmitCards, setStudentAdmitCards] = useState<any[]>([]);
const [studentMarksheets, setStudentMarksheets] = useState<any[]>([]);
const [loadingDocs, setLoadingDocs] = useState(false);

const [studentSupplementaries, setStudentSupplementaries] = useState<any[]>([]);

const [studentSearch, setStudentSearch] = useState('');


  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    role: 'student' as 'student' | 'teacher',
    rollNumber: '',
    class: '',
    section: '',
    dateOfBirth: '',
    employeeId: '',
    subject: '',
  });

  const [announcementData, setAnnouncementData] = useState({
    title: '',
    message: '',
    expiresAfterDays: 2,
  });

   const [showStudentList, setShowStudentList] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch users
      const usersResponse = await fetch('http://localhost/backend_lohia/admin/users.php');
      const usersData = await usersResponse.json();
      setUsers(usersData || []);

      // Fetch students
      const studentsResponse = await fetch('http://localhost/backend_lohia/admin/students.php');
      const studentsData = await studentsResponse.json();
      setStudents(studentsData || []);

      // Fetch teachers
      const teachersResponse = await fetch('http://localhost/backend_lohia/admin/teachers.php');
      const teachersData = await teachersResponse.json();
      setTeachers(teachersData || []);

      // Fetch announcements
      const announcementsResponse = await fetch('http://localhost/backend_lohia/admin/announcements.php');
      const announcementsData = await announcementsResponse.json();
      setAnnouncements(announcementsData || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  // Existing handleAddUser and handleDeleteUser functions remain same...
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const hashedPassword = await hashPassword(formData.password);

      const userResponse = await fetch('http://localhost/backend_lohia/admin/users.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password_hash: hashedPassword,
          role: formData.role,
          full_name: formData.fullName,
        }),
      });

      if (!userResponse.ok) throw new Error('Failed to create user');
      const userData = await userResponse.json();

      if (formData.role === 'student') {
        await fetch('http://localhost/backend_lohia/admin/students.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: userData.id,
            roll_number: formData.rollNumber,
            class: formData.class,
            section: formData.section,
            date_of_birth: formData.dateOfBirth,
          }),
        });
      } else if (formData.role === 'teacher') {
        await fetch('http://localhost/backend_lohia/admin/teachers.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: userData.id,
            employee_id: formData.employeeId,
            subject: formData.subject,
          }),
        });
      }

      alert('User added successfully!');
      setShowAddUser(false);
      setFormData({
        email: '',
        password: '',
        fullName: '',
        role: 'student',
        rollNumber: '',
        class: '',
        section: '',
        dateOfBirth: '',
        employeeId: '',
        subject: '',
      });
      fetchData();
    } catch (error) {
      alert('Failed to add user');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };


  
  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      const response = await fetch(`http://localhost/backend_lohia/admin/users.php?id=${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete user');
      alert('User deleted successfully!');
      fetchData();
    } catch (error) {
      alert('Failed to delete user');
      console.error(error);
    }
  };

  // NEW: Announcement Functions
  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + parseInt(announcementData.expiresAfterDays.toString()));

      await fetch('http://localhost/backend_lohia/admin/announcements.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: announcementData.title,
          message: announcementData.message,
          expires_at: expiresAt.toISOString().split('T')[0], // YYYY-MM-DD
        }),
      });

      alert('Announcement created successfully!');
      setShowAddAnnouncement(false);
      setAnnouncementData({
        title: '',
        message: '',
        expiresAfterDays: 2,
      });
      fetchData();
    } catch (error) {
      alert('Failed to create announcement');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };


  const handleDeleteAnnouncement = async (announcementId: number) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return;

    try {
      await fetch(`http://localhost/backend_lohia/admin/announcements.php?id=${announcementId}`, {
        method: 'DELETE',
      });
      alert('Announcement deleted successfully!');
      fetchData();
    } catch (error) {
      alert('Failed to delete announcement');
      console.error(error);
    }
  };


  const loadStudentDocs = async (student: Student) => {
  setLoadingDocs(true);
  try {
    const roll = encodeURIComponent(student.roll_number);
    const [admitRes, markRes, suppRes] = await Promise.all([
      fetch(`http://localhost/backend_lohia/student/get_admit_cards.php?roll_number=${roll}`),
      fetch(`http://localhost/backend_lohia/student/get_marksheets.php?roll_number=${roll}`),
      fetch(`http://localhost/backend_lohia/student/get_supplementary.php?roll_number=${roll}`),
    ]);
    setStudentAdmitCards((await admitRes.json()) || []);
    setStudentMarksheets((await markRes.json()) || []);
    setStudentSupplementaries((await suppRes.json()) || []);
  } catch (e) {
    console.error(e);
    setStudentAdmitCards([]);
    setStudentMarksheets([]);
    setStudentSupplementaries([]);
  } finally {
    setLoadingDocs(false);
  }
};

const filteredStudents = students.filter((s) => {
  const u = users.find((u) => String(u.id) === String(s.user_id));
  const text =
    (s.roll_number || '') +
    ' ' +
    (u?.full_name || '') +
    ' ' +
    (s.class || '') +
    ' ' +
    (s.section || '');
  return text.toLowerCase().includes(studentSearch.toLowerCase());
});


  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">Admin Portal</span>
            </div>
            <button
              onClick={logout}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>



{/* STUDENT LIST SECTION – BETTER UI */}
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
    {/* Header */}
    <div className="px-6 py-4 bg-gradient-to-r from-emerald-500 to-green-600 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3">
        <div className="bg-white/15 rounded-full p-2">
          <Users className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Students List</h2>
          <p className="text-xs text-emerald-100">
            Total {students.length} students registered
          </p>
        </div>
      </div>

      {/* Search + Toggle */}
<div className="flex flex-col sm:flex-row gap-2 sm:items-center">
  <input
    type="text"
    value={studentSearch}
    onChange={(e) => setStudentSearch(e.target.value)}
    placeholder="Search by name, roll, class..."
    className="
      px-3 py-1.5 rounded-full text-sm border border-emerald-200 
      bg-white/90 placeholder-gray-400
      focus:outline-none focus:ring-2 focus:ring-emerald-400 
      focus:border-transparent 
      min-w-[200px] 
      
      transition-all duration-300
      focus:min-w-[300px]        /* EXPAND ON FOCUS */
      sm:focus:min-w-[450px]     /* Larger on desktop */
    "
  />

  <button
    onClick={() => setShowStudentList((s) => !s)}
    className={`px-4 py-2 text-sm font-medium rounded-full flex items-center gap-2 border 
      transition-all duration-200 ${
        showStudentList
          ? 'bg-white text-emerald-700 border-white'
          : 'bg-emerald-500/10 text-white border-white/60 hover:bg-white hover:text-emerald-700'
      }`}
  >
    {showStudentList ? 'Hide List' : 'Show List'}
  </button>
</div>

    </div>

    {showStudentList && (
      <div className="px-4 pb-4 pt-3">
        {students.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500">
            No students found.
          </div>
        ) : (
          <div className="rounded-xl border border-gray-100 overflow-hidden bg-white">
            <div className="max-h-[420px] overflow-y-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold text-gray-600">Roll</th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-600">Name</th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-600">Class</th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-600">DOB</th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-600 w-60">
                      Documents
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">

                 {filteredStudents.map((s) => {
                    const u = users.find((u) => String(u.id) === String(s.user_id));
                    const isExpanded = expandedStudentId === s.id;

                    return (
                      <>
                        <tr
                          key={s.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-2 font-medium text-gray-800">
                            {s.roll_number}
                          </td>
                          <td className="px-4 py-2">
                            <p className="font-semibold text-gray-900">
                              {u?.full_name || 'N/A'}
                            </p>
                            <p className="text-xs text-gray-500">{u?.email}</p>
                          </td>
                          <td className="px-4 py-2">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
                              {s.class}-{s.section}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-gray-700">
                            {s.date_of_birth
                              ? new Date(s.date_of_birth).toLocaleDateString('hi-IN')
                              : 'N/A'}
                          </td>
                          <td className="px-4 py-2">
                            <div className="flex flex-wrap gap-2">
                              <button
                                className="px-3 py-1.5 text-xs rounded-full bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
                                onClick={async () => {
                                  setExpandedStudentId(isExpanded ? null : s.id);
                                  await loadStudentDocs(s);
                                }}
                              >
                                View Admit & Marksheets
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expanded row inside isExpanded block */}
{isExpanded && (
  <tr className="bg-gray-50/70">
    <td colSpan={5} className="px-4 pb-4 pt-2">
      {loadingDocs ? (
        <p className="text-xs text-gray-500">Loading documents...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Admit cards */}
          <div className="bg-white rounded-lg border border-gray-100 p-3 shadow-sm">
            <p className="font-semibold text-gray-800 mb-2">Admit Cards</p>
            {studentAdmitCards.length === 0 ? (
              <p className="text-gray-500">No admit cards</p>
            ) : (
              <ul className="space-y-1.5">
                {studentAdmitCards.map((a: any) => (
                  <li
                    key={a.id}
                    className="flex justify-between items-center border border-gray-100 rounded-lg px-2.5 py-1.5 bg-gray-50"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{a.exam_name}</p>
                      <p className="text-[11px] text-gray-500">
                        {a.exam_date
                          ? new Date(a.exam_date).toLocaleDateString()
                          : ''}
                      </p>
                    </div>
                    <a
                      href={a.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-600 text-xs font-semibold hover:underline"
                    >
                      View
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Marksheets */}
          <div className="bg-white rounded-lg border border-gray-100 p-3 shadow-sm">
            <p className="font-semibold text-gray-800 mb-2">Marksheets</p>
            {studentMarksheets.length === 0 ? (
              <p className="text-gray-500">No marksheets</p>
            ) : (
              <ul className="space-y-1.5">
                {studentMarksheets.map((m: any) => (
                  <li
                    key={m.id}
                    className="flex justify-between items-center border border-gray-100 rounded-lg px-2.5 py-1.5 bg-gray-50"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{m.exam_name}</p>
                      <p className="text-[11px] text-gray-500">
                        {m.total_marks} marks • {m.percentage}%
                      </p>
                    </div>
                    <a
                      href={m.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-orange-600 text-xs font-semibold hover:underline"
                    >
                      View
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Supplementary */}
          <div className="bg-white rounded-lg border border-gray-100 p-3 shadow-sm">
            <p className="font-semibold text-gray-800 mb-2">Supplementary</p>
            {studentSupplementaries.length === 0 ? (
              <p className="text-gray-500">No supplementary records</p>
            ) : (
              <ul className="space-y-1.5">
                {studentSupplementaries.map((s: any) => (
                  <li
                    key={s.id}
                    className="flex justify-between items-center border border-gray-100 rounded-lg px-2.5 py-1.5 bg-gray-50"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {s.exam_name} (Attempt {s.attempt})
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {(s.total_marks ?? 'N/A') + ' marks • ' + (s.percentage ?? 'N/A') + '%'}
                      </p>
                    </div>
                    <a
                      href={s.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-purple-600 text-xs font-semibold hover:underline"
                    >
                      View
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </td>
  </tr>
)}

                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    )}
  </div>
</div>



      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Users className="h-10 w-10 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{users.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <GraduationCap className="h-10 w-10 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Students</p>
                <p className="text-2xl font-bold text-gray-900">{students.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <BookOpen className="h-10 w-10 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Teachers</p>
                <p className="text-2xl font-bold text-gray-900">{teachers.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* NEW: Announcements Section */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900 flex items-center">
              <Megaphone className="h-5 w-5 mr-2 text-yellow-600" />
              Announcements
            </h2>
            <button
              onClick={() => setShowAddAnnouncement(!showAddAnnouncement)}
              className="flex items-center px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
            >
              <UserPlus className="h-5 w-5 mr-2" />
              New Announcement
            </button>
          </div>

          {showAddAnnouncement && (
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <form onSubmit={handleAddAnnouncement} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Announcement Title"
                    value={announcementData.title}
                    onChange={(e) => setAnnouncementData({ ...announcementData, title: e.target.value })}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    required
                  />
                  <select
                    value={announcementData.expiresAfterDays}
                    onChange={(e) => setAnnouncementData({ ...announcementData, expiresAfterDays: parseInt(e.target.value) })}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  >
                    <option value={1}>1 Day</option>
                    <option value={2}>2 Days</option>
                    <option value={7}>1 Week</option>
                    <option value={30}>1 Month</option>
                  </select>
                </div>
                <textarea
                  placeholder="Announcement Message (e.g., Results are live, check it now!)"
                  value={announcementData.message}
                  onChange={(e) => setAnnouncementData({ ...announcementData, message: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  required
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
                  >
                    {loading ? 'Creating...' : 'Create Announcement'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddAnnouncement(false)}
                    className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Active Announcements Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expires</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {announcements.map((announcement) => (
                  <tr key={announcement.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {announcement.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(announcement.expires_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          announcement.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {announcement.is_active ? 'Active' : 'Expired'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => handleDeleteAnnouncement(announcement.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

       


        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">User Management</h2>
            <button
              onClick={() => setShowAddUser(!showAddUser)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <UserPlus className="h-5 w-5 mr-2" />
              Add User
            </button>
          </div>

          {showAddUser && (
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <form onSubmit={handleAddUser} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as 'student' | 'teacher' })}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                  </select>

                  {formData.role === 'student' && (
                    <>
                      <input
                        type="text"
                        placeholder="Roll Number"
                        value={formData.rollNumber}
                        onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Class"
                        value={formData.class}
                        onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Section"
                        value={formData.section}
                        onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                      <input
                        type="date"
                        placeholder="Date of Birth"
                        value={formData.dateOfBirth}
                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </>
                  )}

                  {formData.role === 'teacher' && (
                    <>
                      <input
                        type="text"
                        placeholder="Employee ID"
                        value={formData.employeeId}
                        onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
                  >
                    {loading ? 'Adding...' : 'Add User'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddUser(false)}
                    className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {user.full_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          user.role === 'admin'
                            ? 'bg-red-100 text-red-800'
                            : user.role === 'teacher'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {user.role !== 'admin' && (
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
