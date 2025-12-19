<template>
  <div class="upload-view">
    <el-card class="upload-card">
      <template #header>
        <div class="card-header">
          <span>上传您的项目</span>
        </div>
      </template>
      <div class="upload-content">
        <el-upload
          class="upload-area"
          drag
          action=""
          :auto-upload="false"
          :show-file-list="false"
          :on-change="handleFileChange"
          :directory="true"
          multiple
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">
            将文件夹拖到此处，或<em>点击选择</em>
          </div>
          <template #tip>
            <div class="el-upload__tip text-center">
              支持 JavaScript/TypeScript 和 Java 项目，可选择整个文件夹
            </div>
          </template>
        </el-upload>
        <div v-if="selectedFiles.length > 0" class="selected-files">
          <h3>已选择的文件 ({{ selectedFiles.length }})</h3>
          <el-scrollbar max-height="200px">
            <div v-for="(file, index) in selectedFiles" :key="index" class="file-item">
              <el-icon><Document /></el-icon>
              <span>{{ file.name }}</span>
            </div>
          </el-scrollbar>
        </div>
        <el-button
          type="primary"
          size="large"
          class="analyze-button"
          :disabled="selectedFiles.length === 0"
          @click="startAnalysis"
        >
          <el-icon><DataAnalysis /></el-icon>
          开始分析
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled, Document, DataAnalysis } from '@element-plus/icons-vue'
import { useAnalysisStore } from '../store/analysisStore'

const selectedFiles = ref([])
const store = useAnalysisStore()

const handleFileChange = (file) => {
  if (file.raw) {
    selectedFiles.value = [file.raw]
  } else if (file.files && file.files.length > 0) {
    selectedFiles.value = Array.from(file.files)
  }
  ElMessage.success(`已选择 ${selectedFiles.value.length} 个文件`)
}

const startAnalysis = () => {
  if (selectedFiles.value.length === 0) {
    ElMessage.warning('请先选择文件')
    return
  }
  
  // 确保所有项都是 Blob 对象
  const validFiles = selectedFiles.value.filter(file => file instanceof Blob)
  
  if (validFiles.length !== selectedFiles.value.length) {
    ElMessage.error('发现无效文件，请重新选择')
    return
  }
  
  store.setFiles(validFiles)
  store.analyzeProject()
  ElMessage.success('分析开始')
}
</script>

<style scoped>
.upload-view {
  padding: 20px;
}

.upload-card {
  max-width: 800px;
  margin: 0 auto;
}

.upload-content {
  text-align: center;
}

.upload-area {
  margin-bottom: 20px;
}

.selected-files {
  margin: 20px 0;
  text-align: left;
}

.file-item {
  display: flex;
  align-items: center;
  margin: 5px 0;
  padding: 5px;
  background-color: #f0f2f5;
  border-radius: 4px;
}

.file-item span {
  margin-left: 10px;
}

.analyze-button {
  margin-top: 20px;
}
</style>