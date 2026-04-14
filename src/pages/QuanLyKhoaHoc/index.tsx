import React, { useState, useEffect } from 'react';

interface Course {
  id: string;
  name: string;
  lecturer: string;
  studentCount: number;
  status: 'Đang mở' | 'Đã kết thúc' | 'Tạm dừng';
  description: string;
}

const QuanLyKhoaHoc: React.FC = () => {
  const lecturers = ['Nguyễn Văn A', 'Trần Thị B', 'Lê Văn C', 'Phạm Thị D', 'Hoàng Minh E'];
  const statuses: Course['status'][] = ['Đang mở', 'Đã kết thúc', 'Tạm dừng'];

  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLecturer, setFilterLecturer] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    lecturer: '',
    studentCount: 0,
    description: '',
    status: '' as Course['status'],
  });

  useEffect(() => {
    const saved = localStorage.getItem('courses');
    if (saved) {
      setCourses(JSON.parse(saved));
    } else {
      const initial: Course[] = [
        { id: '1', name: 'ReactJS', lecturer: 'Nguyễn Văn A', studentCount: 25, status: 'Đang mở', description: '' },
        { id: '2', name: 'NodeJS', lecturer: 'Trần Thị B', studentCount: 15, status: 'Tạm dừng', description: '' },
        { id: '3', name: 'Java Spring', lecturer: 'Lê Văn C', studentCount: 30, status: 'Đã kết thúc', description: '' },
        { id: '4', name: 'UI/UX Design', lecturer: 'Phạm Thị D', studentCount: 12, status: 'Đang mở', description: '' },
        { id: '5', name: 'Python AI', lecturer: 'Hoàng Minh E', studentCount: 40, status: 'Đang mở', description: '' },
      ];
      setCourses(initial);
      localStorage.setItem('courses', JSON.stringify(initial));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('courses', JSON.stringify(courses));
  }, [courses]);

  const filteredCourses = courses.filter(course => {
    return (
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (!filterLecturer || course.lecturer === filterLecturer) &&
      (!filterStatus || course.status === filterStatus)
    );
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.lecturer || !formData.status) {
      alert('Nhập đủ thông tin!');
      return;
    }

    if (editingCourse) {
      setCourses(prev =>
        prev.map(c => c.id === editingCourse.id ? { ...c, ...formData } : c)
      );
    } else {
      setCourses(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          ...formData,
        }
      ]);
    }

    setIsModalOpen(false);
    setEditingCourse(null);
    setFormData({ name: '', lecturer: '', studentCount: 0, description: '', status: '' as Course['status'] });
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData(course);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const course = courses.find(c => c.id === id);
    if (!course) return;

    if (course.studentCount > 0) {
      alert('Không thể xóa!');
      return;
    }

    if (window.confirm('Xóa khóa học?')) {
      setCourses(prev => prev.filter(c => c.id !== id));
    }
  };

  const resetFilter = () => {
    setSearchTerm('');
    setFilterLecturer('');
    setFilterStatus('');
  };

  return (
    <div className="bg-[#f5f5f5] min-h-screen p-6">
      <div className="max-w-6xl mx-auto">

        {/* TITLE */}
        <h1 className="text-xl font-semibold mb-4">
          📘 HỆ THỐNG QUẢN LÝ KHÓA HỌC
        </h1>

        {/* FILTER */}
        <div className="bg-white p-4 border rounded mb-4 flex gap-3 flex-wrap items-center">
          <input
            type="text"
            placeholder="Tìm kiếm"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="border px-3 py-2 rounded w-[200px] focus:outline-none focus:ring-1 focus:ring-blue-400"
          />

          <select
            value={filterLecturer}
            onChange={e => setFilterLecturer(e.target.value)}
            className="border px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-blue-400"
          >
            <option value="">Giảng viên</option>
            {lecturers.map(l => <option key={l}>{l}</option>)}
          </select>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="border px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-blue-400"
          >
            <option value="">Trạng thái</option>
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>

          <button onClick={resetFilter} className="border px-4 py-2 rounded">
            Reset
          </button>

          <button
            onClick={() => {
              setEditingCourse(null);
              setIsModalOpen(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded ml-auto"
          >
            + Thêm khóa học
          </button>
        </div>

        {/* TABLE */}
        <table className="w-full bg-white border rounded shadow-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 border">ID</th>
              <th className="p-3 border text-left">Tên khóa học</th>
              <th className="p-3 border text-left">Giảng viên</th>
              <th className="p-3 border">Số học viên</th>
              <th className="p-3 border">Trạng thái</th>
              <th className="p-3 border">Hành động</th>
            </tr>
          </thead>

          <tbody>
            {filteredCourses.map(c => (
              <tr key={c.id} className="hover:bg-blue-50 transition">
                <td className="p-3 border text-center">{c.id}</td>
                <td className="p-3 border">{c.name}</td>

                <td className="p-3 border">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-blue-200 text-blue-700 font-semibold rounded-full flex items-center justify-center text-sm">
                      {c.lecturer[0]}
                    </div>
                    {c.lecturer}
                  </div>
                </td>

                <td className="p-3 border text-center">{c.studentCount}</td>

                <td className="p-3 border text-center">
                  <span className={`px-2 py-1 rounded text-sm
                    ${c.status === 'Đang mở' && 'bg-green-50 text-green-700 border border-green-200'}
                    ${c.status === 'Tạm dừng' && 'bg-yellow-50 text-yellow-700 border border-yellow-200'}
                    ${c.status === 'Đã kết thúc' && 'bg-gray-200 text-gray-600'}
                  `}>
                    {c.status}
                  </span>
                </td>

                <td className="p-3 border text-center">
                  <button onClick={() => handleEdit(c)} className="bg-orange-500 text-white px-3 py-1 rounded mr-2">
                    Sửa
                  </button>
                  <button onClick={() => handleDelete(c.id)} className="border px-3 py-1 rounded">
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredCourses.length === 0 && (
          <div className="text-center p-6 text-gray-500">
            Không có dữ liệu
          </div>
        )}

        {/* MODAL */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/30 flex justify-center items-center">
            <div className="bg-white p-5 rounded w-[400px]">
              <h2 className="font-semibold mb-3">
                {editingCourse ? 'Sửa' : 'Thêm'} khóa học
              </h2>

              <form onSubmit={handleSave} className="space-y-3">
                <input
                  className="w-full border p-2 focus:outline-none focus:ring-1 focus:ring-blue-400"
                  placeholder="Tên"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />

                <select
                  className="w-full border p-2 focus:outline-none focus:ring-1 focus:ring-blue-400"
                  value={formData.lecturer}
                  onChange={e => setFormData({ ...formData, lecturer: e.target.value })}
                >
                  <option value="">Chọn GV</option>
                  {lecturers.map(l => <option key={l}>{l}</option>)}
                </select>

                <input
                  type="number"
                  className="w-full border p-2 focus:outline-none focus:ring-1 focus:ring-blue-400"
                  value={formData.studentCount}
                  onChange={e => setFormData({ ...formData, studentCount: Number(e.target.value) })}
                />

                <select
                  className="w-full border p-2 focus:outline-none focus:ring-1 focus:ring-blue-400"
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as Course['status'] })}
                >
                  <option value="">Trạng thái</option>
                  {statuses.map(s => <option key={s}>{s}</option>)}
                </select>

                <div className="flex gap-2">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 border py-2">
                    Hủy
                  </button>
                  <button type="submit" className="flex-1 bg-blue-600 text-white py-2">
                    Lưu
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default QuanLyKhoaHoc;
