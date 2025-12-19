<template>
  <div class="analysis-result">
    <a-card title="分析摘要" :bordered="false" class="summary-card">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-statistic
            title="总文件数"
            :value="analysisData.summary.totalFiles"
            value-style="color: #3f8600"
          />
        </a-col>
        <a-col :span="6">
          <a-statistic
            title="问题总数"
            :value="analysisData.summary.totalIssues"
            value-style="color: #cf1322"
          />
        </a-col>
        <a-col :span="6">
          <a-statistic
            title="严重问题"
            :value="analysisData.summary.criticalIssues"
            value-style="color: #fa541c"
          />
        </a-col>
        <a-col :span="6">
          <a-statistic
            title="警告问题"
            :value="analysisData.summary.warningIssues"
            value-style="color: #faad14"
          />
        </a-col>
      </a-row>
      <a-divider />
      <a-row :gutter="16">
        <a-col :span="12">
          <a-statistic
            title="平均圈复杂度"
            :value="analysisData.summary.avgCyclomatic"
            suffix="分"
            value-style="color: #1890ff"
          />
        </a-col>
        <a-col :span="12">
          <a-statistic
            title="平均认知复杂度"
            :value="analysisData.summary.avgCognitive"
            suffix="分"
            value-style="color: #722ed1"
          />
        </a-col>
      </a-row>
    </a-card>

    <a-card title="文件分析详情" :bordered="false" class="detail-card" style="margin-top: 20px">
      <a-tabs v-model:activeKey="activeFile" type="card">
        <a-tab-pane
          v-for="(file, index) in analysisData.files"
          :key="file.fileName"
          :tab="file.fileName"
        >
          <div class="file-analysis">
            <h3>复杂度分析</h3>
            <a-descriptions :column="3" bordered size="small">
              <a-descriptions-item label="圈复杂度">
                <span :class="getComplexityClass(file.complexity.cyclomatic)">
                  {{ file.complexity.cyclomatic }}
                </span>
              </a-descriptions-item>
              <a-descriptions-item label="认知复杂度">
                <span :class="getComplexityClass(file.complexity.cognitive)">
                  {{ file.complexity.cognitive }}
                </span>
              </a-descriptions-item>
              <a-descriptions-item label="Halstead 难度">
                {{ file.complexity.halstead.difficulty.toFixed(2) }}
              </a-descriptions-item>
              <a-descriptions-item label="Halstead 体积">
                {{ file.complexity.halstead.volume.toFixed(2) }}
              </a-descriptions-item>
              <a-descriptions-item label="Halstead 工作量">
                {{ file.complexity.halstead.effort.toFixed(2) }}
              </a-descriptions-item>
            </a-descriptions>

            <h3 style="margin-top: 20px">发现的问题 ({{ file.issues.length }})</h3>
            <a-list
              v-if="file.issues.length > 0"
              :data-source="file.issues"
              bordered
            >
              <template #renderItem="{ item }">
                <a-list-item>
                  <template #extra>
                    <a-tag
                      :color="getSeverityColor(item.severity)"
                    >
                      {{ getSeverityText(item.severity) }}
                    </a-tag>
                  </template>
                  <a-list-item-meta>
                    <template #title>
                      {{ item.message }}
                    </template>
                    <template #description>
                      <span v-if="item.line > 0">第 {{ item.line }} 行</span>
                      <span v-else>文件级问题</span>
                    </template>
                  </a-list-item-meta>
                </a-list-item>
              </template>
            </a-list>
            <div v-else class="no-issues">
              <a-empty description="未发现问题" />
            </div>
          </div>
        </a-tab-pane>
      </a-tabs>
    </a-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  analysisData: {
    type: Object,
    required: true
  }
})

const activeFile = ref('')

const getComplexityClass = (value) => {
  if (value < 10) return 'low-complexity'
  if (value < 20) return 'medium-complexity'
  return 'high-complexity'
}

const getSeverityColor = (severity) => {
  const colors = {
    critical: 'red',
    warning: 'orange',
    info: 'blue'
  }
  return colors[severity] || 'default'
}

const getSeverityText = (severity) => {
  const texts = {
    critical: '严重',
    warning: '警告',
    info: '信息'
  }
  return texts[severity] || severity
}
</script>

<style scoped>
.analysis-result {
  padding: 2rem 0;
}

.summary-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.detail-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.file-analysis {
  padding: 1rem 0;
}

.file-analysis h3 {
  margin-bottom: 1rem;
  font-size: 1.2rem;
  font-weight: 600;
}

.low-complexity {
  color: #52c41a;
  font-weight: bold;
}

.medium-complexity {
  color: #faad14;
  font-weight: bold;
}

.high-complexity {
  color: #ff4d4f;
  font-weight: bold;
}

.no-issues {
  text-align: center;
  padding: 2rem;
}
</style>
