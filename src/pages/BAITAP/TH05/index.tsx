import React, { useEffect, useState } from "react";
import {
  Layout, Menu, Table, Button, Modal, Form, Input,
  Select, Tag, message, Card, Row, Col
} from "antd";
import {
  TeamOutlined, UserOutlined, BarChartOutlined
} from "@ant-design/icons";
import "antd/dist/antd.css";

const { Header, Content, Sider } = Layout;
const { Option } = Select;

/* ================= TYPES ================= */
interface Club {
  id: string;
  name: string;
  leader: string;
  active: boolean;
}

interface Application {
  id: string;
  name: string;
  email: string;
  clubId: string;
  status: "pending" | "approved" | "rejected";
  note?: string;
}

/* ================= STORAGE ================= */
const load = (k: string) => JSON.parse(localStorage.getItem(k) || "[]");
const save = (k: string, v: any) => localStorage.setItem(k, JSON.stringify(v));

/* ================= COMPONENT ================= */
const TH05: React.FC = () => {
  const [page, setPage] = useState("club");

  const [clubs, setClubs] = useState<Club[]>([]);
  const [apps, setApps] = useState<Application[]>([]);

  const [modal, setModal] = useState(false);
  const [form] = Form.useForm();

  // ✅ FIX LỖI Ở ĐÂY
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  useEffect(() => {
    setClubs(load("clubs"));
    setApps(load("apps"));
  }, []);

  useEffect(() => save("clubs", clubs), [clubs]);
  useEffect(() => save("apps", apps), [apps]);

  /* ================= ADD CLUB ================= */
  const addClub = (v: any) => {
    setClubs([...clubs, { ...v, id: Date.now().toString(), active: true }]);
    setModal(false);
    form.resetFields();
  };

  /* ================= ADD APPLICATION ================= */
  const addApp = (v: any) => {
    setApps([
      ...apps,
      {
        ...v,
        id: Date.now().toString(),
        status: "pending"
      }
    ]);
    setModal(false);
    form.resetFields();
  };

  /* ================= APPROVE / REJECT ================= */
  const approveSelected = () => {
    setApps(apps.map(a =>
      selectedRowKeys.includes(a.id) ? { ...a, status: "approved" } : a
    ));
    message.success("Đã duyệt");
  };

  const rejectSelected = () => {
    const reason = prompt("Lý do từ chối?");
    if (!reason) return;

    setApps(apps.map(a =>
      selectedRowKeys.includes(a.id)
        ? { ...a, status: "rejected", note: reason }
        : a
    ));
  };

  /* ================= COUNT ================= */
  const pending = apps.filter(a => a.status === "pending").length;
  const approved = apps.filter(a => a.status === "approved").length;
  const rejected = apps.filter(a => a.status === "rejected").length;

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider theme="dark">
        <Menu
          selectedKeys={[page]}
          onClick={(e) => setPage(e.key)}
          items={[
            { key: "club", icon: <TeamOutlined />, label: "CLB" },
            { key: "app", icon: <UserOutlined />, label: "Đăng ký" },
            { key: "report", icon: <BarChartOutlined />, label: "Thống kê" }
          ]}
        />
      </Sider>

      <Layout>
        <Header style={{ background: "#fff", paddingLeft: 20 }}>
          TH05 - Quản lý CLB
        </Header>

        <Content style={{ margin: 24 }}>

          {/* CLUB */}
          {page === "club" && (
            <Card title="Danh sách CLB">
              <Button onClick={() => setModal(true)}>+ Thêm CLB</Button>

              <Table
                dataSource={clubs}
                rowKey="id"
                style={{ marginTop: 20 }}
                columns={[
                  { title: "Tên", dataIndex: "name" },
                  { title: "Chủ nhiệm", dataIndex: "leader" },
                  {
                    title: "Hoạt động",
                    render: (r) => (
                      <Tag color={r.active ? "green" : "red"}>
                        {r.active ? "Có" : "Không"}
                      </Tag>
                    )
                  }
                ]}
              />
            </Card>
          )}

          {/* APPLICATION */}
          {page === "app" && (
            <Card title="Đơn đăng ký">
              <Button onClick={() => setModal(true)}>+ Thêm đơn</Button>

              <Button onClick={approveSelected} style={{ marginLeft: 10 }}>
                Duyệt ({selectedRowKeys.length})
              </Button>

              <Button danger onClick={rejectSelected} style={{ marginLeft: 10 }}>
                Từ chối
              </Button>

              <Table
                // ✅ FIX CHUẨN Ở ĐÂY
                rowSelection={{
                  selectedRowKeys,
                  onChange: (keys) => setSelectedRowKeys(keys),
                }}
                dataSource={apps}
                rowKey="id"
                style={{ marginTop: 20 }}
                columns={[
                  { title: "Tên", dataIndex: "name" },
                  { title: "Email", dataIndex: "email" },
                  {
                    title: "CLB",
                    render: (r) => clubs.find(c => c.id === r.clubId)?.name
                  },
                  {
                    title: "Trạng thái",
                    render: (r) => (
                      <Tag
                        color={
                          r.status === "approved"
                            ? "green"
                            : r.status === "rejected"
                            ? "red"
                            : "gold"
                        }
                      >
                        {r.status}
                      </Tag>
                    )
                  }
                ]}
              />
            </Card>
          )}

          {/* REPORT */}
          {page === "report" && (
            <>
              <Row gutter={16}>
                <Col span={8}><Card>CLB: {clubs.length}</Card></Col>
                <Col span={8}><Card>Pending: {pending}</Card></Col>
                <Col span={8}><Card>Approved: {approved}</Card></Col>
              </Row>

              <Card style={{ marginTop: 20 }}>
                <p>Rejected: {rejected}</p>
              </Card>
            </>
          )}

        </Content>
      </Layout>

      {/* MODAL */}
      <Modal
        visible={modal}
        onOk={() => form.submit()}
        onCancel={() => setModal(false)}
      >
        {page === "club" && (
          <Form form={form} onFinish={addClub}>
            <Form.Item name="name" label="Tên CLB" rules={[{ required: true }]}>
              <Input />
            </Form.Item>

            <Form.Item name="leader" label="Chủ nhiệm">
              <Input />
            </Form.Item>
          </Form>
        )}

        {page === "app" && (
          <Form form={form} onFinish={addApp}>
            <Form.Item name="name" label="Họ tên" rules={[{ required: true }]}>
              <Input />
            </Form.Item>

            <Form.Item name="email" label="Email">
              <Input />
            </Form.Item>

            <Form.Item name="clubId" label="CLB">
              <Select>
                {clubs.map(c => (
                  <Option key={c.id} value={c.id}>{c.name}</Option>
                ))}
              </Select>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </Layout>
  );
};

export default TH05;
