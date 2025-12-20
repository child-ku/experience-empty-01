import * as monaco from 'monaco-editor'
import prettier from 'prettier'
import parserHtml from 'prettier/parser-html'
import parserBabel from 'prettier/parser-babel'
import parserCss from 'prettier/parser-postcss'
import { updatePreview } from './utils.js'

class AppController {
  constructor() {
    this.files = [
      { id: 1, name: 'index.html', type: 'html', content: '<!DOCTYPE html>\n<html>\n<head>\n  <title>My App</title>\n</head>\n<body>\n  <h1>Hello, World!</h1>\n  <div id="app"></div>\n</body>\n</html>' },
      { id: 2, name: 'styles.css', type: 'css', content: 'body {\n  font-family: Arial, sans-serif;\n  background-color: #f0f0f0;\n  margin: 0;\n  padding: 20px;\n}\n\nh1 {\n  color: #333;\n}' },
      { id: 3, name: 'script.js', type: 'javascript', content: 'console.log("Hello from JavaScript!");\n\n// DOM manipulation\ndocument.addEventListener("DOMContentLoaded", () => {\n  console.log("Page loaded successfully");\n});' }
    ]
    this.currentFileId = 1
    this.consoleLogs = []
    this.editor = null
    this.previewIframe = null
  }

  initialize() {
    this.renderApp()
    this.initializeEditor()
    this.initializeEventListeners()
    this.updateFileList()
    this.updatePreview()
  }

  renderApp() {
    const app = document.getElementById('app')
    app.innerHTML = `
      <div class="app-container">
        <header class="toolbar">
          <div class="toolbar-left">
            <h1>📚 交互式前端学习平台</h1>
          </div>
          <div class="toolbar-right">
            <button class="btn btn-primary" id="formatBtn">
              <span class="icon">✨</span> 格式化代码
            </button>
            <button class="btn btn-secondary" id="addFileBtn">
              <span class="icon">➕</span> 新建文件
            </button>
            <button class="btn btn-success" id="runBtn">
              <span class="icon">▶️</span> 运行
            </button>
          </div>
        </header>

        <div class="main-content">
          <div class="left-panel">
            <div class="file-manager">
              <div class="panel-header">
                <span class="icon">📁</span> 文件管理
              </div>
              <div class="file-list" id="fileList"></div>
            </div>

            <div class="editor-container">
              <div class="panel-header">
                <span class="icon">✏️</span> 代码编辑器
              </div>
              <div id="editor"></div>
            </div>
          </div>

          <div class="right-panel">
            <div class="preview-container">
              <div class="panel-header">
                <span class="icon">👁️</span> 实时预览
              </div>
              <iframe
                id="previewIframe"
                class="preview-iframe"
                sandbox="allow-scripts allow-same-origin"
              ></iframe>
            </div>

            <div class="console-container">
              <div class="panel-header">
                <span class="icon">💻</span> 控制台
              </div>
              <div class="console-content" id="consoleContent"></div>
            </div>
          </div>
        </div>
      </div>
    `
  }

  initializeEditor() {
    const editorElement = document.getElementById('editor')
    this.editor = monaco.editor.create(editorElement, {
      value: this.files[0].content,
      language: 'html',
      theme: 'vs-dark',
      automaticLayout: true,
      minimap: { enabled: true },
      fontSize: 14,
      lineNumbers: 'on'
    })

    this.editor.onDidChangeModelContent(() => {
      const content = this.editor.getValue()
      const currentFile = this.files.find(f => f.id === this.currentFileId)
      if (currentFile) {
        currentFile.content = content
      }
      this.updatePreview()
      this.addConsoleLog('代码已更新', 'info')
    })

    this.previewIframe = document.getElementById('previewIframe')
  }

  initializeEventListeners() {
    document.getElementById('formatBtn').addEventListener('click', () => this.formatCode())
    document.getElementById('addFileBtn').addEventListener('click', () => this.addFile())
    document.getElementById('runBtn').addEventListener('click', () => this.runCode())
  }

  updateFileList() {
    const fileList = document.getElementById('fileList')
    fileList.innerHTML = this.files.map(file => `
      <div class="file-item ${file.id === this.currentFileId ? 'active' : ''}" data-file-id="${file.id}">
        <span class="file-icon">${this.getFileIcon(file.type)}</span>
        <span class="file-name">${file.name}</span>
        <button class="delete-btn" data-file-id="${file.id}">🗑️</button>
      </div>
    `).join('')

    fileList.addEventListener('click', (e) => {
      const fileItem = e.target.closest('.file-item')
      const deleteBtn = e.target.closest('.delete-btn')
      
      if (deleteBtn) {
        e.stopPropagation()
        this.deleteFile(parseInt(deleteBtn.dataset.fileId))
      } else if (fileItem) {
        this.selectFile(parseInt(fileItem.dataset.fileId))
      }
    })
  }

  getFileIcon(type) {
    const icons = {
      html: '🌐',
      css: '🎨',
      javascript: '📜',
      vue: '🟢',
      react: '⚛️'
    }
    return icons[type] || '📄'
  }

  selectFile(fileId) {
    this.currentFileId = fileId
    const file = this.files.find(f => f.id === fileId)
    if (this.editor && file) {
      this.editor.setValue(file.content)
      monaco.editor.setModelLanguage(this.editor.getModel(), this.getMonacoLanguage(file.type))
    }
    this.updateFileList()
  }

  getMonacoLanguage(type) {
    const map = {
      html: 'html',
      css: 'css',
      javascript: 'javascript',
      vue: 'html',
      react: 'javascript'
    }
    return map[type] || 'text'
  }

  addFile() {
    const name = prompt('请输入文件名（含扩展名）:')
    if (!name) return
    
    const type = this.getFileType(name)
    const newFile = {
      id: Date.now(),
      name,
      type,
      content: this.getDefaultContent(type)
    }
    this.files.push(newFile)
    this.updateFileList()
    this.selectFile(newFile.id)
  }

  getFileType(name) {
    if (name.endsWith('.html')) return 'html'
    if (name.endsWith('.css')) return 'css'
    if (name.endsWith('.js') || name.endsWith('.jsx')) return 'javascript'
    if (name.endsWith('.vue')) return 'vue'
    if (name.endsWith('.tsx')) return 'react'
    return 'text'
  }

  getDefaultContent(type) {
    const defaults = {
      html: '<!DOCTYPE html>\n<html>\n<head>\n  <title>New File</title>\n</head>\n<body>\n\n</body>\n</html>',
      css: '/* New CSS file */',
      javascript: '// New JavaScript file\nconsole.log("Hello World");',
      vue: '<template>\n  <div>\n    <!-- Vue Component -->\n  </div>\n</template>\n\n<script>\nexport default {\n  name: "NewComponent"\n}\n</script>\n\n<style scoped>\n\n</style>',
      react: 'import React from "react";\n\nfunction NewComponent() {\n  return (\n    <div>\n      {/* React Component */}\n    </div>\n  );\n}\n\nexport default NewComponent;'
    }
    return defaults[type] || ''
  }

  deleteFile(fileId) {
    if (this.files.length <= 1) {
      alert('至少需要保留一个文件!')
      return
    }
    const index = this.files.findIndex(f => f.id === fileId)
    if (index !== -1) {
      this.files.splice(index, 1)
      if (this.currentFileId === fileId) {
        this.selectFile(this.files[0].id)
      }
      this.updateFileList()
    }
  }

  formatCode() {
    const file = this.files.find(f => f.id === this.currentFileId)
    if (!file) return

    try {
      // 使用 Prettier 2.x API
      const formatted = prettier.format(file.content, {
        parser: this.getPrettierParser(file.type),
        semi: true,
        singleQuote: true,
        tabWidth: 2,
        plugins: [parserHtml, parserBabel, parserCss]
      })
      file.content = formatted
      if (this.editor) {
        this.editor.setValue(formatted)
      }
      this.addConsoleLog('代码格式化完成!', 'success')
    } catch (error) {
      this.addConsoleLog('格式化失败: ' + error.message, 'error')
    }
  }

  getPrettierParser(type) {
    const map = {
      html: 'html',
      css: 'css',
      javascript: 'babel',
      vue: 'html',
      react: 'babel'
    }
    return map[type] || 'babel'
  }

  runCode() {
    this.updatePreview()
    this.addConsoleLog('代码已运行!', 'success')
  }

  updatePreview() {
    updatePreview(this.files, this.previewIframe)
  }

  addConsoleLog(message, type = 'info') {
    const time = new Date().toLocaleTimeString()
    this.consoleLogs.push({ time, message, type })
    if (this.consoleLogs.length > 100) {
      this.consoleLogs.shift()
    }
    this.updateConsole()
  }

  updateConsole() {
    const consoleContent = document.getElementById('consoleContent')
    consoleContent.innerHTML = this.consoleLogs.map(log => `
      <div class="console-log">
        <span class="log-time">${log.time}</span>
        <span class="log-message">${log.message}</span>
      </div>
    `).join('')
  }
}

export default new AppController()