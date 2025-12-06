import { useState, useEffect } from 'react';
import { FileText, Award, GraduationCap, Download, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface Announcement {
  id: number;
  title: string;
  message: string;
  expires_at: string;
  is_active: boolean;
}

export const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [admitCards, setAdmitCards] = useState<any[]>([]);
  const [marksheets, setMarksheets] = useState<any[]>([]);
  const [supplementaries, setSupplementaries] = useState<any[]>([]); // ✅ Added
  const [loading, setLoading] = useState(true);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [isAnnouncementDismissed, setIsAnnouncementDismissed] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchAllData = async () => {
      try {
        // Fetch Announcement FIRST
        try {
          const announcementRes = await fetch('http://localhost/backend_lohia/admin/announcements.php');
          const announcementText = await announcementRes.text();
          
          if (announcementRes.ok) {
            const announcementsData = JSON.parse(announcementText);
            const activeAnnouncement = announcementsData.find((a: Announcement) => a.is_active);
            if (activeAnnouncement) {
              const dismissedKey = `announcement_${activeAnnouncement.id}_dismissed`;
              const isDismissed = localStorage.getItem(dismissedKey);
              if (!isDismissed) {
                setAnnouncement(activeAnnouncement);
                setIsAnnouncementDismissed(false);
              } else {
                setIsAnnouncementDismissed(true);
              }
            }
          }
        } catch (announcementError) {
          console.log('No announcements available');
        }

        // Fetch student profile
        const res = await fetch(`http://localhost/backend_lohia/student/get_student_profile.php?user_id=${user.id}`);
        if (!res.ok) throw new Error(`Profile Error: ${res.statusText}`);
        const profileData = await res.json();
        setStudentProfile(profileData);

        if (profileData?.roll_number) {
          // Admit Cards
          const admitRes = await fetch(`http://localhost/backend_lohia/student/get_admit_cards.php?roll_number=${encodeURIComponent(profileData.roll_number)}`);
          if (admitRes.ok) {
            const admitData = await admitRes.json();
            setAdmitCards(admitData || []);
          }

          // Marksheets
          const marksheetRes = await fetch(`http://localhost/backend_lohia/student/get_marksheets.php?roll_number=${encodeURIComponent(profileData.roll_number)}`);
          if (marksheetRes.ok) {
            const marksheetData = await marksheetRes.json();
            setMarksheets(marksheetData || []);
          }

          // ✅ SUPPLEMENTARY RESULTS - NEW!
          const suppRes = await fetch(`http://localhost/backend_lohia/student/get_supplementary.php?roll_number=${encodeURIComponent(profileData.roll_number)}`);
          if (suppRes.ok) {
            const suppData = await suppRes.json();
            setSupplementaries(suppData || []);
          }
        }
      } catch (error) {
        console.error('Fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [user]);

  const handleDismissAnnouncement = () => {
    if (announcement) {
      localStorage.setItem(`announcement_${announcement.id}_dismissed`, 'true');
    }
    setIsAnnouncementDismissed(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <GraduationCap className="h-8 w-8 text-green-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">Student Portal</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {user?.full_name}</span>  
              <button
                onClick={logout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {!isAnnouncementDismissed && announcement && (
        <div className="relative bg-gradient-to-r from-red-600 via-orange-500 to-yellow-600 text-white py-3 px-6 border-b-4 border-red-800 shadow-2xl z-40 blink-border overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-red-400 via-orange-400 to-yellow-400 opacity-75 animate-blink-border rounded-lg blur-sm"></div>
          <span className="text-xl font-bold tracking-wider drop-shadow-2xl px-12 mx-22">
            ⚠️ {announcement.title}
          </span>
          <div className="max-w-7xl mx-auto relative z-10 h-12 flex items-center">
            <div className="w-full h-full overflow-hidden">
              <div className="flex h-full items-center animate-marquee-horizontal whitespace-nowrap">
                <span className="text-sm font-bold tracking-wider drop-shadow-2xl px-12 mx-8">
                  📢 {announcement.message}
                </span>
              </div>
            </div>
            <button
              onClick={handleDismissAnnouncement}
              className="absolute top-2 right-4 z-20 group p-2 rounded-full hover:bg-white/25 transition-all duration-300 hover:scale-125 hover:rotate-180 border-2 border-white/40 backdrop-blur-sm shadow-xl"
              title="Dismiss"
            >
              <X className="h-5 w-5 drop-shadow-lg" />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Profile Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600">Full Name</p>
              <p className="text-lg font-semibold text-gray-900">{user?.full_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="text-lg font-semibold text-gray-900">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Roll Number</p>
              <p className="text-lg font-semibold text-gray-900">{studentProfile?.roll_number || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Class</p>
              <p className="text-lg font-semibold text-gray-900">
                {studentProfile?.class ? `${studentProfile.class} - ${studentProfile.section}` : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Date of Birth</p>
              <p className="text-lg font-semibold text-gray-900">
                {studentProfile?.date_of_birth
                  ? new Date(studentProfile.date_of_birth).toLocaleDateString('hi-IN')
                  : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards - Added Supplementary Count */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-xl transition-all">
            <div className="flex items-center">
              <FileText className="h-10 w-10 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Admit Cards</p>
                <p className="text-2xl font-bold text-gray-900">{admitCards.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 hover:shadow-xl transition-all">
            <div className="flex items-center">
              <Award className="h-10 w-10 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Marksheets</p>
                <p className="text-2xl font-bold text-gray-900">{marksheets.length}</p>
              </div>
            </div>
          </div>

          {/* ✅ NEW: Supplementary Count */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-xl transition-all">
            <div className="flex items-center">
              <Award className="h-10 w-10 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Supplementary</p>
                <p className="text-2xl font-bold text-purple-900">{supplementaries.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 hover:shadow-xl transition-all">
            <div className="flex items-center">
              <GraduationCap className="h-10 w-10 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Average %</p>
                <p className="text-2xl font-bold text-gray-900">
                  {marksheets.length > 0
                    ? (
                        marksheets.reduce((acc: number, sheet: any) => {
                          const perc = parseFloat(sheet.percentage) || 0;
                          return acc + perc;
                        }, 0) / marksheets.length
                      ).toFixed(2)
                    : '0.00'}
                  %
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ✅ THREE COLUMNS: Admit Cards, Marksheets, Supplementary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Admit Cards */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <FileText className="h-6 w-6 mr-2 text-green-600" />
                My Admit Cards
              </h2>
            </div>
            <div className="p-6 max-h-96 overflow-y-auto">
              {admitCards.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500 text-lg">No admit cards available yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {admitCards.map((card: any) => (
                    <div key={card.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-900 mb-1">{card.exam_name}</h3>
                          <p className="text-sm text-gray-600 mb-1">
                            📅 Exam Date: {new Date(card.exam_date).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-gray-500">
                            🕒 Uploaded: {new Date(card.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <FileText className="h-12 w-12 text-green-500 ml-4 flex-shrink-0" />
                      </div>
                      <a
                        href={card.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full block text-center px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                      >
                        <Download className="h-5 w-5 inline mr-2" />
                        Download Admit Card
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Marksheets */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <Award className="h-6 w-6 mr-2 text-orange-600" />
                My Marksheets
              </h2>
            </div>
            <div className="p-6 max-h-96 overflow-y-auto">
              {marksheets.length === 0 ? (
                <div className="text-center py-12">
                  <Award className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500 text-lg">No marksheets available yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {marksheets.map((sheet: any) => (
                    <div key={sheet.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-900 mb-2">{sheet.exam_name}</h3>
                          <div className="grid grid-cols-2 gap-4 mb-3">
                            <div className="bg-blue-50 p-4 rounded-lg text-center">
                              <p className="text-xs text-gray-600 uppercase tracking-wide">Total Marks</p>
                              <p className="text-2xl font-bold text-blue-600">{sheet.total_marks}</p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg text-center">
                              <p className="text-xs text-gray-600 uppercase tracking-wide">Percentage</p>
                              <p className="text-2xl font-bold text-green-600">{sheet.percentage}%</p>
                            </div>
                          </div>
                          <p className="text-xs text-gray-500">
                            🕒 Uploaded: {new Date(sheet.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Award className="h-12 w-12 text-orange-500 ml-4 flex-shrink-0" />
                      </div>
                      <a
                        href={sheet.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full block text-center px-6 py-3 bg-orange-600 text-white font-medium rounded-lg hover:bg-orange-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                      >
                        <Download className="h-5 w-5 inline mr-2" />
                        Download Marksheet
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ✅ SUPPLEMENTARY RESULTS - NEW SECTION! */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <Award className="h-6 w-6 mr-2 text-purple-600" />
                My Supplementary Results
              </h2>
            </div>
            <div className="p-6 max-h-96 overflow-y-auto">
              {supplementaries.length === 0 ? (
                <div className="text-center py-12">
                  <Award className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500 text-lg">No supplementary results available yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {supplementaries.map((supp: any) => (
                    <div key={supp.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all bg-purple-50">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            {supp.exam_name} <span className="text-purple-600 font-bold">(Attempt {supp.attempt})</span>
                          </h3>
                          <div className="grid grid-cols-2 gap-4 mb-3">
                            <div className="bg-purple-50 p-4 rounded-lg text-center">
                              <p className="text-xs text-gray-600 uppercase tracking-wide">Total Marks</p>
                              <p className="text-2xl font-bold text-purple-600">{supp.total_marks || 'N/A'}</p>
                            </div>
                            <div className="bg-indigo-50 p-4 rounded-lg text-center">
                              <p className="text-xs text-gray-600 uppercase tracking-wide">Percentage</p>
                              <p className="text-2xl font-bold text-indigo-600">{supp.percentage ? `${supp.percentage}%` : 'N/A'}</p>
                            </div>
                          </div>
                          <p className="text-xs text-gray-500">
                            🕒 Uploaded: {new Date(supp.created_at || supp.uploaded_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Award className="h-12 w-12 text-purple-500 ml-4 flex-shrink-0" />
                      </div>
                      <a
                        href={supp.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full block text-center px-6 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                      >
                        <Download className="h-5 w-5 inline mr-2" />
                        Download Supplementary
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
