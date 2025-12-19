<template>
  <div class="app-container">
    <header class="app-header">
      <h1>代码质量分析平台</h1>
      <p>多语言代码解析、复杂度分析与质量评估</p>
    </header>
    
    <div class="main-content">
      <a-tabs v-model:activeKey="activeTab" type="card">
        <a-tab-pane key="upload" tab="项目上传">
          <UploadSection @analyze="handleAnalyze" />
        </a-tab-pane>
        <a-tab-pane key="analysis" tab="分析结果">
          <AnalysisResult :analysisData="analysisData" v-if="analysisData" />
          <div v-else class="empty-state">请先上传项目进行分析</div>
        </a-tab-pane>
        <a-tab-pane key="visualization" tab="可视化">
          <Visualization :analysisData="analysisData" v-if="analysisData" />
          <div v-else class="empty-state">请先上传项目进行分析</div>
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import UploadSection from './components/UploadSection.vue'
import AnalysisResult from './components/AnalysisResult.vue'
import Visualization from './components/Visualization.vue'

const activeTab = ref('upload')
const analysisData = ref(null)

const handleAnalyze = (data) => {
  analysisData.value = data
  activeTab.value = 'analysis'
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: #f0f2f5;
}

.app-container {
  min-height: 100vh;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem 0;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.app-header h1 {
  font-size: 2.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.app-header p {
  font-size: 1.1rem;
  opacity: 0.9;
}

.main-content {
  max-width: 1400px;
  margin: 2rem auto;
  padding: 0 2rem;
}

.empty-state {
  text-align: center;
  padding: 4rem;
  color: #999;
  font-size: 1.1rem;
}
</style>
