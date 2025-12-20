<template>
  <div class="app-container">
    <!-- Header -->
    <header class="app-header">
      <h1>🎯 交互式前端学习平台</h1>
      <div class="header-actions">
        <button @click="formatCode" class="btn btn-primary">
          <span class="icon">✨</span> 格式化代码
        </button>
        <button @click="showAddFileModal = true" class="btn btn-secondary">
          <span class="icon">📄</span> 添加文件
        </button>
        <button @click="handleRunCode" class="btn btn-success">
          <span class="icon">▶️</span> 运行代码
        </button>
      </div>
    </header>

    <!-- Add File Modal -->
    <div v-if="showAddFileModal" class="modal-overlay" @click="showAddFileModal = false">
      <div class="modal-content" @click.stop>
        <h3>选择文件类型</h3>
        <div class="file-type-options">
          <button v-for="type in fileTypes" :key="type.value" @click="addFileWithType(type.value)" class="file-type-btn">
            <span class="type-icon">{{ getFileIcon(type.value) }}</span>
            <span>{{ type.label }}</span>
          </button>
        </div>
      </div>
    </div>

    <div class="main-content">
      <!-- Left Panel: File Explorer and Editor -->
      <div class="left-panel">
        <!-- File Explorer -->
        <div class="file-explorer">
          <h3>📁 文件列表</h3>
          <div class="file-list">
            <div
              v-for="file in files"
              :key="file.id"
              class="file-item"
              :class="{ active: currentFileId === file.id }"
              @click="selectFile(file.id)"
            >
              <span class="file-icon">{{ getFileIcon(file.type) }}</span>
              <span class="file-name">{{ file.name }}</span>
              <button class="delete-btn" @click.stop="deleteFile(file.id)">
                🗑️
              </button>
            </div>
          </div>
        </div>

        <!-- Monaco Editor -->
        <div class="editor-container">
          <div class="editor-header">
            <span class="file-name">{{ currentFile?.name || '未选择文件' }}</span>
          </div>
          <div ref="editorRef" class="editor"></div>
        </div>
      </div>

      <!-- Right Panel: Preview and Console -->
      <div class="right-panel">
        <!-- Preview Window -->
        <div class="preview-panel">
          <div class="preview-header">
            <h3>👁️ 实时预览</h3>
          </div>
          <iframe
            ref="previewRef"
            class="preview-iframe"
            sandbox="allow-scripts allow-same-origin"
          ></iframe>
        </div>

        <!-- Console Panel -->
        <div class="console-panel">
          <div class="console-header">
            <h3>💻 控制台</h3>
            <button @click="clearConsole" class="btn btn-small">清空</button>
          </div>
          <div class="console-content" ref="consoleRef">
            <div v-for="(log, index) in consoleLogs" :key="index" class="console-log">
              <span class="log-type">{{ log.type }}:</span>
              <span class="log-message">{{ log.message }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import * as monaco from 'monaco-editor'
import loader from '@monaco-editor/loader'
import prettier from 'prettier'
import parserHtml from 'prettier/parser-html'
import parserBabel from 'prettier/parser-babel'
import parserCss from 'prettier/parser-postcss'
import { runCode } from './utils/codeRunner'

// State
const files = ref([
  {
    id: 1,
    name: 'index.html',
    type: 'html',
    content: '<!DOCTYPE html>\n<html>\n<head>\n  <title>My App</title>\n</head>\n<body>\n  <h1>Hello World!</h1>\n  <div id="app"></div>\n</body>\n</html>'
  },
  {
    id: 2,
    name: 'style.css',
    type: 'css',
    content: 'h1 { color: #42b983; font-size: 24px; }\nbody { background-color: #f0f0f0; }'
  },
  {
    id: 3,
    name: 'script.js',
    type: 'javascript',
    content: 'console.log("Hello from JavaScript!");\n\n// DOM manipulation\ndocument.addEventListener("DOMContentLoaded", () => {\n  console.log("Page loaded successfully");\n});'
  }
])

const currentFileId = ref(1)
const editorRef = ref(null)
const previewRef = ref(null)
const consoleRef = ref(null)
const consoleLogs = ref([])
const showAddFileModal = ref(false)
const fileTypes = ref([
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'vue', label: 'Vue' },
  { value: 'react', label: 'React' }
])
let editor = null

// Computed
const currentFile = computed(() => {
  return files.value.find(f => f.id === currentFileId.value)
})

// Methods
const getFileIcon = (type) => {
  const icons = {
    html: '🌐',
    css: '🎨',
    javascript: '📜',
    vue: '🟢',
    react: '⚛️'
  }
  return icons[type] || '📄'
}

const selectFile = (fileId) => {
  currentFileId.value = fileId
  const file = files.value.find(f => f.id === fileId)
  if (editor && file) {
    editor.setValue(file.content)
    monaco.editor.setModelLanguage(editor.getModel(), getMonacoLanguage(file.type))
  }
}

const getMonacoLanguage = (type) => {
  const mapping = {
    html: 'html',
    css: 'css',
    javascript: 'javascript',
    vue: 'html',
    react: 'javascript'
  }
  return mapping[type] || 'text'
}

const addFileWithType = (type) => {
  const newFile = {
    id: Date.now(),
    name: `new-file.${type === 'javascript' ? 'js' : type === 'vue' ? 'vue' : type === 'react' ? 'jsx' : type}`,
    type: type,
    content: ''
  }
  files.value.push(newFile)
  selectFile(newFile.id)
  showAddFileModal.value = false
}

const deleteFile = (fileId) => {
  if (files.value.length <= 1) {
    consoleLogs.value.push({ type: 'error', message: '至少需要保留一个文件' })
    return
  }
  const index = files.value.findIndex(f => f.id === fileId)
  if (index !== -1) {
    files.value.splice(index, 1)
    if (currentFileId.value === fileId) {
      selectFile(files.value[0].id)
    }
  }
}

const formatCode = () => {
  if (!currentFile.value) return
  
  try {
    const options = {
      parser: currentFile.value.type === 'html' ? 'html' :
              currentFile.value.type === 'css' ? 'css' :
              'babel',
      plugins: [
        parserHtml,
        parserBabel,
        parserCss
      ]
    }
    
    const formatted = prettier.format(currentFile.value.content, options)
    currentFile.value.content = formatted
    if (editor) {
      editor.setValue(formatted)
    }
    consoleLogs.value.push({ type: 'info', message: '代码格式化完成' })
  } catch (error) {
    consoleLogs.value.push({ type: 'error', message: '格式化失败: ' + error.message })
  }
}

const handleRunCode = () => {
  runCode(files, previewRef, consoleLogs)
}

const clearConsole = () => {
  consoleLogs.value = []
}

const logToConsole = (message, type = 'log') => {
  consoleLogs.value.push({ type, message })
}

// Lifecycle
onMounted(async () => {
  const monacoInstance = await loader.init()
  
  editor = monacoInstance.editor.create(editorRef.value, {
    value: currentFile.value?.content || '',
    language: 'html',
    theme: 'vs-dark',
    minimap: { enabled: true },
    fontSize: 14,
    lineNumbers: 'on',
    roundedSelection: false,
    scrollBeyondLastLine: false,
    automaticLayout: true
  })
  
  editor.onDidChangeModelContent(() => {
    if (currentFile.value) {
      currentFile.value.content = editor.getValue()
    }
  })
  
  handleRunCode()
})
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #1e1e1e;
  color: #fff;
}

.app-header {
  height: 60px;
  background-color: #252526;
  border-bottom: 1px solid #3e3e42;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.app-header h1 {
  font-size: 20px;
  font-weight: 600;
  color: #42b983;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.btn {
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
}

.btn-primary {
  background-color: #42b983;
  color: white;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-success {
  background-color: #28a745;
  color: white;
}

.btn-small {
  padding: 4px 8px;
  font-size: 12px;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.left-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #3e3e42;
}

.file-explorer {
  height: 200px;
  background-color: #252526;
  border-bottom: 1px solid #3e3e42;
  padding: 10px;
}

.file-explorer h3 {
  margin-bottom: 10px;
  font-size: 14px;
  color: #ccc;
}

.file-list {
  overflow-y: auto;
  max-height: calc(100% - 30px);
}

.file-item {
  display: flex;
  align-items: center;
  padding: 8px;
  margin-bottom: 2px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.file-item:hover {
  background-color: #2d2d30;
}

.file-item.active {
  background-color: #094771;
}

.file-icon {
  margin-right: 8px;
}

.file-name {
  flex: 1;
  font-size: 13px;
}

.delete-btn {
  background: none;
  color: #ff6b6b;
  font-size: 12px;
  padding: 2px;
  opacity: 0.7;
}

.delete-btn:hover {
  opacity: 1;
}

.editor-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.editor-header {
  height: 30px;
  background-color: #252526;
  border-bottom: 1px solid #3e3e42;
  display: flex;
  align-items: center;
  padding: 0 10px;
  font-size: 13px;
  color: #ccc;
}

.editor {
  flex: 1;
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.preview-panel {
  flex: 1;
  border-bottom: 1px solid #3e3e42;
}

.preview-header {
  height: 30px;
  background-color: #252526;
  border-bottom: 1px solid #3e3e42;
  display: flex;
  align-items: center;
  padding: 0 10px;
  font-size: 13px;
  color: #ccc;
}

.preview-iframe {
  width: 100%;
  height: calc(100% - 30px);
  border: none;
  background-color: white;
}

.console-panel {
  height: 200px;
  background-color: #1e1e1e;
  display: flex;
  flex-direction: column;
}

.console-header {
  height: 30px;
  background-color: #252526;
  border-bottom: 1px solid #3e3e42;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 10px;
  font-size: 13px;
  color: #ccc;
}

.console-content {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 12px;
}

.console-log {
  margin-bottom: 5px;
  padding: 2px 0;
}

.log-type {
  font-weight: bold;
  margin-right: 5px;
}

.log-type:contains('info') {
  color: #42b983;
}

.log-type:contains('error') {
  color: #ff6b6b;
}

.log-type:contains('log') {
  color: #6c757d;
}
/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: #252526;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  min-width: 300px;
}

.modal-content h3 {
  margin-bottom: 15px;
  color: #fff;
}

.file-type-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.file-type-btn {
  background-color: #3e3e42;
  color: #fff;
  border: 1px solid #555;
  padding: 10px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  transition: background-color 0.2s;
}

.file-type-btn:hover {
  background-color: #4e4e52;
}

.type-icon {
  font-size: 24px;
}
</style>