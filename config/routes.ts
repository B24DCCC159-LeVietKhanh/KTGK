export default [
  {
    path: '/user',
    layout: false,
    routes: [
      {
        path: '/user/login',
        layout: false,
        name: 'login',
        component: './user/Login',
      },
      {
        path: '/user',
        redirect: '/user/login',
      },
    ],
  },

  ///////////////////////////////////
  // DEFAULT MENU
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: './TrangChu',
    icon: 'HomeOutlined',
  },
  {
    path: '/gioi-thieu',
    name: 'About',
    component: './TienIch/GioiThieu',
    hideInMenu: true,
  },
  {
    path: '/random-user',
    name: 'RandomUser',
    component: './RandomUser',
    icon: 'ArrowsAltOutlined',
  },
  {
    path: '/todo-list',
    name: 'TodoList',
    icon: 'OrderedListOutlined',
    component: './TodoList',
  },
  {
  path: '/TH01',
  name: 'TH01 - Bài thực hành 01',
  icon: 'GamepadOutlined',
  component: './BAITAP/TH01',
  },
  {
  path: '/TH02',
  name: 'TH02 - Bài thực hành 02',
  icon: 'DatabaseOutlined',
  component: './BAITAP/TH02',
},
{
  path: '/TH03',
  name: 'TH03 - Quản lý lịch hẹn',
  icon: 'CalendarOutlined',
  component: './BAITAP/TH03',
},
{
  path: '/TH04',
  name: 'TH04 - Văn bằng',
  icon: 'BookOutlined',
  component: './BAITAP/TH04',
},
{
  path: '/TH05',
  name: 'TH05 - Quản lý CLB',
  icon: 'TeamOutlined',
  component: './BAITAP/TH05',
},
{
  path: '/TH06',
  name: 'TH06 - Du lịch',
  icon: 'HomeOutlined',
  component: './BAITAP/TH06',
},
{
  path: '/KTGK',
  name: 'KTGK - Khóa học',
  icon: 'BookOutlined',
  component: './BAITAP/KTGK',
},
{
  path: '/TH07',
  name: 'TH07 - Blog',
  icon: 'FileTextOutlined',
  component: './BAITAP/TH07',
},
  {
  path: '/TH08',
  name: 'TH08 - Theo dõi sức khỏe',
  icon: 'HeartOutlined',
  component: './BAITAP/TH08',
  },
  {
  path: '/TH09',
  name: 'TH09 - Theo dõi công việc',
  icon: 'AppstoreOutlined',
  component: './BAITAP/TH09',
  },


  // DANH MUC HE THONG
  // {
  // 	name: 'DanhMuc',
  // 	path: '/danh-muc',
  // 	icon: 'copy',
  // 	routes: [
  // 		{
  // 			name: 'ChucVu',
  // 			path: 'chuc-vu',
  // 			component: './DanhMuc/ChucVu',
  // 		},
  // 	],
  // },

  {
    path: '/notification',
    routes: [
      {
        path: './subscribe',
        exact: true,
        component: './ThongBao/Subscribe',
      },
      {
        path: './check',
        exact: true,
        component: './ThongBao/Check',
      },
      {
        path: './',
        exact: true,
        component: './ThongBao/NotifOneSignal',
      },
    ],
    layout: false,
    hideInMenu: true,
  },
  {
    path: '/',
  },
  {
    path: '/403',
    component: './exception/403/403Page',
    layout: false,
  },
  {
    path: '/hold-on',
    component: './exception/DangCapNhat',
    layout: false,
  },
  {
    component: './exception/404',
  },
];
