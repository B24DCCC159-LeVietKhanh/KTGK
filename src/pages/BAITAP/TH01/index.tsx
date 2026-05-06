import React, { useEffect, useState } from "react";
import {
  Layout, Menu, Card, Input, Button,
  Table, Modal, Form, Select, DatePicker
} from "antd";
import {
  PlayCircleOutlined, BookOutlined, PlusOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";
import "antd/dist/antd.css";

const { Header, Content, Sider } = Layout;
const { Option } = Select;

/* ====================== BÀI 1 ====================== */
const GuessNumberGame = () => {
  const [number, setNumber] = useState(Math.floor(Math.random() * 100) + 1);
  const [guess, setGuess] = useState("");
  const [messageText, setMessageText] = useState("");
  const [attempts, setAttempts] = useState(10);
  const [gameOver, setGameOver] = useState(false);

  const handleGuess = () => {
    if (gameOver) return;

    const num = Number(guess);
    if (!num) return;

    if (num === number) {
      setMessageText("🎉 Chúc mừng! Bạn đoán đúng!");
      setGameOver(true);
    } else if (num < number) {
      setMessageText("⬇️ Bạn đoán quá thấp!");
    } else {
      setMessageText("⬆️ Bạn đoán quá cao!");
    }

    const newAttempts = attempts - 1;
    setAttempts(newAttempts);

    if (newAttempts === 0 && num !== number) {
      setMessageText(`❌ Hết lượt! Số đúng là ${number}`);
      setGameOver(true);
    }
  };

  const resetGame = () => {
    setNumber(Math.floor(Math.random() * 100) + 1);
    setAttempts(10);
    setGuess("");
    setMessageText("");
    setGameOver(false);
  };

  return (
    <Card title="🎮 Game đoán số">
      <p>Số lượt còn lại: {attempts}</p>

      <Input
        value={guess}
        onChange={(e) => setGuess(e.target.value)}
        placeholder="Nhập số từ 1-100"
        style={{ width: 200 }}
      />

      <Button type="primary" onClick={handleGuess} style={{ marginLeft: 10 }}>
        Đoán
      </Button>

      <div style={{ marginTop: 20 }}>{messageText}</div>

      <Button onClick={resetGame} style={{ marginTop: 20 }}>
        Chơi lại
      </Button>
    </Card>
  );
};

/* ====================== BÀI 2 ====================== */

interface Subject {
  id: string;
  name: string;
}

interface Study {
  id: string;
  subject: string;
  date: string;
  duration: number;
  note: string;
}

const load = (key: string) => JSON.parse(localStorage.getItem(key) || "[]");
const save = (key: string, data: any) =>
  localStorage.setItem(key, JSON.stringify(data));

const StudyManager = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [studies, setStudies] = useState<Study[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    setSubjects(load("subjects"));
    setStudies(load("studies"));
  }, []);

  useEffect(() => save("subjects", subjects), [subjects]);
  useEffect(() => save("studies", studies), [studies]);

  const addSubject = () => {
    const name = prompt("Nhập tên môn:");
    if (!name) return;
    setSubjects([...subjects, { id: Date.now().toString(), name }]);
  };

  const addStudy = (values: any) => {
    const newStudy: Study = {
      id: Date.now().toString(),
      subject: values.subject,
      date: values.date.format("YYYY-MM-DD"),
      duration: values.duration,
      note: values.note
    };

    setStudies([...studies, newStudy]);
    setModalOpen(false);
    form.resetFields();
  };

  const columns = [
    { title: "Môn", dataIndex: "subject" },

    // ✅ FORMAT NGÀY Ở ĐÂY
    {
      title: "Ngày",
      dataIndex: "date",
      render: (date: string) => dayjs(date).format("DD/MM/YYYY")
    },

    { title: "Thời lượng (phút)", dataIndex: "duration" },
    { title: "Ghi chú", dataIndex: "note" }
  ];

  return (
    <Card title="📚 Quản lý học tập">
      <Button onClick={addSubject}>+ Thêm môn</Button>

      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => setModalOpen(true)}
        style={{ marginLeft: 10 }}
      >
        Thêm lịch học
      </Button>

      <Table
        dataSource={studies}
        columns={columns}
        rowKey="id"
        style={{ marginTop: 20 }}
      />

      <Modal
        title="Thêm lịch học"
        visible={modalOpen}
        onOk={() => form.submit()}
        onCancel={() => setModalOpen(false)}
      >
        <Form form={form} onFinish={addStudy}>
          <Form.Item name="subject" label="Môn">
            <Select>
              {subjects.map(s => (
                <Option key={s.id} value={s.name}>
                  {s.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="date" label="Ngày">
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item name="duration" label="Thời lượng (phút)">
            <Input type="number" />
          </Form.Item>

          <Form.Item name="note" label="Ghi chú">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

/* ====================== MAIN ====================== */

const TH01: React.FC = () => {
  const [page, setPage] = useState("game");

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider theme="dark">
        <Menu
          theme="dark"
          selectedKeys={[page]}
          onClick={(e) => setPage(e.key)}
          items={[
            { key: "game", icon: <PlayCircleOutlined />, label: "Bài 1 - Game" },
            { key: "study", icon: <BookOutlined />, label: "Bài 2 - Học tập" }
          ]}
        />
      </Sider>

      <Layout>
        <Header style={{ background: "#fff", fontWeight: "bold", paddingLeft: 20 }}>
          TH01 - Bài thực hành 01
        </Header>

        <Content style={{ margin: 24 }}>
          {page === "game" && <GuessNumberGame />}
          {page === "study" && <StudyManager />}
        </Content>
      </Layout>
    </Layout>
  );
};

export default TH01;
