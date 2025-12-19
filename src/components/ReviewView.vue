<template>
  <div class="review-view">
    <el-card class="review-card">
      <template #header>
        <div class="card-header">
          <span>代码审查结果</span>
        </div>
      </template>
      <div class="review-content">
        <el-tabs v-model:active-name="activeTab" class="review-tabs">
          <el-tab-pane label="代码异味" name="smells">
            <el-table
              :data="codeSmells"
              border
              stripe
              style="width: 100%"
            >
              <el-table-column prop="file" label="文件" min-width="200" />
              <el-table-column prop="type" label="类型" min-width="120" />
              <el-table-column prop="severity" label="严重程度" min-width="100">
                <template #default="scope">
                  <el-tag
                    :type="getSeverityType(scope.row.severity)"
                  >
                    {{ scope.row.severity }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="描述" min-width="300" />
              <el-table-column prop="line" label="行号" min-width="80" />
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="潜在缺陷" name="defects">
            <el-table
              :data="defects"
              border
              stripe
              style="width: 100%"
            >
              <el-table-column prop="file" label="文件" min-width="200" />
              <el-table-column prop="type" label="类型" min-width="120" />
              <el-table-column prop="severity" label="严重程度" min-width="100">
                <template #default="scope">
                  <el-tag
                    :type="getSeverityType(scope.row.severity)"
                  >
                    {{ scope.row.severity }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="描述" min-width="300" />
              <el-table-column prop="line" label="行号" min-width="80" />
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="性能问题" name="performance">
            <el-table
              :data="performanceIssues"
              border
              stripe
              style="width: 100%"
            >
              <el-table-column prop="file" label="文件" min-width="200" />
              <el-table-column prop="type" label="类型" min-width="120" />
              <el-table-column prop="severity" label="严重程度" min-width="100">
                <template #default="scope">
                  <el-tag
                    :type="getSeverityType(scope.row.severity)"
                  >
                    {{ scope.row.severity }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="描述" min-width="300" />
              <el-table-column prop="line" label="行号" min-width="80" />
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAnalysisStore } from '../store/analysisStore'

const activeTab = ref('smells')
const store = useAnalysisStore()

const codeSmells = computed(() => store.analysisResults?.codeSmells || [])
const defects = computed(() => store.analysisResults?.defects || [])
const performanceIssues = computed(() => store.analysisResults?.performanceIssues || [])

const getSeverityType = (severity) => {
  const types = {
    '高': 'danger',
    '中': 'warning',
    '低': 'success'
  }
  return types[severity] || 'info'
}
</script>

<style scoped>
.review-view {
  padding: 20px;
}

.review-card {
  max-width: 1200px;
  margin: 0 auto;
}

.review-tabs {
  margin-top: 20px;
}
</style>