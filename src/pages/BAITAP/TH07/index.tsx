import React, { useState, useEffect } from 'react';
import {
  Layout, Menu, Card, Pagination, Tag, Input, Button, Table, Form,
  Modal, Popconfirm, Select, Divider, Avatar, Typography, Row, Col,
  Badge, Descriptions, message
} from 'antd';
import {
  HomeOutlined, UserOutlined, EditOutlined, TagOutlined,
  SearchOutlined, PlusOutlined, EyeOutlined
} from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Header, Sider, Content } = Layout;
const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  cover: string;
  tags: string[];
  status: 'draft' | 'published';
  createdAt: string;
  views: number;
  author: string;
}

interface TagItem {
  id: number;
  name: string;
}

const TH07: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [tags, setTags] = useState<TagItem[]>([]);
  const [currentPage, setCurrentPage] = useState<'home' | 'detail' | 'about' | 'manage-posts' | 'manage-tags'>('home');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTagFilter, setSelectedTagFilter] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isTagModalOpen, setIsTagModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editingTag, setEditingTag] = useState<TagItem | null>(null);
  const [form] = Form.useForm();
  const [tagForm] = Form.useForm();

  // Load data từ localStorage
  useEffect(() => {
    const savedPosts = localStorage.getItem('blog_posts');
    const savedTags = localStorage.getItem('blog_tags');

    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    } else {
      const initialPosts: Post[] = [
        {
          id: 1,
          title: "Học React trong 30 ngày",
          slug: "hoc-react-trong-30-ngay",
          content: "# React là gì?\n\nReact là thư viện JavaScript phổ biến nhất để xây dựng giao diện người dùng.\n\n## Lý do nên học\n- Component-based\n- Virtual DOM\n- Hooks siêu mạnh",
          cover: "https://picsum.photos/id/1015/800/400",
          tags: ["React", "Frontend"],
          status: "published",
          createdAt: "2026-04-15",
          views: 1243,
          author: "Lê Viết"
        },
        {
          id: 2,
          title: "Xây dựng Blog cá nhân với Ant Design",
          slug: "xay-dung-blog-ca-nhan",
          content: "# Bài thực hành TH07\n\nHôm nay mình đã hoàn thành blog cá nhân theo yêu cầu của thầy.",
          cover: "https://picsum.photos/id/201/800/400",
          tags: ["AntD", "UmiJS"],
          status: "published",
          createdAt: "2026-04-18",
          views: 856,
          author: "Lê Viết"
        },
        {
          id: 3,
          title: "TypeScript nâng cao",
          slug: "typescript-nang-cao",
          content: "TypeScript giúp code an toàn và dễ maintain hơn rất nhiều.",
          cover: "https://picsum.photos/id/301/800/400",
          tags: ["TypeScript"],
          status: "draft",
          createdAt: "2026-04-20",
          views: 234,
          author: "Lê Viết"
        }
      ];
      setPosts(initialPosts);
      localStorage.setItem('blog_posts', JSON.stringify(initialPosts));
    }

    if (savedTags) {
      setTags(JSON.parse(savedTags));
    } else {
      const initialTags: TagItem[] = [
        { id: 1, name: "React" },
        { id: 2, name: "AntD" },
        { id: 3, name: "Frontend" },
        { id: 4, name: "TypeScript" }
      ];
      setTags(initialTags);
      localStorage.setItem('blog_tags', JSON.stringify(initialTags));
    }
  }, []);

  const saveData = (newPosts: Post[], newTags?: TagItem[]) => {
    setPosts(newPosts);
    localStorage.setItem('blog_posts', JSON.stringify(newPosts));
    if (newTags) {
      setTags(newTags);
      localStorage.setItem('blog_tags', JSON.stringify(newTags));
    }
  };

  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const filteredPosts = posts
    .filter(p => p.status === 'published')
    .filter(p => !debouncedSearch || p.title.toLowerCase().includes(debouncedSearch.toLowerCase()))
    .filter(p => !selectedTagFilter || p.tags.includes(selectedTagFilter));

  const paginatedPosts = filteredPosts.slice((page - 1) * 9, page * 9);

  const allTags = [...new Set(posts.flatMap(p => p.tags))];

  const handleViewPost = (post: Post) => {
    const updatedPosts = posts.map(p =>
      p.id === post.id ? { ...p, views: p.views + 1 } : p
    );
    saveData(updatedPosts);
    setSelectedPost({ ...post, views: post.views + 1 });
    setCurrentPage('detail');
  };

  const handleAddEditPost = (values: any) => {
    if (editingPost) {
      const updatedPosts = posts.map(p =>
        p.id === editingPost.id ? { ...p, ...values, tags: values.tags || [] } : p
      );
      saveData(updatedPosts);
      message.success('Cập nhật bài viết thành công');
    } else {
      const newPost: Post = {
        id: Date.now(),
        ...values,
        tags: values.tags || [],
        createdAt: dayjs().format('YYYY-MM-DD'),
        views: 0,
        author: "Lê Viết"
      };
      saveData([...posts, newPost]);
      message.success('Thêm bài viết thành công');
    }
    setIsPostModalOpen(false);
    form.resetFields();
    setEditingPost(null);
  };

  const handleDeletePost = (id: number) => {
    const updatedPosts = posts.filter(p => p.id !== id);
    saveData(updatedPosts);
    message.success('Xóa bài viết thành công');
  };

  const handleAddEditTag = (values: { name: string }) => {
    if (editingTag) {
      const updatedTags = tags.map(t => t.id === editingTag.id ? { ...t, name: values.name } : t);
      saveData(posts, updatedTags);
      message.success('Cập nhật tag thành công');
    } else {
      const newTag: TagItem = { id: Date.now(), name: values.name };
      saveData(posts, [...tags, newTag]);
      message.success('Thêm tag thành công');
    }
    setIsTagModalOpen(false);
    setEditingTag(null);
    tagForm.resetFields();
  };

  const handleDeleteTag = (id: number) => {
    const updatedTags = tags.filter(t => t.id !== id);
    saveData(posts, updatedTags);
    message.success('Xóa tag thành công');
  };

  const relatedPosts = selectedPost
    ? posts.filter(p => p.id !== selectedPost.id && p.tags.some(tag => selectedPost.tags.includes(tag))).slice(0, 3)
    : [];

  const columns: ColumnsType<Post> = [
    { title: 'Tiêu đề', dataIndex: 'title', key: 'title' },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => <Tag color={s === 'published' ? 'green' : 'orange'}>{s === 'published' ? 'Đã đăng' : 'Nháp'}</Tag>
    },
    {
      title: 'Thẻ',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => tags.map(t => <Tag key={t}>{t}</Tag>)
    },
    { title: 'Lượt xem', dataIndex: 'views', key: 'views', render: (v: number) => <Badge count={v} color="#1890ff" /> },
    { title: 'Ngày tạo', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <>
          <Button type="link" onClick={() => { setEditingPost(record); form.setFieldsValue(record); setIsPostModalOpen(true); }}>Sửa</Button>
          <Popconfirm title="Xóa bài viết?" onConfirm={() => handleDeletePost(record.id)}>
            <Button type="link" danger>Xóa</Button>
          </Popconfirm>
        </>
      )
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={250} theme="light">
        <div style={{ padding: '20px', textAlign: 'center', borderBottom: '1px solid #f0f0f0' }}>
          <Avatar size={64} src="https://picsum.photos/id/64/128/128" />
          <Title level={4} style={{ margin: '10px 0 0' }}>Lê Viết</Title>
          <Text type="secondary">Blog cá nhân</Text>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[currentPage]}
          onClick={({ key }) => setCurrentPage(key as any)}
          items={[
            { key: 'home', icon: <HomeOutlined />, label: 'Trang chủ' },
            { key: 'about', icon: <UserOutlined />, label: 'Giới thiệu' },
            { key: 'manage-posts', icon: <EditOutlined />, label: 'Quản lý bài viết' },
            { key: 'manage-tags', icon: <TagOutlined />, label: 'Quản lý thẻ' },
          ]}
        />
      </Sider>

      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <Title level={3} style={{ margin: 0, color: '#1890ff' }}>Blog Cá Nhân - TH07</Title>
          {currentPage === 'home' && (
            <Input
              placeholder="Tìm kiếm bài viết..."
              prefix={<SearchOutlined />}
              style={{ width: 300, marginLeft: 'auto' }}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              allowClear
            />
          )}
        </Header>

        <Content style={{ margin: '24px 16px', padding: 24, background: '#fff', borderRadius: 8 }}>
          {/* TRANG CHỦ */}
          {currentPage === 'home' && (
            <>
              <div style={{ marginBottom: 24 }}>
                <Text strong>Filter theo tag: </Text>
                {allTags.map(tag => (
                  <Tag
                    key={tag}
                    color={selectedTagFilter === tag ? 'blue' : 'default'}
                    style={{ cursor: 'pointer', margin: '4px' }}
                    onClick={() => setSelectedTagFilter(selectedTagFilter === tag ? null : tag)}
                  >
                    {tag}
                  </Tag>
                ))}
                {selectedTagFilter && <Button size="small" onClick={() => setSelectedTagFilter(null)} style={{ marginLeft: 8 }}>Xóa filter</Button>}
              </div>

              <Row gutter={[16, 16]}>
                {paginatedPosts.map(post => (
                  <Col span={8} key={post.id}>
                    <Card
                      hoverable
                      cover={<img alt={post.title} src={post.cover} style={{ height: 180, objectFit: 'cover' }} />}
                      onClick={() => handleViewPost(post)}
                    >
                      <Card.Meta
                        title={post.title}
                        description={
                          <>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {dayjs(post.createdAt).format('DD/MM/YYYY')} • {post.author}
                            </Text>
                            <Paragraph ellipsis={{ rows: 2 }} style={{ marginTop: 8 }}>
                              {post.content.substring(0, 120)}...
                            </Paragraph>
                            <div>{post.tags.map(t => <Tag key={t}>{t}</Tag>)}</div>
                          </>
                        }
                      />
                    </Card>
                  </Col>
                ))}
              </Row>

              <Pagination
                current={page}
                total={filteredPosts.length}
                pageSize={9}
                onChange={setPage}
                style={{ marginTop: 24, textAlign: 'center' }}
              />
            </>
          )}

          {/* CHI TIẾT BÀI VIẾT */}
          {currentPage === 'detail' && selectedPost && (
            <div>
              <Button onClick={() => { setCurrentPage('home'); setSelectedPost(null); }} style={{ marginBottom: 16 }}>
                ← Quay lại danh sách
              </Button>

              <Card
                cover={<img alt={selectedPost.title} src={selectedPost.cover} style={{ height: 400, objectFit: 'cover' }} />}
              >
                <Title level={2}>{selectedPost.title}</Title>
                <div style={{ marginBottom: 24 }}>
                  <Text type="secondary">{dayjs(selectedPost.createdAt).format('DD/MM/YYYY')} • {selectedPost.author}</Text>
                  <div style={{ float: 'right' }}>
                    <EyeOutlined /> <Text strong>{selectedPost.views}</Text> lượt xem
                  </div>
                </div>

                <div style={{ marginBottom: 24 }}>
                  {selectedPost.tags.map(t => <Tag key={t} color="blue">{t}</Tag>)}
                </div>

                <ReactMarkdown remarkPlugins={[remarkGfm]}>{selectedPost.content}</ReactMarkdown>

                <Divider />

                <Title level={4}>Bài viết liên quan</Title>
                <Row gutter={16}>
                  {relatedPosts.map(p => (
                    <Col span={8} key={p.id}>
                      <Card hoverable onClick={() => handleViewPost(p)}>
                        <Card.Meta title={p.title} description={p.content.substring(0, 80) + '...'} />
                      </Card>
                    </Col>
                  ))}
                </Row>
              </Card>
            </div>
          )}

          {/* TRANG GIỚI THIỆU */}
          {currentPage === 'about' && (
            <Card>
              <Row>
                <Col span={8} style={{ textAlign: 'center' }}>
                  <Avatar size={200} src="https://picsum.photos/id/64/300/300" />
                </Col>
                <Col span={16}>
                  <Title level={2}>Lê Viết - 18.Lê Viết</Title>
                  <Paragraph>
                    Sinh viên PTIT - Hà Nội. Đam mê lập trình web với React, Ant Design và UmiJS.
                  </Paragraph>
                  <Descriptions column={1}>
                    <Descriptions.Item label="Kỹ năng">React, TypeScript, Ant Design, Tailwind, Node.js</Descriptions.Item>
                    <Descriptions.Item label="Mạng xã hội">
                      GitHub | Facebook | LinkedIn
                    </Descriptions.Item>
                  </Descriptions>
                </Col>
              </Row>
            </Card>
          )}

          {/* QUẢN LÝ BÀI VIẾT */}
          {currentPage === 'manage-posts' && (
            <>
              <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                <Input placeholder="Tìm theo tiêu đề" style={{ width: 300 }} prefix={<SearchOutlined />} />
                <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingPost(null); form.resetFields(); setIsPostModalOpen(true); }}>
                  Thêm bài viết mới
                </Button>
              </div>

              <Table columns={columns} dataSource={posts} rowKey="id" />

              <Modal
                title={editingPost ? 'Sửa bài viết' : 'Thêm bài viết mới'}
                visible={isPostModalOpen}
                onCancel={() => { setIsPostModalOpen(false); setEditingPost(null); }}
                onOk={() => form.submit()}
                width={800}
              >
                <Form form={form} onFinish={handleAddEditPost} layout="vertical">
                  <Form.Item name="title" label="Tiêu đề" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item name="slug" label="Slug" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item name="cover" label="URL ảnh đại diện">
                    <Input />
                  </Form.Item>
                  <Form.Item name="tags" label="Thẻ">
                    <Select mode="tags" style={{ width: '100%' }} placeholder="Nhập tag">
                      {tags.map(t => <Option key={t.name}>{t.name}</Option>)}
                    </Select>
                  </Form.Item>
                  <Form.Item name="status" label="Trạng thái" initialValue="published">
                    <Select>
                      <Option value="published">Đã đăng</Option>
                      <Option value="draft">Nháp</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item name="content" label="Nội dung (Markdown)" rules={[{ required: true }]}>
                    <Input.TextArea rows={12} />
                  </Form.Item>
                </Form>
              </Modal>
            </>
          )}

          {/* QUẢN LÝ THẺ */}
          {currentPage === 'manage-tags' && (
            <>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingTag(null); tagForm.resetFields(); setIsTagModalOpen(true); }} style={{ marginBottom: 16 }}>
                Thêm thẻ mới
              </Button>

              <Table
                rowKey="id"
                dataSource={tags}
                columns={[
                  { title: 'Tên thẻ', dataIndex: 'name', key: 'name' },
                  {
                    title: 'Số bài viết',
                    key: 'count',
                    render: (_, record) => posts.filter(p => p.tags.includes(record.name)).length
                  },
                  {
                    title: 'Hành động',
                    key: 'action',
                    render: (_, record) => (
                      <>
                        <Button type="link" onClick={() => { setEditingTag(record); tagForm.setFieldsValue({ name: record.name }); setIsTagModalOpen(true); }}>Sửa</Button>
                        <Popconfirm title="Xóa thẻ?" onConfirm={() => handleDeleteTag(record.id)}>
                          <Button type="link" danger>Xóa</Button>
                        </Popconfirm>
                      </>
                    )
                  }
                ]}
              />

              <Modal
                title={editingTag ? 'Sửa thẻ' : 'Thêm thẻ mới'}
                visible={isTagModalOpen}
                onCancel={() => { setIsTagModalOpen(false); setEditingTag(null); }}
                onOk={() => tagForm.submit()}
              >
                <Form form={tagForm} onFinish={handleAddEditTag}>
                  <Form.Item name="name" label="Tên thẻ" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                </Form>
              </Modal>
            </>
          )}
        </Content>
      </Layout>
    </Layout>
  );
};

export default TH07;
