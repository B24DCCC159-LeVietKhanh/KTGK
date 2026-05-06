import React, { useEffect, useState } from "react";
import {
  Layout, Menu, Card, Button, Table, Modal,
  Form, Select, DatePicker, TimePicker, message
} from "antd";
import {
  UserOutlined, CalendarOutlined, BarChartOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";
import "antd/dist/antd.css";

const { Header, Content, Sider } = Layout;
const { Option } = Select;

/* ================= STORAGE ================= */
const load = (key: string) => JSON.parse(localStorage.getItem(key) || "[]");
const save = (key: string, data: any) =>
  localStorage.setItem(key, JSON.stringify(data));

/* ================= TYPES ================= */
interface Employee {
  id: string;
  name: string;
  limit: number;
}

interface Service {
  id: string;
  name: string;
  price: number;
  duration: number;
}

interface Appointment {
  id: string;
  employee: string;
  service: string;
  date: string;
  time: string;
  status: string;
  rating?: number;
}

/* ================= MAIN ================= */
const TH03: React.FC = () => {
  const [page, setPage] = useState("employee");

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    setEmployees(load("employees"));
    setServices(load("services"));
    setAppointments(load("appointments"));
  }, []);

  useEffect(() => save("employees", employees), [employees]);
  useEffect(() => save("services", services), [services]);
  useEffect(() => save("appointments", appointments), [appointments]);

  /* ================= EMPLOYEE ================= */
  const addEmployee = () => {
    const name = prompt("Tên nhân viên?");
    if (!name) return;
    setEmployees([...employees, { id: Date.now().toString(), name, limit: 5 }]);
  };

  /* ================= SERVICE ================= */
  const addService = () => {
    const name = prompt("Tên dịch vụ?");
    const price = Number(prompt("Giá?"));
    if (!name || !price) return;

    setServices([...services, {
      id: Date.now().toString(),
      name,
      price,
      duration: 60
    }]);
  };

  /* ================= APPOINTMENT ================= */
  const addAppointment = (values: any) => {
    const date = values.date.format("YYYY-MM-DD");
    const time = values.time.format("HH:mm");

    const exists = appointments.find(a =>
      a.employee === values.employee &&
      a.date === date &&
      a.time === time
    );

    if (exists) {
      message.error("Trùng lịch!");
      return;
    }

    const newA: Appointment = {
      id: Date.now().toString(),
      employee: values.employee,
      service: values.service,
      date,
      time,
      status: "Chờ duyệt"
    };

    setAppointments([...appointments, newA]);
    setModalOpen(false);
    form.resetFields();
  };

  /* ================= STAT ================= */
  const total = appointments.length;
  const done = appointments.filter(a => a.status === "Hoàn thành").length;

  /* ================= TABLE ================= */
  const columns = [
    { title: "Nhân viên", dataIndex: "employee" },
    { title: "Dịch vụ", dataIndex: "service" },
    {
      title: "Ngày",
      render: (r: Appointment) => dayjs(r.date).format("DD/MM/YYYY")
    },
    { title: "Giờ", dataIndex: "time" },
    {
      title: "Trạng thái",
      render: (r: Appointment) => (
        <Select
          value={r.status}
          onChange={(val) => {
            const updated = appointments.map(a =>
              a.id === r.id ? { ...a, status: val } : a
            );
            setAppointments(updated);
          }}
        >
          <Option value="Chờ duyệt">Chờ duyệt</Option>
          <Option value="Xác nhận">Xác nhận</Option>
          <Option value="Hoàn thành">Hoàn thành</Option>
          <Option value="Hủy">Hủy</Option>
        </Select>
      )
    }
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider theme="dark">
        <Menu
          selectedKeys={[page]}
          onClick={(e) => setPage(e.key)}
          items={[
            { key: "employee", icon: <UserOutlined />, label: "Nhân viên" },
            { key: "appointment", icon: <CalendarOutlined />, label: "Lịch hẹn" },
            { key: "stat", icon: <BarChartOutlined />, label: "Thống kê" }
          ]}
        />
      </Sider>

      <Layout>
        <Header style={{ background: "#fff", fontWeight: "bold", paddingLeft: 20 }}>
          TH03 - Quản lý lịch hẹn
        </Header>

        <Content style={{ margin: 24 }}>

          {page === "employee" && (
            <Card title="Nhân viên & Dịch vụ">
              <Button onClick={addEmployee}>+ Nhân viên</Button>
              <Button onClick={addService} style={{ marginLeft: 10 }}>
                + Dịch vụ
              </Button>

              <Table
                dataSource={employees}
                rowKey="id"
                style={{ marginTop: 20 }}
                columns={[{ title: "Tên", dataIndex: "name" }]}
              />
            </Card>
          )}

          {page === "appointment" && (
            <Card title="Lịch hẹn">
              <Button onClick={() => setModalOpen(true)}>
                + Đặt lịch
              </Button>

              <Table
                dataSource={appointments}
                rowKey="id"
                columns={columns}
                style={{ marginTop: 20 }}
              />
            </Card>
          )}

          {page === "stat" && (
            <Card title="Thống kê">
              <p>Tổng lịch: {total}</p>
              <p>Hoàn thành: {done}</p>
            </Card>
          )}

        </Content>
      </Layout>

      <Modal
        title="Đặt lịch"
        visible={modalOpen}
        onOk={() => form.submit()}
        onCancel={() => setModalOpen(false)}
      >
        <Form form={form} onFinish={addAppointment}>
          <Form.Item name="employee" label="Nhân viên">
            <Select>
              {employees.map(e => (
                <Option key={e.id} value={e.name}>{e.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="service" label="Dịch vụ">
            <Select>
              {services.map(s => (
                <Option key={s.id} value={s.name}>{s.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="date" label="Ngày">
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item name="time" label="Giờ">
            <TimePicker style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default TH03;