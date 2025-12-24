export class FileSystemUtils {
  constructor() {
    this.supportedExtensions = {
      javascript: ['.js', '.jsx', '.mjs'],
      typescript: ['.ts', '.tsx', '.mts'],
      java: ['.java']
    }
  }

  async selectFolder() {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input')
      input.type = 'file'
      input.webkitdirectory = true
      input.directory = true
      input.multiple = false

      input.addEventListener('change', (e) => {
        const files = e.target.files
        if (files && files.length > 0) {
          resolve(files)
        } else {
          reject(new Error('No folder selected'))
        }
      })

      input.addEventListener('cancel', () => {
        reject(new Error('Folder selection canceled'))
      })

      input.click()
    })
  }

  async readFolder(files, language, maxDepth = 3, includeTests = false, includeNodeModules = false) {
    const fileContents = []
    const extensions = this.supportedExtensions[language] || []

    for (const file of files) {
      const path = file.webkitRelativePath
      
      // 检查文件扩展名
      const ext = this.getFileExtension(path)
      if (!extensions.includes(ext)) {
        continue
      }

      // 检查文件深度
      const depth = path.split('/').length - 1
      if (depth > maxDepth) {
        continue
      }

      // 检查是否包含测试文件
      if (!includeTests && (path.includes('test') || path.includes('spec'))) {
        continue
      }

      // 检查是否包含node_modules
      if (!includeNodeModules && path.includes('node_modules')) {
        continue
      }

      // 读取文件内容
      const content = await this.readFile(file)
      fileContents.push({
        path: path,
        name: this.getFileName(path),
        extension: ext,
        content: content,
        language: language
      })
    }

    return fileContents
  }

  async readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        resolve(e.target.result)
      }
      reader.onerror = (error) => {
        reject(new Error(`Error reading file: ${error.message}`))
      }
      reader.readAsText(file)
    })
  }

  getFileName(filePath) {
    const parts = filePath.split('/')
    return parts[parts.length - 1]
  }

  getFileExtension(filePath) {
    const parts = filePath.split('.')
    return parts.length > 1 ? '.' + parts[parts.length - 1] : ''
  }

  detectLanguage(filePath) {
    const extension = this.getFileExtension(filePath).toLowerCase()
    
    if (['.js', '.jsx', '.mjs'].includes(extension)) {
      return 'javascript'
    } else if (['.ts', '.tsx', '.mts'].includes(extension)) {
      return 'typescript'
    } else if (['.java'].includes(extension)) {
      return 'java'
    } else {
      return 'unknown'
    }
  }

  async getProjectStats(files) {
    const stats = {
      totalFiles: 0,
      totalLines: 0,
      languages: {}
    }

    stats.totalFiles = files.length

    for (const file of files) {
      const content = await this.readFile(file)
      const lines = content.split('\n').length
      stats.totalLines += lines

      const language = this.detectLanguage(file.webkitRelativePath)
      if (language !== 'unknown') {
        stats.languages[language] = (stats.languages[language] || 0) + 1
      }
    }

    return stats
  }
}
