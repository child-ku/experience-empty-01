# 可视化在线表单设计与数据收集平台

一个基于 Vue 3 的企业级表单设计平台，支持快速创建各种类型的表单，包括调查问卷、报名表、反馈表等。

## 功能特性

### 🎨 表单设计器
- **可视化设计界面**：直观的拖拽式操作，轻松构建复杂表单
- **丰富的组件库**：包含文本输入、数字输入、单选/多选、下拉选择、日期选择、文件上传等基础和高级组件
- **实时预览**：中间画布区域提供表单实时预览
- **属性配置**：右侧面板支持组件属性的详细配置

### 📐 布局与样式
- **栅格布局系统**：支持响应式布局配置
- **主题样式**：内置多种配色方案，支持自定义颜色、字体、间距

### 💾 数据存储
- **前端测试模式**：所有数据存储在用户本地浏览器中（使用 localStorage）
- **联调模式**：预留 API 接口，方便与后端服务对接

## 技术栈

- **前端框架**：Vue 3 (Composition API)
- **构建工具**：Vite
- **拖拽库**：Sortable.js
- **日期处理**：Day.js

## 项目结构

```
form-designer-platform/
├── src/
│   ├── components/
│   │   ├── ComponentPanel.vue      # 左侧组件库
│   │   ├── CanvasArea.vue           # 中间画布区域
│   │   └── PropertyPanel.vue        # 右侧属性面板
│   ├── App.vue                       # 主应用组件
│   ├── main.js                       # 应用入口
│   └── style.css                     # 全局样式
├── index.html                        # HTML 入口
├── vite.config.js                   # Vite 配置
├── package.json                     # 项目依赖
└── README.md                        # 项目文档
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:3000 启动

### 3. 构建生产版本

```bash
npm run build
```

### 4. 预览生产构建

```bash
npm run preview
```

## 使用说明

### 创建表单

1. 在左侧组件库中选择需要的组件
2. 点击组件将其添加到中间画布
3. 在画布中拖拽组件调整位置
4. 选中组件后，在右侧属性面板中配置组件属性

### 保存表单

点击顶部导航栏的「保存项目」按钮，表单数据将保存到浏览器本地存储中。

### 预览表单

点击「预览表单」按钮，将在新窗口中打开表单预览页面。

### 新建项目

点击「新建项目」按钮，清空当前画布，开始创建新表单。

## API 对接说明

### 接口定义

以下是联调模式下需要对接的 API 接口：

#### 保存表单

```javascript
POST /api/forms
Content-Type: application/json

{
  "name": "表单名称",
  "components": [
    // 组件配置数组
  ]
}
```

#### 获取表单

```javascript
GET /api/forms/:id
```

#### 提交表单数据

```javascript
POST /api/forms/:id/submissions
Content-Type: application/json

{
  "data": {
    // 表单数据
  }
}
```

### 数据格式

表单组件配置数据格式示例：

```javascript
{
  "id": "component_1234567890",
  "type": "text",
  "label": "文本输入",
  "placeholder": "请输入文本",
  "defaultValue": "",
  "required": false,
  "width": "100%"
}
```

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 许可证

MIT License
