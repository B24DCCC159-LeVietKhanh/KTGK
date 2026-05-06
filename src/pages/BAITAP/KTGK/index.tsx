import React, { useState } from "react";
import {
  Table,
  Input,
  Select,
  Button,
  Modal,
  Form,
  InputNumber,
  Popconfirm,
  Tag,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";

const { Option } = Select;

/* ================= TYPE ================= */
type Status = "open" | "closed" | "paused";

interface Course {
  id: string;
  name: string;
  lecturer: string;
  students: number;
  description: string;
  status: Status;
}

/* ================= DATA ================= */
const lecturers = ["Thầy A", "Thầy B", "Thầy C"];

/* ================= COMPONENT ================= */
const QuanLyKhoaHoc: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLecturer, setFilterLecturer] = useState<string | undefined>();
  const [filterStatus, setFilterStatus] = useState<Status | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [form] = Form.useForm();

  /* ================= ADD / EDIT ================= */
  const handleSubmit = (values: any) => {
    if (editingCourse) {
      setCourses((prev) =>
        prev.map((c) =>
          c.id === editingCourse.id ? { ...editingCourse, ...values } : c
        )
      );
    } else {
      const newCourse: Course = {
        id: Date.now().toString(),
        ...values,
      };
      setCourses([...courses, newCourse]);
    }

    setIsModalOpen(false);
    setEditingCourse(null);
    form.resetFields();
  };

  /* ================= DELETE ================= */
  const handleDelete = (id: string) => {
    const course = courses.find((c) => c.id === id);
    if (course && course.students > 0) {
      alert("Không thể xóa khóa học đã có học viên!");
      return;
    }
    setCourses(courses.filter((c) => c.id !== id));
  };

  /* ================= FILTER ================= */
  const filteredCourses = courses
    .filter((c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((c) => (filterLecturer ? c.lecturer === filterLecturer : true))
    .filter((c) => (filterStatus ? c.status === filterStatus : true))
    .sort((a, b) => b.students - a.students);

  /* ================= TABLE ================= */
  const columns = [
    { title: "Tên khóa học", dataIndex: "name" },
    { title: "Giảng viên", dataIndex: "lecturer" },
    {
      title: "Số HV",
      dataIndex: "students",
      sorter: (a: Course, b: Course) => a.students - b.students,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (s: Status) => {
        const map = {
          open: "Đang mở",
          closed: "Đã kết thúc",
          paused: "Tạm dừng",
        };
        const color =
          s === "open" ? "green" : s === "closed" ? "red" : "orange";
        return <Tag color={color}>{map[s]}</Tag>;
      },
    },
    {
      title: "Hành động",
      render: (_: any, record: Course) => (
        <>
          <Button
            size="small"
            onClick={() => {
              setEditingCourse(record);
              form.setFieldsValue(record);
              setIsModalOpen(true);
            }}
          >
            Sửa
          </Button>

          <Popconfirm
            title="Xóa khóa học?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button danger size="small" style={{ marginLeft: 8 }}>
              Xóa
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2>Quản lý khóa học</h2>

      {/* FILTER */}
      <div style={{ marginBottom: 10, display: "flex", gap: 10 }}>
        <Input
          placeholder="Tìm kiếm..."
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <Select
          placeholder="Giảng viên"
          allowClear
          style={{ width: 150 }}
          onChange={setFilterLecturer}
        >
          {lecturers.map((l) => (
            <Option key={l}>{l}</Option>
          ))}
        </Select>

        <Select
          placeholder="Trạng thái"
          allowClear
          style={{ width: 150 }}
          onChange={setFilterStatus}
        >
          <Option value="open">Đang mở</Option>
          <Option value="closed">Đã kết thúc</Option>
          <Option value="paused">Tạm dừng</Option>
        </Select>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingCourse(null);
            form.resetFields();
            setIsModalOpen(true);
          }}
        >
          Thêm
        </Button>
      </div>

      {/* TABLE */}
      <Table columns={columns} dataSource={filteredCourses} rowKey="id" />

      {/* MODAL */}
      <Modal
        title={editingCourse ? "Sửa khóa học" : "Thêm khóa học"}
        visible={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
      >
        <Form form={form} onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Tên"
            rules={[{ required: true }]}
          >
            <Input maxLength={100} />
          </Form.Item>

          <Form.Item
            name="lecturer"
            label="Giảng viên"
            rules={[{ required: true }]}
          >
            <Select>
              {lecturers.map((l) => (
                <Option key={l}>{l}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="students"
            label="Số học viên"
            rules={[{ required: true }]}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item name="description" label="Mô tả">
            <Input.TextArea />
          </Form.Item>

          <Form.Item
            name="status"
            label="Trạng thái"
            rules={[{ required: true }]}
          >
            <Select>
              <Option value="open">Đang mở</Option>
              <Option value="closed">Đã kết thúc</Option>
              <Option value="paused">Tạm dừng</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default QuanLyKhoaHoc;
