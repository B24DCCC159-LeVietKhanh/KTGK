import React, { useEffect, useState } from "react";
import {
  Layout, Menu, Card, Button, Table, Modal,
  Form, Input, Select, DatePicker, message
} from "antd";
import "antd/dist/antd.css";

const { Header, Content, Sider } = Layout;
const { Option } = Select;

/* STORAGE */
const load = (k: string) => JSON.parse(localStorage.getItem(k) || "[]");
const save = (k: string, v: any) => localStorage.setItem(k, JSON.stringify(v));

/* TYPES */
interface Book { year: number; current: number; }
interface Decision { id: string; soQD: string; year: number; views: number; }
interface Field { id: string; name: string; type: string; }
interface Diploma {
  id: string;
  soVaoSo: number;
  soHieu: string;
  msv: string;
  name: string;
  dob: string;
  decisionId: string;
  extra: any;
}

const TH04: React.FC = () => {
  const [page, setPage] = useState("diploma");

  const [books, setBooks] = useState<Book[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [diplomas, setDiplomas] = useState<Diploma[]>([]);

  const [modal, setModal] = useState(false);
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();

  useEffect(() => {
    setBooks(load("books"));
    setDecisions(load("decisions"));
    setFields(load("fields"));
    setDiplomas(load("diplomas"));
  }, []);

  useEffect(() => save("books", books), [books]);
  useEffect(() => save("decisions", decisions), [decisions]);
  useEffect(() => save("fields", fields), [fields]);
  useEffect(() => save("diplomas", diplomas), [diplomas]);

  /* ADD FIELD */
  const addField = () => {
    const name = prompt("Tên field?");
    const type = prompt("string / number / date?");
    if (!name || !type) return;

    setFields([...fields, { id: Date.now().toString(), name, type }]);
  };

  /* ADD DECISION */
  const addDecision = () => {
    const soQD = prompt("Số quyết định?");
    if (!soQD) return;

    setDecisions([
      ...decisions,
      {
        id: Date.now().toString(),
        soQD,
        year: new Date().getFullYear(),
        views: 0
      }
    ]);
  };

  /* ADD DIPLOMA */
  const addDiploma = (v: any) => {
    const year = new Date().getFullYear();

    let book = books.find(b => b.year === year);
    if (!book) {
      book = { year, current: 1 };
      setBooks([...books, book]);
    }

    const newD: Diploma = {
      id: Date.now().toString(),
      soVaoSo: book.current,
      soHieu: v.soHieu,
      msv: v.msv,
      name: v.name,
      dob: v.dob.format("YYYY-MM-DD"),
      decisionId: v.decisionId,
      extra: {}
    };

    book.current += 1;
    setBooks([...books]);

    setDiplomas([...diplomas, newD]);
    setModal(false);
    form.resetFields();
  };

  /* SEARCH */
  const handleSearch = (v: any) => {
    const count = Object.values(v).filter(x => x).length;

    if (count < 2) {
      message.error("Phải nhập ít nhất 2 điều kiện!");
      return;
    }

    const result = diplomas.filter(d =>
      (!v.msv || d.msv.includes(v.msv)) &&
      (!v.name || d.name.includes(v.name)) &&
      (!v.soHieu || d.soHieu.includes(v.soHieu)) &&
      (!v.soVaoSo || d.soVaoSo == v.soVaoSo) &&
      (!v.dob || d.dob === v.dob.format("YYYY-MM-DD"))
    );

    result.forEach(r => {
      const dec = decisions.find(d => d.id === r.decisionId);
      if (dec) dec.views++;
    });

    setDecisions([...decisions]);
    message.success("Tìm thấy " + result.length + " kết quả");
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider theme="dark">
        <Menu
          selectedKeys={[page]}
          onClick={(e) => setPage(e.key)}
          items={[
            { key: "diploma", label: "Văn bằng" },
            { key: "config", label: "Cấu hình" },
            { key: "decision", label: "Quyết định" },
            { key: "search", label: "Tra cứu" }
          ]}
        />
      </Sider>

      <Layout>
        <Header style={{ background: "#fff", paddingLeft: 20 }}>
          TH04 - Quản lý văn bằng
        </Header>

        <Content style={{ margin: 24 }}>

          {/* DIPLOMA */}
          {page === "diploma" && (
            <Card title="Danh sách văn bằng">
              <Button onClick={() => setModal(true)}>+ Thêm</Button>

              <Table
                dataSource={diplomas}
                rowKey="id"
                style={{ marginTop: 20 }}
                columns={[
                  { title: "Số vào sổ", dataIndex: "soVaoSo" },
                  { title: "Số hiệu", dataIndex: "soHieu" },
                  { title: "MSV", dataIndex: "msv" },
                  { title: "Họ tên", dataIndex: "name" }
                ]}
              />
            </Card>
          )}

          {/* CONFIG */}
          {page === "config" && (
            <Card title="Cấu hình biểu mẫu">
              <Button onClick={addField}>+ Thêm field</Button>

              <Table
                dataSource={fields}
                rowKey="id"
                style={{ marginTop: 20 }}
                columns={[
                  { title: "Tên", dataIndex: "name" },
                  { title: "Kiểu", dataIndex: "type" }
                ]}
              />
            </Card>
          )}

          {/* DECISION */}
          {page === "decision" && (
            <Card title="Quyết định">
              <Button onClick={addDecision}>+ Thêm quyết định</Button>

              <Table
                dataSource={decisions}
                rowKey="id"
                style={{ marginTop: 20 }}
                columns={[
                  { title: "Số QĐ", dataIndex: "soQD" },
                  { title: "Năm", dataIndex: "year" },
                  { title: "Lượt tra cứu", dataIndex: "views" }
                ]}
              />
            </Card>
          )}

          {/* SEARCH */}
          {page === "search" && (
            <Card title="Tra cứu văn bằng">
              <Form form={searchForm} onFinish={handleSearch}>
                <Form.Item name="msv" label="MSV"><Input /></Form.Item>
                <Form.Item name="name" label="Họ tên"><Input /></Form.Item>
                <Form.Item name="soHieu" label="Số hiệu"><Input /></Form.Item>
                <Form.Item name="soVaoSo" label="Số vào sổ"><Input /></Form.Item>
                <Form.Item name="dob" label="Ngày sinh">
                  <DatePicker style={{ width: "100%" }} />
                </Form.Item>

                <Button htmlType="submit" type="primary">
                  Tìm kiếm
                </Button>
              </Form>
            </Card>
          )}

        </Content>
      </Layout>

      {/* MODAL */}
      <Modal
        visible={modal}
        onOk={() => form.submit()}
        onCancel={() => setModal(false)}
        title="Thêm văn bằng"
      >
        <Form form={form} onFinish={addDiploma}>
          <Form.Item name="soHieu" label="Số hiệu" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="msv" label="MSV" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="name" label="Họ tên" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="dob" label="Ngày sinh" rules={[{ required: true }]}>
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item name="decisionId" label="Quyết định" rules={[{ required: true }]}>
            <Select>
              {decisions.map(d => (
                <Option key={d.id} value={d.id}>{d.soQD}</Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default TH04;
