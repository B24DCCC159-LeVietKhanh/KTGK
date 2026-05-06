import React, { useEffect, useState } from "react";
import {
  Layout, Menu, Card, Row, Col, Statistic,
  Table, Tag, Button, Modal, Form, Input,
  Select, DatePicker
} from "antd";
import {
  HomeOutlined, AppstoreOutlined,
  UnorderedListOutlined, PlusOutlined
} from "@ant-design/icons";
import {
  DragDropContext, Droppable, Draggable, DropResult
} from "react-beautiful-dnd";
import dayjs from "dayjs";
import "antd/dist/antd.css";

const { Header, Content, Sider } = Layout;
const { Option } = Select;

/* ================= TYPE ================= */
interface Task {
  id: string;
  name: string;
  deadline: string;
  priority: "high" | "medium" | "low";
  status: "todo" | "doing" | "done";
}

/* ================= LOCAL STORAGE ================= */
const loadTasks = (): Task[] => {
  const data = localStorage.getItem("tasks");
  return data ? JSON.parse(data) : [];
};

const saveTasks = (tasks: Task[]) => {
  localStorage.setItem("tasks", JSON.stringify(tasks));
};

const TH09: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<"dashboard" | "kanban" | "list">("dashboard");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchText, setSearchText] = useState("");

  useEffect(() => setTasks(loadTasks()), []);
  useEffect(() => saveTasks(tasks), [tasks]);

  /* ================= ADD TASK ================= */
  const addTask = (values: any) => {
    const newTask: Task = {
      id: Date.now().toString(),
      name: values.name,
      deadline: values.deadline?.format("YYYY-MM-DD"),
      priority: values.priority,
      status: values.status || "todo"
    };
    setTasks([...tasks, newTask]);
    setIsModalOpen(false);
    form.resetFields();
  };

  /* ================= DASHBOARD ================= */
  const total = tasks.length;
  const done = tasks.filter(t => t.status === "done").length;

  const overdue = tasks.filter(
    t =>
      t.deadline &&
      dayjs(t.deadline).isBefore(dayjs(), "day") &&
      t.status !== "done"
  ).length;

  /* ================= STYLE ================= */
  const getColor = (task: Task) => {
    if (
      task.deadline &&
      dayjs(task.deadline).isBefore(dayjs(), "day") &&
      task.status !== "done"
    ) return "#ffccc7"; // quá hạn đỏ

    if (task.status === "doing") return "#fff7e6"; // đang làm vàng
    if (task.status === "done") return "#f6ffed"; // hoàn thành xanh

    return "#f0f0f0"; // todo
  };

  /* ================= KANBAN ================= */
  const columns = {
    todo: "Cần làm",
    doing: "Đang làm",
    done: "Hoàn thành"
  };

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    setTasks(prev =>
      prev.map(t =>
        t.id === result.draggableId
          ? { ...t, status: result.destination!.droppableId as Task["status"] }
          : t
      )
    );
  };

  /* ================= FILTER ================= */
  const filteredTasks = tasks.filter(t => {
    const matchStatus = filterStatus === "all" || t.status === filterStatus;
    const matchSearch = t.name.toLowerCase().includes(searchText.toLowerCase());
    return matchStatus && matchSearch;
  });

  /* ================= TABLE ================= */
  const tableColumns = [
    { title: "Tên", dataIndex: "name" },
    { title: "Deadline", dataIndex: "deadline" },
    {
      title: "Ưu tiên",
      dataIndex: "priority",
      render: (p: Task["priority"]) => (
        <Tag color={p === "high" ? "red" : p === "medium" ? "gold" : "green"}>
          {p}
        </Tag>
      )
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (s: Task["status"]) => <Tag>{columns[s]}</Tag>
    }
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider width={240} theme="dark">
        <div style={{ color: "#fff", textAlign: "center", padding: 20, fontWeight: "bold" }}>
          Task Manager
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[currentPage]}
          onClick={({ key }) => setCurrentPage(key as any)}
          items={[
            { key: "dashboard", icon: <HomeOutlined />, label: "Dashboard" },
            { key: "kanban", icon: <AppstoreOutlined />, label: "Kanban Board" },
            { key: "list", icon: <UnorderedListOutlined />, label: "Danh sách" }
          ]}
        />
      </Sider>

      <Layout>
        <Header style={{ background: "#fff", padding: 20, fontWeight: "bold" }}>
          TH09 - Kanban Task Manager
        </Header>

        <Content style={{ margin: 24 }}>
          {/* DASHBOARD */}
          {currentPage === "dashboard" && (
            <Row gutter={16}>
              <Col span={8}><Card><Statistic title="Tổng task" value={total} /></Card></Col>
              <Col span={8}><Card><Statistic title="Hoàn thành" value={done} /></Card></Col>
              <Col span={8}><Card><Statistic title="Quá hạn" value={overdue} /></Card></Col>
            </Row>
          )}

          {/* KANBAN */}
          {currentPage === "kanban" && (
            <DragDropContext onDragEnd={onDragEnd}>
              <div style={{ display: "flex", gap: 20 }}>
                {Object.entries(columns).map(([key, title]) => (
                  <Droppable droppableId={key} key={key}>
                    {(provided) => (
                      <div ref={provided.innerRef} {...provided.droppableProps} style={{ width: 300 }}>
                        <h3>{title}</h3>

                        {tasks.filter(t => t.status === key).map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                style={{
                                  padding: 12,
                                  margin: "8px 0",
                                  borderRadius: 8,
                                  background: getColor(task),
                                  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                                  ...provided.draggableProps.style
                                }}
                              >
                                <b>{task.name}</b>
                                <div style={{ fontSize: 12 }}>
                                  {task.deadline}
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}

                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                ))}
              </div>
            </DragDropContext>
          )}

          {/* TABLE */}
          {currentPage === "list" && (
            <>
              <Row gutter={10} style={{ marginBottom: 10 }}>
                <Col>
                  <Input
                    placeholder="Tìm task..."
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                </Col>
                <Col>
                  <Select defaultValue="all" onChange={setFilterStatus}>
                    <Option value="all">Tất cả</Option>
                    <Option value="todo">Cần làm</Option>
                    <Option value="doing">Đang làm</Option>
                    <Option value="done">Hoàn thành</Option>
                  </Select>
                </Col>
                <Col>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
                    Thêm task
                  </Button>
                </Col>
              </Row>

              <Table columns={tableColumns} dataSource={filteredTasks} rowKey="id" />
            </>
          )}
        </Content>
      </Layout>

      {/* MODAL */}
      <Modal
        title="Thêm task"
        visible={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
      >
        <Form form={form} onFinish={addTask}>
          <Form.Item name="name" label="Tên task" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="deadline" label="Deadline">
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item name="priority" label="Ưu tiên">
            <Select>
              <Option value="high">Cao</Option>
              <Option value="medium">Trung bình</Option>
              <Option value="low">Thấp</Option>
            </Select>
          </Form.Item>

          <Form.Item name="status" label="Trạng thái" initialValue="todo">
            <Select>
              <Option value="todo">Cần làm</Option>
              <Option value="doing">Đang làm</Option>
              <Option value="done">Hoàn thành</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default TH09;
