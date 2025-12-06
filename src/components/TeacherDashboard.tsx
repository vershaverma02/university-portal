import React, { useEffect, useState } from "react";
import {
  Upload,
  FileText,
  Award,
  Users,
  BookOpen,
  Download,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import Select, { SingleValue } from "react-select";

type Student = {
  id: string;
  roll_number: string;
  full_name: string;
  email?: string;
};

type Option = {
  value: string;
  label: string;
};

type Supplementary = {
  id: string;
  student_id: string;
  exam_name: string;
  attempt: string;
  total_marks?: string | number;
  percentage?: string | number;
  file_url: string;
  created_at?: string;
};

export const TeacherDashboard: React.FC = () => {
  const { user, logout } = useAuth();

  // Students + search
  const [students, setStudents] = useState<Student[]>([]);
  const [studentSearch, setStudentSearch] = useState<string>("");

  // Admit Cards + Marksheets + Supplementary (master lists)
  const [admitCards, setAdmitCards] = useState<any[]>([]);
  const [marksheets, setMarksheets] = useState<any[]>([]);
  const [supplementaries, setSupplementaries] = useState<Supplementary[]>([]);

  // Upload panels visibility (only one open at a time)
  const [showUploadAdmitCard, setShowUploadAdmitCard] = useState(false);
  const [showUploadMarksheet, setShowUploadMarksheet] = useState(false);
  const [showUploadSupplementary, setShowUploadSupplementary] = useState(false);

  // Loading state for uploads & fetches
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Forms
  const [admitCardForm, setAdmitCardForm] = useState({
    studentId: "",
    examName: "",
    examDate: "",
  });
  const [admitPdf, setAdmitPdf] = useState<File | null>(null);

  const [marksheetForm, setMarksheetForm] = useState({
    studentId: "",
    examName: "",
    totalMarks: "",
    percentage: "",
  });
  const [marksheetPdf, setMarksheetPdf] = useState<File | null>(null);

  const [suppForm, setSuppForm] = useState({
    studentId: "",
    examName: "",
    attempt: "",
    totalMarks: "",
    percentage: "",
  });
  const [suppPdf, setSuppPdf] = useState<File | null>(null);

  // INITIAL FETCH
  useEffect(() => {
    (async () => {
      setFetching(true);
      await Promise.all([
        fetchStudents(),
        fetchAdmitCards(),
        fetchMarksheets(),
        fetchSupplementaries(),
      ]);
      setFetching(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced student search
  useEffect(() => {
    const t = setTimeout(() => {
      fetchStudents(studentSearch);
    }, 300);
    return () => clearTimeout(t);
  }, [studentSearch]);

  // FETCH HELPERS
  const fetchStudents = async (query = "") => {
    try {
      const url =
        "http://localhost/backend_lohia/fetch_students.php" +
        (query ? `?q=${encodeURIComponent(query)}` : "");
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Students fetch failed: ${res.status}`);
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("fetchStudents error:", err);
      // keep silent in UI but notify developer
    }
  };

  const fetchAdmitCards = async () => {
    try {
      const res = await fetch(
        "http://localhost/backend_lohia/fetch_admit_cards.php"
      );
      if (!res.ok) throw new Error("Admit cards fetch failed");
      const data = await res.json();
      setAdmitCards(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("fetchAdmitCards error:", err);
    }
  };

  const fetchMarksheets = async () => {
    try {
      const res = await fetch(
        "http://localhost/backend_lohia/fetch_marksheets.php"
      );
      if (!res.ok) throw new Error("Marksheets fetch failed");
      const data = await res.json();
      setMarksheets(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("fetchMarksheets error:", err);
    }
  };

  const fetchSupplementaries = async () => {
    try {
      const res = await fetch(
        "http://localhost/backend_lohia/fetch_supplementary.php"
      );
      if (!res.ok) throw new Error("Supplementaries fetch failed");
      const data = await res.json();
      setSupplementaries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("fetchSupplementaries error:", err);
    }
  };

  // HELPERS
  const studentOptions: Option[] = students.map((s) => ({
    value: s.id,
    label: `${s.full_name} (${s.roll_number})`,
  }));

  const getStudentName = (id: string) => {
    const st = students.find((s) => s.id === id);
    return st?.full_name || "Unknown";
  };

  // Generic: close other upload panels when opening one
  const openPanel = (panel: "admit" | "marksheet" | "supp"): void => {
    setShowUploadAdmitCard(panel === "admit" ? (s) => !s : false);
    setShowUploadMarksheet(panel === "marksheet" ? (s) => !s : false);
    setShowUploadSupplementary(panel === "supp" ? (s) => !s : false);
  };

  // UPLOAD HANDLERS
  const handleUploadAdmitCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!admitCardForm.studentId || !admitCardForm.examName || !admitCardForm.examDate) {
      alert("Please fill all required admit fields.");
      return;
    }
    if (!admitPdf) {
      alert("Please select a PDF for admit card.");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("student_id", admitCardForm.studentId);
      formData.append("uploaded_by", String(user?.id || ""));
      formData.append("exam_name", admitCardForm.examName);
      formData.append("exam_date", admitCardForm.examDate);
      formData.append("pdf", admitPdf);

      const res = await fetch(
        "http://localhost/backend_lohia/upload_admit_card.php",
        { method: "POST", body: formData }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Upload failed");
      alert(data.message || "Admit card uploaded!");
      // reset
      setAdmitCardForm({ studentId: "", examName: "", examDate: "" });
      setAdmitPdf(null);
      setShowUploadAdmitCard(false);
      await fetchAdmitCards();
    } catch (err) {
      console.error("handleUploadAdmitCard error:", err);
      alert("Upload failed. See console for details.");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadMarksheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!marksheetForm.studentId || !marksheetForm.examName) {
      alert("Please select student and enter exam name.");
      return;
    }
    if (!marksheetPdf) {
      alert("Please choose a PDF for marksheet.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("student_id", marksheetForm.studentId);
      formData.append("uploaded_by", String(user?.id || ""));
      formData.append("exam_name", marksheetForm.examName);
      if (marksheetForm.totalMarks) formData.append("total_marks", String(marksheetForm.totalMarks));
      if (marksheetForm.percentage) formData.append("percentage", String(marksheetForm.percentage));
      formData.append("pdf", marksheetPdf);

      const res = await fetch(
        "http://localhost/backend_lohia/upload_marksheet.php",
        { method: "POST", body: formData }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Upload failed");
      alert(data.message || "Marksheet uploaded!");
      setMarksheetForm({ studentId: "", examName: "", totalMarks: "", percentage: "" });
      setMarksheetPdf(null);
      setShowUploadMarksheet(false);
      await fetchMarksheets();
    } catch (err) {
      console.error("handleUploadMarksheet error:", err);
      alert("Upload failed. See console for details.");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSupplementary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suppForm.studentId || !suppForm.examName || !suppForm.attempt) {
      alert("Please fill required supplementary fields.");
      return;
    }
    if (!suppPdf) {
      alert("Please select a PDF for supplementary result.");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("student_id", suppForm.studentId);
      formData.append("uploaded_by", String(user?.id || ""));
      formData.append("exam_name", suppForm.examName);
      formData.append("attempt", suppForm.attempt);
      if (suppForm.totalMarks) formData.append("total_marks", String(suppForm.totalMarks));
      if (suppForm.percentage) formData.append("percentage", String(suppForm.percentage));
      formData.append("pdf", suppPdf);

      const res = await fetch(
        "http://localhost/backend_lohia/add_supplementary.php",
        { method: "POST", body: formData }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Upload failed");
      alert(data.message || "Supplementary uploaded!");
      setSuppForm({ studentId: "", examName: "", attempt: "", totalMarks: "", percentage: "" });
      setSuppPdf(null);
      setShowUploadSupplementary(false);
      await fetchSupplementaries();
    } catch (err) {
      console.error("handleUploadSupplementary error:", err);
      alert("Upload failed. See console for details.");
    } finally {
      setLoading(false);
    }
  };

  // Derived: recent supplementaries for quick panel (sorted by created_at if available)
  const recentSupplementaries = [...supplementaries]
    .sort((a, b) => {
      if (!a.created_at || !b.created_at) return 0;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    })
    .slice(0, 4);

  // RENDER
  return (
    <div className="min-h-screen bg-gray-50">
      {/* NAV */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-orange-600" />
              <span className="ml-2 text-xl font-bold">Teacher Portal</span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm">Welcome, {user?.full_name}</span>
              <button
                onClick={logout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* MAIN */}
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* TOP STATS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6 flex items-center">
            <Users className="h-10 w-10 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm">Total Students</p>
              <p className="text-2xl font-bold">{students.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 flex items-center">
            <FileText className="h-10 w-10 text-green-600" />
            <div className="ml-4">
              <p className="text-sm">Admit Cards</p>
              <p className="text-2xl font-bold">{admitCards.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 flex items-center">
            <Award className="h-10 w-10 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm">Marksheets</p>
              <p className="text-2xl font-bold">{marksheets.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-600">Recent Supplementary</p>
            <div className="mt-3 space-y-2">
              {recentSupplementaries.length === 0 ? (
                <p className="text-sm text-gray-500">No recent uploads</p>
              ) : (
                recentSupplementaries.map((s) => (
                  <div key={s.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{s.exam_name}</p>
                      <p className="text-xs text-gray-500">{getStudentName(s.student_id)}</p>
                    </div>
                    <a href={s.file_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-purple-600">
                      <Download className="h-4 w-4" />
                      Open
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Panels: Admit / Marksheet / Supplementary (management + lists) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT COLUMN: Admit Cards + Supplementary Management */}
          <div className="space-y-6">
            {/* Admit Cards */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b flex justify-between items-center">
                <h2 className="text-lg font-semibold">Admit Cards</h2>
                <button
                  onClick={() => openPanel("admit")}
                  className="flex items-center px-3 py-1 bg-green-600 text-white rounded-lg"
                >
                  <Upload className="h-4 w-4 mr-2" /> Upload
                </button>
              </div>

              {showUploadAdmitCard && (
                <div className="p-6 bg-gray-50 border-b">
                  <form onSubmit={handleUploadAdmitCard} className="space-y-3">
                    <Select
                      options={studentOptions}
                      onInputChange={(v) => setStudentSearch(v)}
                      onChange={(opt: SingleValue<Option>) =>
                        setAdmitCardForm((prev) => ({ ...prev, studentId: opt?.value || "" }))
                      }
                      placeholder="Search & select student..."
                      isSearchable
                    />

                    <input
                      value={admitCardForm.examName}
                      onChange={(e) => setAdmitCardForm((p) => ({ ...p, examName: e.target.value }))}
                      className="w-full p-2 border rounded"
                      placeholder="Exam name"
                      required
                    />

                    <input
                      value={admitCardForm.examDate}
                      onChange={(e) => setAdmitCardForm((p) => ({ ...p, examDate: e.target.value }))}
                      type="date"
                      className="w-full p-2 border rounded"
                      required
                    />

                    <div>
                      <label className="block text-sm mb-1">Upload PDF</label>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => setAdmitPdf(e.target.files && e.target.files.length ? e.target.files[0] : null)}
                        className="w-full p-2 border rounded"
                        required
                      />
                      {admitPdf && <p className="text-xs mt-1 text-gray-600">Selected: {admitPdf.name}</p>}
                    </div>

                    <div className="flex gap-2">
                      <button disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded-lg">
                        {loading ? "Uploading..." : "Upload"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUploadAdmitCard(false);
                          setAdmitCardForm({ studentId: "", examName: "", examDate: "" });
                          setAdmitPdf(null);
                        }}
                        className="px-4 py-2 bg-gray-200 rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="p-4 max-h-72 overflow-y-auto">
                {admitCards.length === 0 ? (
                  <p className="text-gray-500 text-center py-6">No admit cards</p>
                ) : (
                  <div className="space-y-2">
                    {admitCards.map((c: any) => (
                      <div key={c.id} className="p-3 border rounded flex justify-between items-center">
                        <div>
                          <p className="font-medium">{c.exam_name}</p>
                          <p className="text-xs text-gray-500">{getStudentName(c.student_id)}</p>
                        </div>
                        <a href={c.file_url} target="_blank" rel="noreferrer" className="text-blue-600">
                          <FileText />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Supplementary Management (teacher-facing) */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b flex justify-between items-center">
                <h2 className="text-lg font-semibold">Compartment / Supplementary (Manage)</h2>
                <button
                  onClick={() => openPanel("supp")}
                  className="flex items-center px-3 py-1 bg-purple-600 text-white rounded-lg"
                >
                  <Upload className="h-4 w-4 mr-2" /> Upload
                </button>
              </div>

              {showUploadSupplementary && (
                <div className="p-6 bg-gray-50 border-b">
                  <form onSubmit={handleUploadSupplementary} className="space-y-3">
                    <Select
                      options={studentOptions}
                      onInputChange={(v) => setStudentSearch(v)}
                      onChange={(opt: SingleValue<Option>) =>
                        setSuppForm((prev) => ({ ...prev, studentId: opt?.value || "" }))
                      }
                      placeholder="Search & select student..."
                      isSearchable
                    />

                    <input
                      value={suppForm.examName}
                      onChange={(e) => setSuppForm((p) => ({ ...p, examName: e.target.value }))}
                      className="w-full p-2 border rounded"
                      placeholder="Exam name"
                      required
                    />

                    <input
                      value={suppForm.attempt}
                      onChange={(e) => setSuppForm((p) => ({ ...p, attempt: e.target.value }))}
                      type="number"
                      className="w-full p-2 border rounded"
                      placeholder="Attempt number (1,2...)"
                      required
                    />

                    <input
                      value={suppForm.totalMarks}
                      onChange={(e) => setSuppForm((p) => ({ ...p, totalMarks: e.target.value }))}
                      className="w-full p-2 border rounded"
                      placeholder="Total marks (optional)"
                    />

                    <input
                      value={suppForm.percentage}
                      onChange={(e) => setSuppForm((p) => ({ ...p, percentage: e.target.value }))}
                      step="0.01"
                      className="w-full p-2 border rounded"
                      placeholder="Percentage (optional)"
                    />

                    <div>
                      <label className="block text-sm mb-1">Upload PDF</label>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => setSuppPdf(e.target.files && e.target.files.length ? e.target.files[0] : null)}
                        className="w-full p-2 border rounded"
                        required
                      />
                      {suppPdf && <p className="text-xs mt-1 text-gray-600">Selected: {suppPdf.name}</p>}
                    </div>

                    <div className="flex gap-2">
                      <button disabled={loading} className="px-4 py-2 bg-purple-600 text-white rounded-lg">
                        {loading ? "Uploading..." : "Upload"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUploadSupplementary(false);
                          setSuppForm({ studentId: "", examName: "", attempt: "", totalMarks: "", percentage: "" });
                          setSuppPdf(null);
                        }}
                        className="px-4 py-2 bg-gray-200 rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="p-4 max-h-72 overflow-y-auto">
                {supplementaries.length === 0 ? (
                  <p className="text-gray-500 text-center py-6">No supplementary results</p>
                ) : (
                  <div className="space-y-2">
                    {supplementaries.map((s) => (
                      <div key={s.id} className="p-3 border rounded flex justify-between items-center">
                        <div>
                          <p className="font-medium">{s.exam_name} (Attempt {s.attempt})</p>
                          <p className="text-xs text-gray-500">{getStudentName(s.student_id)}</p>
                        </div>
                        <a href={s.file_url} target="_blank" rel="noreferrer" className="text-purple-600">
                          <FileText />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Marksheets + Quick Supplementary Card */}
          <div className="space-y-6">
            {/* Marksheets */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b flex justify-between items-center">
                <h2 className="text-lg font-semibold">Marksheets</h2>
                <button
                  onClick={() => openPanel("marksheet")}
                  className="flex items-center px-3 py-1 bg-orange-600 text-white rounded-lg"
                >
                  <Upload className="h-4 w-4 mr-2" /> Upload
                </button>
              </div>

              {showUploadMarksheet && (
                <div className="p-6 bg-gray-50 border-b">
                  <form onSubmit={handleUploadMarksheet} className="space-y-3">
                    <Select
                      options={studentOptions}
                      onInputChange={(v) => setStudentSearch(v)}
                      onChange={(opt: SingleValue<Option>) =>
                        setMarksheetForm((prev) => ({ ...prev, studentId: opt?.value || "" }))
                      }
                      placeholder="Search & select student..."
                      isSearchable
                    />

                    <input
                      value={marksheetForm.examName}
                      onChange={(e) => setMarksheetForm((p) => ({ ...p, examName: e.target.value }))}
                      className="w-full p-2 border rounded"
                      placeholder="Exam name"
                      required
                    />

                    <input
                      value={marksheetForm.totalMarks}
                      onChange={(e) => setMarksheetForm((p) => ({ ...p, totalMarks: e.target.value }))}
                      className="w-full p-2 border rounded"
                      placeholder="Total marks (optional)"
                    />

                    <input
                      value={marksheetForm.percentage}
                      onChange={(e) => setMarksheetForm((p) => ({ ...p, percentage: e.target.value }))}
                      step="0.01"
                      className="w-full p-2 border rounded"
                      placeholder="Percentage (optional)"
                    />

                    <div>
                      <label className="block text-sm mb-1">Upload PDF</label>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => setMarksheetPdf(e.target.files && e.target.files.length ? e.target.files[0] : null)}
                        className="w-full p-2 border rounded"
                        required
                      />
                      {marksheetPdf && <p className="text-xs mt-1 text-gray-600">Selected: {marksheetPdf.name}</p>}
                    </div>

                    <div className="flex gap-2">
                      <button disabled={loading} className="px-4 py-2 bg-orange-600 text-white rounded-lg">
                        {loading ? "Uploading..." : "Upload"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUploadMarksheet(false);
                          setMarksheetForm({ studentId: "", examName: "", totalMarks: "", percentage: "" });
                          setMarksheetPdf(null);
                        }}
                        className="px-4 py-2 bg-gray-200 rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="p-4 max-h-72 overflow-y-auto">
                {marksheets.length === 0 ? (
                  <p className="text-gray-500 text-center py-6">No marksheets</p>
                ) : (
                  <div className="space-y-2">
                    {marksheets.map((m: any) => (
                      <div key={m.id} className="p-3 border rounded flex justify-between items-center">
                        <div>
                          <p className="font-medium">{m.exam_name}</p>
                          <p className="text-xs text-gray-500">{getStudentName(m.student_id)}</p>
                        </div>
                        <a href={m.file_url} target="_blank" rel="noreferrer" className="text-orange-600">
                          <FileText />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Compact Supplementary Card (dashboard-facing summary) */}
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-md font-semibold">Recent Supplementary Results</h3>
                <a
                  onClick={async () => { setFetching(true); await fetchSupplementaries(); setFetching(false); }}
                  className="text-sm text-blue-600 cursor-pointer"
                >
                  Refresh
                </a>
              </div>

              {fetching ? (
                <p className="text-sm text-gray-500">Loading...</p>
              ) : supplementaries.length === 0 ? (
                <p className="text-sm text-gray-500">No supplementary results</p>
              ) : (
                <div className="space-y-2">
                  {recentSupplementaries.map((s) => (
                    <div key={s.id} className="flex justify-between items-center p-2 border rounded">
                      <div>
                        <p className="text-sm font-medium">{s.exam_name}</p>
                        <p className="text-xs text-gray-500">{getStudentName(s.student_id)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">Attempt {s.attempt}</span>
                        <a href={s.file_url} target="_blank" rel="noreferrer" className="text-purple-600">
                          <Download className="h-4 w-4" />
                        </a>
                      </div>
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

export default TeacherDashboard;
