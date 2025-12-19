<template>
  <div class="analysis-view">
    <el-card class="analysis-card">
      <template #header>
        <div class="card-header">
          <span>代码分析结果</span>
        </div>
      </template>
      <div class="analysis-content">
        <div class="stats-grid">
          <el-statistic
            title="总文件数"
            :value="analysisData.totalFiles"
            class="stat-item"
          >
            <template #prefix>
              <el-icon><Files /></el-icon>
            </template>
          </el-statistic>
          <el-statistic
            title="平均圈复杂度"
            :value="analysisData.averageCyclomatic"
            :precision="2"
            class="stat-item"
          >
            <template #prefix>
              <el-icon><TrendCharts /></el-icon>
            </template>
          </el-statistic>
          <el-statistic
            title="代码异味数"
            :value="analysisData.codeSmells"
            class="stat-item"
          >
            <template #prefix>
              <el-icon><Warning /></el-icon>
            </template>
          </el-statistic>
          <el-statistic
            title="潜在缺陷数"
            :value="analysisData.defects"
            class="stat-item"
          >
            <template #prefix>
              <el-icon><Close /></el-icon>
            </template>
          </el-statistic>
        </div>
        <div class="charts-grid">
          <el-card class="chart-card">
            <template #header>
              <span>圈复杂度分布</span>
            </template>
            <div id="cyclomaticChart"></div>
          </el-card>
          <el-card class="chart-card">
            <template #header>
              <span>代码质量评分</span>
            </template>
            <div id="qualityChart"></div>
          </el-card>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Files, TrendCharts, Warning, Close } from '@element-plus/icons-vue'
import { useAnalysisStore } from '../store/analysisStore'

const store = useAnalysisStore()

const analysisData = computed(() => ({
  totalFiles: store.analysisResults?.totalFiles || 0,
  averageCyclomatic: store.analysisResults?.averageCyclomatic || 0,
  codeSmells: store.analysisResults?.codeSmells || 0,
  defects: store.analysisResults?.defects || 0
}))

onMounted(() => {
  // 这里可以初始化图表
  console.log('AnalysisView mounted')
})
</script>

<style scoped>
.analysis-view {
  padding: 20px;
}

.analysis-card {
  max-width: 1200px;
  margin: 0 auto;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
}

.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.chart-card {
  height: 400px;
}
</style>