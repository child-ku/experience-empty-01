# 代码质量分析平台

一个功能强大的多语言代码质量分析平台，支持 JavaScript/TypeScript 和 Java 代码的深度分析。

## 功能特性

### 📊 多语言代码解析
- **JavaScript/TypeScript**：完整的 AST 分析
- **Java**：基础代码解析支持
- **抽象语法树分析**：提取代码结构、依赖关系、调用链
- **依赖关系可视化**：模块/类之间的调用关系图

### 📈 代码复杂度计算
- **圈复杂度**：衡量代码分支复杂程度
- **认知复杂度**：衡量代码理解难度
- **Halstead 指标**：基于词汇的复杂度分析

### 🔍 代码审查引擎
- **代码异味检测**：长方法、大类、重复代码、过度嵌套等
- **潜在缺陷识别**：空指针风险、资源泄漏、并发问题
- **性能问题检测**：低效算法、冗余计算、内存泄漏

### 📁 项目测试
- 支持上传本地项目文件夹
- 批量分析多个文件
- 实时显示分析进度

## 技术栈

- **前端框架**：Vue 3
- **UI 组件库**：Element Plus
- **构建工具**：Vite
- **代码解析**：Babel Parser
- **图表可视化**：Chart.js

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 使用说明

1. **上传项目**：点击左侧菜单的 "项目上传"，选择您的代码文件
2. **开始分析**：点击 "开始分析" 按钮
3. **查看结果**：
   - 代码分析：查看复杂度统计和图表
   - 代码审查：查看代码异味、潜在缺陷和性能问题
   - 依赖关系：查看模块间的依赖关系图

## 项目结构

```
code-quality-analyzer/
├── src/
│   ├── components/          # Vue 组件
│   │   ├── UploadView.vue   # 文件上传组件
│   │   ├── AnalysisView.vue # 分析结果组件
│   │   ├── ReviewView.vue   # 代码审查组件
│   │   └── DependencyView.vue # 依赖关系组件
│   ├── store/              # 状态管理
│   │   └── analysisStore.js
│   ├── utils/              # 工具函数
│   │   ├── codeParser.js       # 代码解析
│   │   ├── complexityCalculator.js # 复杂度计算
│   │   └── codeReviewEngine.js # 代码审查引擎
│   ├── App.vue            # 根组件
│   └── main.js            # 入口文件
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

## 许可证

MIT
