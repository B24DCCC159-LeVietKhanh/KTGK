import React, { useState } from 'react';
import {
  Layout, Menu, Card, Row, Col, Statistic, Table, Tag, Button, Modal,
  Form, Input, Select, DatePicker, Popconfirm, Progress, Drawer
} from 'antd';
import {
  HomeOutlined, CalendarOutlined, HeartOutlined,
  PlusOutlined, EditOutlined, DeleteOutlined, AimOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Header, Content, Sider } = Layout;
const { Option } = Select;

interface Workout {
  id: string;
  date: string;
  type: string;
  duration: number;
  calories: number;
  note: string;
  status: 'Hoàn thành' | 'Bỏ lỡ';
}

interface HealthMetric {
  id: string;
  date: string;
  weight: number;
  height: number;
  bmi: number;
  heartRate: number;
  sleepHours: number;
}

interface Goal {
  id: string;
  name: string;
  type: string;
  target: number;
  current: number;
  deadline: string;
  status: 'Đang thực hiện' | 'Đã đạt' | 'Đã hủy';
}

const TH08: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'workout' | 'health' | 'goals'>('dashboard');

  // Dữ liệu mẫu
  const [workouts, setWorkouts] = useState<Workout[]>([
    { id: '1', date: '2026-04-25', type: 'Cardio', duration: 45, calories: 320, note: 'Chạy bộ', status: 'Hoàn thành' },
    { id: '2', date: '2026-04-24', type: 'Strength', duration: 60, calories: 280, note: '', status: 'Hoàn thành' },
    { id: '3', date: '2026-04-23', type: 'Yoga', duration: 30, calories: 150, note: '', status: 'Hoàn thành' },
  ]);

  const [healthData, setHealthData] = useState<HealthMetric[]>([
    { id: 'h1', date: '2026-04-25', weight: 68, height: 170, bmi: 23.5, heartRate: 72, sleepHours: 7.5 },
    { id: 'h2', date: '2026-04-20', weight: 69, height: 170, bmi: 23.9, heartRate: 75, sleepHours: 8 },
  ]);

  const [goals, setGoals] = useState<Goal[]>([
    { id: 'g1', name: 'Giảm 5kg', type: 'Giảm cân', target: 5, current: 2.5, deadline: '2026-05-30', status: 'Đang thực hiện' },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [form] = Form.useForm();
  const [goalForm] = Form.useForm();

  // Tính BMI
  const calculateBMI = (weight: number, height: number): number => {
    const heightM = height / 100;
    return Number((weight / (heightM * heightM)).toFixed(1));
  };

  const getBMITag = (bmi: number) => {
    if (bmi < 18.5) return <Tag color="blue">Thiếu cân</Tag>;
    if (bmi < 25) return <Tag color="green">Bình thường</Tag>;
    if (bmi < 30) return <Tag color="gold">Thừa cân</Tag>;
    return <Tag color="red">Béo phì</Tag>;
  };

  const totalWorkoutsThisMonth = workouts.length;
  const totalCalories = workouts.reduce((sum, w) => sum + w.calories, 0);
  const streak = 5;

  const workoutColumns = [
    { title: 'Ngày', dataIndex: 'date', key: 'date' },
    { title: 'Loại bài tập', dataIndex: 'type', key: 'type' },
    { title: 'Thời lượng (phút)', dataIndex: 'duration', key: 'duration' },
    { title: 'Calo đốt', dataIndex: 'calories', key: 'calories' },
    { title: 'Ghi chú', dataIndex: 'note', key: 'note' },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Hoàn thành' ? 'green' : 'orange'}>{status}</Tag>
      )
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: Workout) => (
        <>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingWorkout(record);
              form.setFieldsValue(record);
              setIsModalOpen(true);
            }}
          />
          <Popconfirm
            title="Bạn có chắc muốn xóa buổi tập này?"
            onConfirm={() => setWorkouts(workouts.filter(w => w.id !== record.id))}
          >
            <Button type="link" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </>
      )
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={240} theme="dark">
        <div style={{ color: '#fff', textAlign: 'center', padding: '20px 0', fontSize: '18px', fontWeight: 'bold' }}>
          Thể Dục & Sức Khỏe
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[currentPage]}
          onClick={({ key }) => setCurrentPage(key as any)}
          items={[
            { key: 'dashboard', icon: <HomeOutlined />, label: 'Dashboard' },
            { key: 'workout', icon: <CalendarOutlined />, label: 'Nhật ký tập luyện' },
            { key: 'health', icon: <HeartOutlined />, label: 'Nhật ký chỉ số' },
            { key: 'goals', icon: <AimOutlined />, label: 'Quản lý mục tiêu' },
          ]}
        />
      </Sider>

      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', fontSize: 20, fontWeight: 'bold' }}>
          Bài Thực Hành 08 - Theo dõi sức khỏe
        </Header>

        <Content style={{ margin: '24px' }}>

          {/* DASHBOARD */}
          {currentPage === 'dashboard' && (
            <>
              <Row gutter={[16, 16]}>
                <Col span={6}>
                  <Card><Statistic title="Buổi tập tháng này" value={totalWorkoutsThisMonth} /></Card>
                </Col>
                <Col span={6}>
                  <Card><Statistic title="Tổng calo đã đốt" value={totalCalories} suffix=" kcal" /></Card>
                </Col>
                <Col span={6}>
                  <Card><Statistic title="Streak" value={streak} suffix=" ngày" /></Card>
                </Col>
                <Col span={6}>
                  <Card><Statistic title="Mục tiêu hoàn thành" value={65} suffix="%" /></Card>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: 20 }}>
                <Col span={12}>
                  <Card title="Số buổi tập theo tuần">
                    <p>Tuần 1: 4 buổi</p>
                    <p>Tuần 2: 5 buổi</p>
                    <p>Tuần 3: 3 buổi</p>
                    <p>Tuần 4: 6 buổi</p>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title="Cân nặng gần đây">
                    <p>20/04/2026: 69 kg</p>
                    <p>25/04/2026: 68 kg</p>
                    <p style={{ color: 'green' }}>↓ Giảm 1kg</p>
                  </Card>
                </Col>
              </Row>

              <Card title="5 buổi tập gần nhất" style={{ marginTop: 20 }}>
                {workouts.map(w => (
                  <div key={w.id} style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                    {dayjs(w.date).format('DD/MM/YYYY')} — {w.type} — {w.duration} phút — {w.calories} calo
                  </div>
                ))}
              </Card>
            </>
          )}

          {/* NHẬT KÝ TẬP LUYỆN */}
          {currentPage === 'workout' && (
            <>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setEditingWorkout(null);
                  form.resetFields();
                  setIsModalOpen(true);
                }}
                style={{ marginBottom: 16 }}
              >
                Thêm buổi tập mới
              </Button>

              <Table columns={workoutColumns} dataSource={workouts} rowKey="id" />
            </>
          )}

          {/* NHẬT KÝ CHỈ SỐ SỨC KHỎE */}
          {currentPage === 'health' && (
            <Card title="Nhật ký chỉ số sức khỏe">
              <Table
                dataSource={healthData}
                rowKey="id"
                columns={[
                  { title: 'Ngày', dataIndex: 'date' },
                  { title: 'Cân nặng (kg)', dataIndex: 'weight' },
                  { title: 'Chiều cao (cm)', dataIndex: 'height' },
                  {
                    title: 'BMI',
                    render: (_, record: HealthMetric) => (
                      <>{record.bmi} {getBMITag(record.bmi)}</>
                    )
                  },
                  { title: 'Nhịp tim (bpm)', dataIndex: 'heartRate' },
                  { title: 'Giờ ngủ', dataIndex: 'sleepHours' },
                ]}
              />
            </Card>
          )}

          {/* QUẢN LÝ MỤC TIÊU */}
          {currentPage === 'goals' && (
            <>
              <Button type="primary" onClick={() => setIsDrawerOpen(true)} style={{ marginBottom: 16 }}>
                + Thêm mục tiêu
              </Button>

              <Row gutter={[16, 16]}>
                {goals.map(goal => (
                  <Col span={8} key={goal.id}>
                    <Card title={goal.name}>
                      <p><strong>Loại:</strong> {goal.type}</p>
                      <p><strong>Tiến độ:</strong> {goal.current} / {goal.target}</p>
                      <Progress percent={Math.round((goal.current / goal.target) * 100)} />
                      <p>Deadline: {goal.deadline}</p>
                      <Tag color="blue">{goal.status}</Tag>
                    </Card>
                  </Col>
                ))}
              </Row>
            </>
          )}
        </Content>
      </Layout>

      {/* Modal Buổi tập */}
      <Modal
        title={editingWorkout ? "Sửa buổi tập" : "Thêm buổi tập mới"}
        visible={isModalOpen}           // ← Sửa thành visible (phiên bản cũ)
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
      >
        <Form form={form} onFinish={(values: any) => {
          if (editingWorkout) {
            setWorkouts(workouts.map(w => w.id === editingWorkout.id ? { ...values, id: w.id } : w));
          } else {
            setWorkouts([...workouts, { ...values, id: Date.now().toString() }]);
          }
          setIsModalOpen(false);
        }}>
          <Form.Item name="date" label="Ngày tập">
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>
          <Form.Item name="type" label="Loại bài tập">
            <Select>
              <Option value="Cardio">Cardio</Option>
              <Option value="Strength">Strength</Option>
              <Option value="Yoga">Yoga</Option>
              <Option value="HIIT">HIIT</Option>
              <Option value="Other">Other</Option>
            </Select>
          </Form.Item>
          <Form.Item name="duration" label="Thời lượng (phút)">
            <Input type="number" />
          </Form.Item>
          <Form.Item name="calories" label="Calo đốt">
            <Input type="number" />
          </Form.Item>
          <Form.Item name="note" label="Ghi chú">
            <Input.TextArea />
          </Form.Item>
          <Form.Item name="status" label="Trạng thái" initialValue="Hoàn thành">
            <Select>
              <Option value="Hoàn thành">Hoàn thành</Option>
              <Option value="Bỏ lỡ">Bỏ lỡ</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Drawer Mục tiêu */}
      <Drawer
        title="Thêm mục tiêu mới"
        visible={isDrawerOpen}           // ← Sửa thành visible
        onClose={() => setIsDrawerOpen(false)}
        width={500}
      >
        <p>Form thêm mục tiêu sẽ được bổ sung sau...</p>
        <Button type="primary" onClick={() => setIsDrawerOpen(false)} style={{ marginTop: 20 }}>
          Đóng
        </Button>
      </Drawer>
    </Layout>
  );
};

export default TH08;
