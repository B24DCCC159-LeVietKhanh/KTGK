import React, { useEffect, useState } from "react";
import {
  Layout, Menu, Card, Button, Select, Table,
  Modal, Form, Input, Tag, message
} from "antd";
import {
  PlayCircleOutlined, DatabaseOutlined, PlusOutlined
} from "@ant-design/icons";
import "antd/dist/antd.css";

const { Header, Content, Sider } = Layout;
const { Option } = Select;

/* ====================== BÀI 1 - OẲN TÙ TÌ ====================== */

const choices = ["Kéo", "Búa", "Bao"];

const getResult = (user: string, cpu: string) => {
  if (user === cpu) return "Hòa";
  if (
    (user === "Kéo" && cpu === "Bao") ||
    (user === "Búa" && cpu === "Kéo") ||
    (user === "Bao" && cpu === "Búa")
  ) return "Thắng";
  return "Thua";
};

const OanTuTi = () => {
  const [history, setHistory] = useState<any[]>([]);

  const play = (userChoice: string) => {
    const cpu = choices[Math.floor(Math.random() * 3)];
    const result = getResult(userChoice, cpu);

    const record = {
      id: Date.now(),
      user: userChoice,
      cpu,
      result
    };

    setHistory([record, ...history]);
  };

  return (
    <Card title="🎮 Oẳn Tù Tì">
      {choices.map(c => (
        <Button key={c} onClick={() => play(c)} style={{ marginRight: 10 }}>
          {c}
        </Button>
      ))}

      <Table
        dataSource={history}
        rowKey="id"
        style={{ marginTop: 20 }}
        columns={[
          { title: "Bạn", dataIndex: "user" },
          { title: "Máy", dataIndex: "cpu" },
          {
            title: "Kết quả",
            dataIndex: "result",
            render: (r) => (
              <Tag color={r === "Thắng" ? "green" : r === "Thua" ? "red" : "gold"}>
                {r}
              </Tag>
            )
          }
        ]}
      />
    </Card>
  );
};

/* ====================== BÀI 2 ====================== */

interface Subject {
  id: string;
  code: string;
  name: string;
  credit: number;
}

interface Question {
  id: string;
  subject: string;
  content: string;
  level: string;
  category: string;
}

const load = (key: string) => JSON.parse(localStorage.getItem(key) || "[]");
const save = (key: string, data: any) =>
  localStorage.setItem(key, JSON.stringify(data));

const QuestionManager = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    setSubjects(load("subjects"));
    setQuestions(load("questions"));
  }, []);

  useEffect(() => save("subjects", subjects), [subjects]);
  useEffect(() => save("questions", questions), [questions]);

  /* ADD SUBJECT */
  const addSubject = () => {
    const name = prompt("Tên môn?");
    const code = prompt("Mã môn?");
    if (!name || !code) return;

    setSubjects([...subjects, {
      id: Date.now().toString(),
      name,
      code,
      credit: 3
    }]);
  };

  /* ADD QUESTION */
  const addQuestion = (values: any) => {
    const newQ: Question = {
      id: Date.now().toString(),
      subject: values.subject,
      content: values.content,
      level: values.level,
      category: values.category
    };

    setQuestions([...questions, newQ]);
    setModalOpen(false);
    form.resetFields();
  };

  /* GENERATE EXAM */
  const generateExam = () => {
    const easy = questions.filter(q => q.level === "Dễ").slice(0, 1);
    const hard = questions.filter(q => q.level === "Khó").slice(0, 1);

    if (easy.length === 0 || hard.length === 0) {
      message.error("Không đủ câu hỏi để tạo đề!");
      return;
    }

    const exam = [...easy, ...hard];
    localStorage.setItem("exam", JSON.stringify(exam));
    message.success("Tạo đề thành công!");
  };

  return (
    <Card title="📚 Ngân hàng câu hỏi">
      <Button onClick={addSubject}>+ Thêm môn</Button>

      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => setModalOpen(true)}
        style={{ marginLeft: 10 }}
      >
        Thêm câu hỏi
      </Button>

      <Button onClick={generateExam} style={{ marginLeft: 10 }}>
        Tạo đề
      </Button>

      <Table
        dataSource={questions}
        rowKey="id"
        style={{ marginTop: 20 }}
        columns={[
          { title: "Môn", dataIndex: "subject" },
          { title: "Nội dung", dataIndex: "content" },
          { title: "Độ khó", dataIndex: "level" },
          { title: "Khối", dataIndex: "category" }
        ]}
      />

      <Modal
        title="Thêm câu hỏi"
        visible={modalOpen}
        onOk={() => form.submit()}
        onCancel={() => setModalOpen(false)}
      >
        <Form form={form} onFinish={addQuestion}>
          <Form.Item name="subject" label="Môn">
            <Select>
              {subjects.map(s => (
                <Option key={s.id} value={s.name}>{s.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="content" label="Nội dung">
            <Input />
          </Form.Item>

          <Form.Item name="level" label="Độ khó">
            <Select>
              <Option value="Dễ">Dễ</Option>
              <Option value="Trung bình">Trung bình</Option>
              <Option value="Khó">Khó</Option>
              <Option value="Rất khó">Rất khó</Option>
            </Select>
          </Form.Item>

          <Form.Item name="category" label="Khối kiến thức">
            <Select>
              <Option value="Tổng quan">Tổng quan</Option>
              <Option value="Chuyên sâu">Chuyên sâu</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

/* ====================== MAIN ====================== */

const TH02: React.FC = () => {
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
            { key: "question", icon: <DatabaseOutlined />, label: "Bài 2 - Câu hỏi" }
          ]}
        />
      </Sider>

      <Layout>
        <Header style={{ background: "#fff", fontWeight: "bold", paddingLeft: 20 }}>
          TH02 - Bài thực hành 02
        </Header>

        <Content style={{ margin: 24 }}>
          {page === "game" && <OanTuTi />}
          {page === "question" && <QuestionManager />}
        </Content>
      </Layout>
    </Layout>
  );
};

export default TH02;
