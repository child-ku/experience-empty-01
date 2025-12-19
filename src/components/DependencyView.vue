<template>
  <div class="dependency-view">
    <el-card class="dependency-card">
      <template #header>
        <div class="card-header">
          <span>依赖关系可视化</span>
        </div>
      </template>
      <div class="dependency-content">
        <div class="controls">
          <el-select v-model="selectedLanguage" placeholder="选择语言">
            <el-option label="所有语言" value="all" />
            <el-option label="JavaScript/TypeScript" value="js" />
            <el-option label="Java" value="java" />
          </el-select>
          <el-button type="primary" @click="refreshGraph">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
        <div id="dependencyGraph" class="graph-container"></div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import { useAnalysisStore } from '../store/analysisStore'

const selectedLanguage = ref('all')
const store = useAnalysisStore()

const refreshGraph = () => {
  console.log('Refreshing dependency graph for:', selectedLanguage.value)
}

onMounted(() => {
  console.log('DependencyView mounted')
})
</script>

<style scoped>
.dependency-view {
  padding: 20px;
}

.dependency-card {
  max-width: 1200px;
  margin: 0 auto;
}

.dependency-content {
  margin-top: 20px;
}

.controls {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
  align-items: center;
}

.graph-container {
  width: 100%;
  height: 600px;
  background-color: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
}
</style>