# 可视化数据报表生成平台

一个功能强大的可视化数据报表生成平台，允许用户通过拖拽方式创建自定义数据仪表盘，支持多种数据源连接。

## 主要功能

### 1. 多数据源支持
- **MySQL 数据库**：支持连接本地或远程 MySQL 数据库
- **Excel 文件**：支持上传和处理 .xlsx/.xls 格式的 Excel 文件
- **可视化配置**：提供直观的数据源配置界面
- **连接测试**：支持测试数据库连接是否正常
- **数据预览**：连接成功后可预览数据表结构和数据

### 2. 报表设计器
- **画布式编辑**：提供自由布局的画布，支持拖拽调整组件位置
- **组件库**：
  - **图表组件**：折线图、柱状图、饼图、仪表盘
  - **数据组件**：数据表格、文本组件
  - **筛选组件**：日期选择器、下拉筛选器、搜索框、数值范围选择器
- **属性配置**：可配置组件的位置、大小、数据源等属性
- **组件交互**：支持组件的拖拽、调整大小和删除

## 技术栈

### 前端
- **框架**：Vue 3
- **构建工具**：Vite
- **UI 组件库**：Element Plus
- **图表库**：ECharts
- **拖拽功能**：原生 JavaScript 拖拽实现
- **HTTP 客户端**：Axios

### 后端
- **框架**：Node.js + Express
- **数据库连接**：mysql2 (MySQL)
- **Excel 处理**：xlsx
- **文件上传**：multer
- **跨域处理**：cors

## 项目结构

```
.
├── backend/                 # 后端服务目录
│   ├── routes/             # API 路由
│   │   ├── dataSourceRoutes.js  # 数据源相关路由
│   │   └── queryRoutes.js        # 数据查询路由
│   ├── models/             # 数据模型
│   ├── utils/              # 工具函数
│   ├── middleware/         # 中间件
│   ├── package.json        # 后端依赖配置
│   └── server.js           # 后端服务入口
├── frontend/                # 前端应用目录
│   ├── src/                # 前端源码
│   │   ├── components/     # Vue 组件
│   │   │   ├── ChartComponent.vue     # 图表组件
│   │   │   ├── DataComponent.vue      # 数据组件
│   │   │   └── FilterComponent.vue    # 筛选组件
│   │   ├── views/          # 页面组件
│   │   │   ├── DataSourceConfig.vue   # 数据源配置页面
│   │   │   └── ReportDesigner.vue      # 报表设计器页面
│   │   ├── router/         # Vue Router 配置
│   │   ├── utils/          # 工具函数
│   │   ├── store/          # 状态管理
│   │   ├── main.js         # 前端应用入口
│   │   └── App.vue         # 根组件
│   ├── index.html          # HTML 模板
│   ├── vite.config.js      # Vite 配置
│   └── package.json        # 前端依赖配置
└── README.md                # 项目说明文档
```

## 快速开始

### 环境要求
- **Node.js**：版本 16.x 或更高
- **MySQL**：本地已安装并运行 MySQL 服务
  - 默认用户名：root
  - 默认密码：root

### 1. 安装依赖

#### 后端依赖
```bash
cd backend
npm install
```

#### 前端依赖
```bash
cd frontend
npm install
```

### 2. 启动服务

#### 启动后端服务
```bash
cd backend
npm run dev
```
后端服务将在 http://localhost:3001 启动

#### 启动前端服务
```bash
cd frontend
npm run dev
```
前端应用将在 http://localhost:3000 启动

### 3. 访问应用
在浏览器中打开 http://localhost:3000 即可访问可视化数据报表生成平台

## 使用指南

### 1. 配置数据源
1. 打开应用，默认进入数据源配置页面
2. 选择数据源类型（MySQL 或 Excel）
3. 填写相应的配置信息
4. 点击"测试连接"验证配置是否正确
5. 连接成功后，点击"加载数据表"查看可用的数据表
6. 点击数据表可预览数据内容

### 2. 创建报表
1. 配置好数据源后，点击顶部导航栏的"报表设计器"
2. 在左侧组件库中选择需要的组件
3. 点击组件将其添加到画布中
4. 在画布中拖拽调整组件的位置和大小
5. 在右侧属性配置面板中配置组件的数据源、样式等
6. 保存并预览报表

## 核心 API

### 数据源相关
- `POST /api/datasource/test-connection` - 测试数据源连接
- `POST /api/datasource/upload-excel` - 上传 Excel 文件
- `POST /api/datasource/get-tables` - 获取数据表列表
- `POST /api/datasource/get-columns` - 获取数据表字段信息

### 数据查询相关
- `POST /api/query/execute` - 执行数据查询
- `POST /api/query/preview` - 预览数据

## 开发注意事项

1. **跨域问题**：前端通过代理配置访问后端 API，代理地址为 http://localhost:3001
2. **文件上传**：Excel 文件上传后会临时保存在 `uploads/` 目录
3. **数据库连接**：MySQL 连接信息默认配置为 root/root，本地 3306 端口
4. **组件渲染**：图表组件使用 ECharts 库，需要在组件挂载后初始化

## 未来规划

- [ ] 支持更多数据源类型（如 PostgreSQL、MongoDB、CSV 等）
- [ ] 添加更多图表类型和自定义样式
- [ ] 支持报表模板保存和加载
- [ ] 添加用户权限管理
- [ ] 支持报表导出功能（PDF、图片等）
- [ ] 添加实时数据更新功能
- [ ] 支持多画布和页面布局
- [ ] 优化移动端适配

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request 来改进这个项目！