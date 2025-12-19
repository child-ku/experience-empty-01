<template>
  <div class="upload-section">
    <a-card title="上传项目文件" :bordered="false" class="upload-card">
      <!-- 文件夹选择 -->
      <div class="folder-selector">
        <a-button type="default" size="large" @click="selectFolder">
          <FolderOpenOutlined /> 选择本地文件夹
        </a-button>
        <input
          ref="folderInput"
          type="file"
          webkitdirectory=""
          directory=""
          multiple
          style="display: none"
          @change="handleFolderSelect"
        />
        <span v-if="selectedFolder" class="folder-path">
          已选择: {{ selectedFolder }}
        </span>
      </div>

      <a-divider />

      <!-- 文件上传 -->
      <a-upload-dragger
        v-model:file-list="fileList"
        :multiple="true"
        :before-upload="beforeUpload"
        :custom-request="handleCustomUpload"
        accept=".js,.ts,.java"
      >
        <p class="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p class="ant-upload-text">点击或拖拽文件到此处上传</p>
        <p class="ant-upload-hint">
          支持 JavaScript (.js)、TypeScript (.ts) 和 Java (.java) 文件
        </p>
      </a-upload-dragger>

      <div class="upload-actions">
        <a-button type="primary" size="large" @click="startAnalysis" :disabled="(fileList.length === 0 && !selectedFiles.length)">
          <PlayCircleOutlined /> 开始分析
        </a-button>
        <a-button size="large" @click="clearFiles" :disabled="(fileList.length === 0 && !selectedFiles.length)">
          <DeleteOutlined /> 清空文件
        </a-button>
      </div>

      <div v-if="fileList.length > 0 || selectedFiles.length > 0" class="file-list-section">
        <h3>已选择文件 ({{ fileList.length + selectedFiles.length }})</h3>
        <a-list
          :data-source="allFiles"
          :locale="{ emptyText: '暂无文件' }"
        >
          <template #renderItem="{ item }">
            <a-list-item>
              <a-list-item-meta>
                <template #title>
                  <a>{{ item.name }}</a>
                </template>
                <template #description>
                  {{ item.size }} bytes
                </template>
              </a-list-item-meta>
              <a-popconfirm
                title="确定要删除吗?"
                @confirm="removeFile(item)"
              >
                <a-button type="text" danger size="small">
                  <DeleteOutlined />
                </a-button>
              </a-popconfirm>
            </a-list-item>
          </template>
        </a-list>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'
import {
  InboxOutlined,
  PlayCircleOutlined,
  DeleteOutlined,
  FolderOpenOutlined
} from '@ant-design/icons-vue'
import codeAnalyzer from '../utils/codeAnalyzer'

const emit = defineEmits(['analyze'])

const fileList = ref([])
const selectedFiles = ref([])
const selectedFolder = ref('')
const folderInput = ref(null)

const allFiles = computed(() => [
  ...fileList.value,
  ...selectedFiles.value
])

const beforeUpload = (file) => {
  const allowedExtensions = ['.js', '.ts', '.java']
  const extension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
  
  if (!allowedExtensions.includes(extension)) {
    message.error(`${file.name} 不是支持的文件类型`)
    return false
  }
  
  return false // 阻止自动上传，我们手动处理
}

const handleCustomUpload = (options) => {
  // 自定义上传处理
  const file = options.file
  fileList.value.push(file)
}

const selectFolder = () => {
  folderInput.value.click()
}

const handleFolderSelect = (event) => {
  const files = Array.from(event.target.files)
  if (files.length > 0) {
    selectedFiles.value = files
    selectedFolder.value = files[0].webkitRelativePath.split('/')[0] || '本地文件夹'
    message.success(`已选择 ${files.length} 个文件`)
  }
}

const startAnalysis = () => {
  const allFilesToAnalyze = [
    ...fileList.value.map(f => f.originFileObj || f),
    ...selectedFiles.value
  ]

  if (allFilesToAnalyze.length === 0) {
    message.warning('请先选择文件')
    return
  }

  const analysisPromises = allFilesToAnalyze.map(file => {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target.result
        const extension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
        let language = ''
        
        if (extension === '.js') language = 'javascript'
        if (extension === '.ts') language = 'typescript'
        if (extension === '.java') language = 'java'

        const result = codeAnalyzer.analyzeFile(content, file.name, language)
        resolve(result)
      }
      reader.onerror = (error) => {
        console.error('读取文件失败:', error)
        resolve(null)
      }
      reader.readAsText(file)
    })
  })

  Promise.all(analysisPromises).then(results => {
    const validResults = results.filter(r => r !== null)
    const analysisData = {
      files: validResults,
      summary: generateSummary(validResults)
    }
    emit('analyze', analysisData)
    message.success('代码分析完成')
  }).catch(error => {
    console.error('分析失败:', error)
    message.error('分析失败，请重试')
  })
}

const generateSummary = (results) => {
  const totalFiles = results.length
  let totalIssues = 0
  let criticalIssues = 0
  let warningIssues = 0
  let avgCyclomatic = 0
  let avgCognitive = 0

  results.forEach(result => {
    totalIssues += result.issues.length
    result.issues.forEach(issue => {
      if (issue.severity === 'critical') criticalIssues++
      if (issue.severity === 'warning') warningIssues++
    })
    avgCyclomatic += result.complexity.cyclomatic
    avgCognitive += result.complexity.cognitive
  })

  return {
    totalFiles,
    totalIssues,
    criticalIssues,
    warningIssues,
    avgCyclomatic: totalFiles > 0 ? (avgCyclomatic / totalFiles).toFixed(2) : 0,
    avgCognitive: totalFiles > 0 ? (avgCognitive / totalFiles).toFixed(2) : 0
  }
}

const clearFiles = () => {
  fileList.value = []
  selectedFiles.value = []
  selectedFolder.value = ''
  if (folderInput.value) {
    folderInput.value.value = ''
  }
  message.info('文件已清空')
}

const removeFile = (file) => {
  // 从 fileList 或 selectedFiles 中删除
  const indexInFileList = fileList.value.findIndex(f => f.uid === file.uid || f.name === file.name)
  if (indexInFileList > -1) {
    fileList.value.splice(indexInFileList, 1)
  } else {
    const indexInSelected = selectedFiles.value.findIndex(f => f.name === file.name)
    if (indexInSelected > -1) {
      selectedFiles.value.splice(indexInSelected, 1)
      if (selectedFiles.value.length === 0) {
        selectedFolder.value = ''
      }
    }
  }
  message.info('文件已删除')
}
</script>

<style scoped>
.upload-section {
  padding: 2rem 0;
}

.upload-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.upload-actions {
  margin-top: 2rem;
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.file-list-section {
  margin-top: 2rem;
}

.file-list-section h3 {
  margin-bottom: 1rem;
  font-size: 1.2rem;
  font-weight: 600;
}
</style>
