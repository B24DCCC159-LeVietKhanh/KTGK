import React, { useEffect, useState } from "react";
import {
  Layout, Menu, Card, Row, Col, Button, Select,
  InputNumber, Tag, Modal, Form, Input, Alert
} from "antd";
import {
  HomeOutlined, CalendarOutlined, SettingOutlined
} from "@ant-design/icons";
import "antd/dist/antd.css";

const { Header, Content, Sider } = Layout;
const { Option } = Select;

/* ================= TYPES ================= */
interface Destination {
  id: string;
  name: string;
  type: "biển" | "núi" | "thành phố";
  price: number;
  rating: number;
}

interface PlanItem {
  id: string;
  destinationId: string;
}

/* ================= STORAGE ================= */
const load = (k: string) => JSON.parse(localStorage.getItem(k) || "[]");
const save = (k: string, v: any) => localStorage.setItem(k, JSON.stringify(v));

/* ================= COMPONENT ================= */
const TH06: React.FC = () => {
  const [page, setPage] = useState("home");

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [plans, setPlans] = useState<PlanItem[]>([]);

  const [filterType, setFilterType] = useState<string>("all");
  const [budgetLimit, setBudgetLimit] = useState<number>(5000);

  const [modal, setModal] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    setDestinations(load("destinations"));
    setPlans(load("plans"));
  }, []);

  useEffect(() => save("destinations", destinations), [destinations]);
  useEffect(() => save("plans", plans), [plans]);

  /* ================= FILTER ================= */
  const filtered = destinations.filter(d =>
    filterType === "all" ? true : d.type === filterType
  );

  /* ================= PLAN ================= */
  const addToPlan = (id: string) => {
    setPlans([...plans, { id: Date.now().toString(), destinationId: id }]);
  };

  const removePlan = (id: string) => {
    setPlans(plans.filter(p => p.id !== id));
  };

  const totalCost = plans.reduce((sum, p) => {
    const d = destinations.find(d => d.id === p.destinationId);
    return sum + (d?.price || 0);
  }, 0);

  /* ================= ADMIN ================= */
  const addDestination = (v: any) => {
    setDestinations([
      ...destinations,
      { ...v, id: Date.now().toString() }
    ]);
    setModal(false);
    form.resetFields();
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider>
        <Menu
          selectedKeys={[page]}
          onClick={(e) => setPage(e.key)}
          items={[
            { key: "home", icon: <HomeOutlined />, label: "Khám phá" },
            { key: "plan", icon: <CalendarOutlined />, label: "Lịch trình" },
            { key: "admin", icon: <SettingOutlined />, label: "Admin" }
          ]}
        />
      </Sider>

      <Layout>
        <Header style={{ background: "#fff", paddingLeft: 20 }}>
          TH06 - Travel Planner
        </Header>

        <Content style={{ margin: 24 }}>

          {/* ================= HOME ================= */}
          {page === "home" && (
            <>
              <Select
                value={filterType}
                onChange={setFilterType}
                style={{ width: 200, marginBottom: 20 }}
              >
                <Option value="all">Tất cả</Option>
                <Option value="biển">Biển</Option>
                <Option value="núi">Núi</Option>
                <Option value="thành phố">Thành phố</Option>
              </Select>

              <Row gutter={[16, 16]}>
                {filtered.map(d => (
                  <Col xs={24} sm={12} md={8} key={d.id}>
                    <Card
                      title={d.name}
                      extra={<Tag>{d.type}</Tag>}
                    >
                      <p>💰 {d.price}</p>
                      <p>⭐ {d.rating}</p>
                      <Button type="primary" onClick={() => addToPlan(d.id)}>
                        Thêm vào lịch
                      </Button>
                    </Card>
                  </Col>
                ))}
              </Row>
            </>
          )}

          {/* ================= PLAN ================= */}
          {page === "plan" && (
            <>
              <InputNumber
                value={budgetLimit}
                onChange={(v) => setBudgetLimit(v || 0)}
                addonBefore="Ngân sách"
                style={{ marginBottom: 20 }}
              />

              {totalCost > budgetLimit && (
                <Alert type="error" message="Vượt ngân sách!" />
              )}

              <Row gutter={16}>
                {plans.map(p => {
                  const d = destinations.find(x => x.id === p.destinationId);
                  return (
                    <Col span={8} key={p.id}>
                      <Card title={d?.name}>
                        <p>{d?.price}</p>
                        <Button danger onClick={() => removePlan(p.id)}>
                          Xóa
                        </Button>
                      </Card>
                    </Col>
                  );
                })}
              </Row>

              <Card style={{ marginTop: 20 }}>
                Tổng chi phí: {totalCost}
              </Card>
            </>
          )}

          {/* ================= ADMIN ================= */}
          {page === "admin" && (
            <>
              <Button onClick={() => setModal(true)}>+ Thêm điểm đến</Button>

              <Row gutter={16} style={{ marginTop: 20 }}>
                {destinations.map(d => (
                  <Col span={6} key={d.id}>
                    <Card title={d.name}>
                      <p>{d.type}</p>
                      <p>{d.price}</p>
                    </Card>
                  </Col>
                ))}
              </Row>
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
        <Form form={form} onFinish={addDestination}>
          <Form.Item name="name" label="Tên">
            <Input />
          </Form.Item>

          <Form.Item name="type" label="Loại">
            <Select>
              <Option value="biển">Biển</Option>
              <Option value="núi">Núi</Option>
              <Option value="thành phố">Thành phố</Option>
            </Select>
          </Form.Item>

          <Form.Item name="price" label="Chi phí">
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item name="rating" label="Rating">
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default TH06;
