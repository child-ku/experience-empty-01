# 智能书签管理工具

一个完全在浏览器端运行的智能书签管理工具，支持多源导入、智能组织和本地存储。

## ✨ 功能特性

### 📥 多源书签导入
- **浏览器书签导入**：支持 Chrome/Firefox/Edge 导出的 HTML 书签文件
- **手动添加**：单个书签手动录入（URL、标题、标签、描述）
- **批量导入**：支持 CSV 和 JSON 文件批量导入

### 🤖 智能书签组织
- **自动分类**：基于网页内容和标题自动分类
- **智能标签生成**：自动提取关键词作为标签
- **重复检测**：识别并合并重复的书签

### 💾 存储
- 所有数据安全存储在用户本地浏览器的 localStorage 中
- 无需服务器，完全离线可用

## 🚀 快速开始

### 环境要求
- Node.js 16+ 
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 即可使用应用。

### 构建生产版本

```bash
npm run build
```

构建后的文件将输出到 `dist` 目录，您可以将其部署到任何静态文件服务器。

## 📁 项目结构

```
.
├── index.html              # HTML 入口文件
├── package.json            # 项目配置和依赖
├── vite.config.js          # Vite 配置
└── src/
    ├── main.js            # Vue 应用入口
    ├── App.vue            # 根组件
    └── components/        # 组件目录
        ├── BookmarkList.vue       # 书签列表组件
        ├── ImportBookmarks.vue    # 导入书签组件
        ├── AddBookmark.vue        # 添加书签组件
        ├── SmartManager.vue       # 智能管理组件
        └── EditBookmarkForm.vue   # 编辑书签表单组件
```

## 📝 使用说明

### 导入浏览器书签
1. 在浏览器中导出书签为 HTML 文件
2. 在应用的「导入书签」标签页选择该文件
3. 系统将自动解析并导入所有书签

### 批量导入
- **CSV 格式**：
  ```csv
title,url,tags,description,category
书签标题,https://example.com,标签1;标签2,描述,分类
  ```

- **JSON 格式**：
  ```json
  [
    {
      "title": "书签标题",
      "url": "https://example.com",
      "tags": ["标签1", "标签2"],
      "description": "描述",
      "category": "分类"
    }
  ]
  ```

### 智能管理
- **自动分类**：点击「开始分类」按钮，系统将基于书签信息自动分类
- **智能标签**：点击「生成标签」按钮，系统将自动提取关键词作为标签
- **重复检测**：点击「检测重复」按钮，系统将识别重复的书签

## 🛠️ 技术栈

- **前端框架**：Vue 3
- **构建工具**：Vite
- **UI 组件库**：Ant Design Vue
- **存储**：localStorage API
- **语言**：JavaScript

## 📄 许可证

MIT License
