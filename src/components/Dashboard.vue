<template>
  <div class="dashboard">
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.totalFiles || 0 }}</div>
          <div class="stat-label">总文件数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📝</div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.totalLines || 0 }}</div>
          <div class="stat-label">总行数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🔍</div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.totalIssues || 0 }}</div>
          <div class="stat-label">问题总数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🎯</div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.maintainability || 0 }}%</div>
          <div class="stat-label">可维护性</div>
        </div>
      </div>
    </div>

    <div class="charts-grid">
      <div class="chart-card">
        <h3>问题类型分布</h3>
        <canvas ref="issuesChart"></canvas>
      </div>
      <div class="chart-card">
        <h3>文件大小分布</h3>
        <canvas ref="sizeChart"></canvas>
      </div>
    </div>

    <div class="issues-table">
      <h3>代码问题详情</h3>
      <table class="table">
        <thead>
          <tr>
            <th>类型</th>
            <th>严重程度</th>
            <th>文件</th>
            <th>行号</th>
            <th>描述</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="issue in issues" :key="issue.id">
            <td>
              <span :class="`issue-type ${issue.type}`">{{ issue.type }}</span>
            </td>
            <td>
              <span :class="`severity ${issue.severity}`">{{ issue.severity }}</span>
            </td>
            <td>{{ issue.file }}</td>
            <td>{{ issue.line }}</td>
            <td>{{ issue.message }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="dependency-visualization">
      <h3>依赖关系可视化</h3>
      <div class="graph-container">
        <div id="dependency-graph" style="width: 100%; height: 500px;"></div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { Chart, registerables } from 'chart.js'
import { Network } from 'vis-network'

Chart.register(...registerables)

export default {
  name: 'Dashboard',
  props: {
    analysisResults: {
      type: Object,
      default: () => ({})
    }
  },
  setup(props) {
    const stats = ref({
      totalFiles: 0,
      totalLines: 0,
      totalIssues: 0,
      maintainability: 0
    })
    const issues = ref([])
    const issuesChart = ref(null)
    const sizeChart = ref(null)

    const getIssueColor = (type) => {
      const colors = {
        code_smell: '#f6e58d',
        defect: '#eb4d4b',
        performance: '#686de0'
      }
      return colors[type] || '#95afc0'
    }

    const getSeverityColor = (severity) => {
      const colors = {
        high: '#eb4d4b',
        medium: '#f0932b',
        low: '#6ab04c'
      }
      return colors[severity] || '#95afc0'
    }

    const initCharts = () => {
      if (!props.analysisResults || !props.analysisResults.files) return

      const files = props.analysisResults.files
      const issuesByType = {
        code_smell: 0,
        defect: 0,
        performance: 0
      }

      const fileSizes = files.map(file => file.content.split('\n').length)

      files.forEach(file => {
        if (file.reviewResults && file.reviewResults.issues) {
          const issues = file.reviewResults.issues
          issuesByType.code_smell += issues.codeSmells.length
          issuesByType.defect += issues.defects.length
          issuesByType.performance += issues.performance.length
        }
      })

      if (issuesChart.value) {
        new Chart(issuesChart.value, {
          type: 'pie',
          data: {
            labels: ['代码异味', '潜在缺陷', '性能问题'],
            datasets: [{
              data: [issuesByType.code_smell, issuesByType.defect, issuesByType.performance],
              backgroundColor: ['#f6e58d', '#eb4d4b', '#686de0'],
              borderColor: '#ffffff',
              borderWidth: 2
            }]
          },
          options: {
            responsive: true,
            plugins: {
              legend: {
                position: 'bottom'
              }
            }
          }
        })
      }

      if (sizeChart.value) {
        new Chart(sizeChart.value, {
          type: 'bar',
          data: {
            labels: files.map(file => file.name),
            datasets: [{
              label: '文件大小（行数）',
              data: fileSizes,
              backgroundColor: 'rgba(102, 126, 234, 0.6)',
              borderColor: '#667eea',
              borderWidth: 1
            }]
          },
          options: {
            responsive: true,
            scales: {
              y: {
                beginAtZero: true
              }
            },
            plugins: {
              legend: {
                display: false
              }
            }
          }
        })
      }
    }

    const initDependencyGraph = () => {
      if (!props.analysisResults || !props.analysisResults.dependencyGraph) return

      const graphData = props.analysisResults.dependencyGraph
      const container = document.getElementById('dependency-graph')
      
      if (container && graphData) {
        const network = new Network(container, graphData, {
          nodes: {
            shape: 'box',
            size: 20,
            borderWidth: 2,
            font: {
              size: 14
            }
          },
          edges: {
            width: 2,
            smooth: {
              enabled: true,
              type: 'cubicBezier'
            }
          },
          physics: {
            enabled: true,
            barnesHut: {
              gravitationalConstant: -80000,
              centralGravity: 0.3,
              springLength: 250,
              springConstant: 0.04
            }
          }
        })
      }
    }

    onMounted(() => {
      if (props.analysisResults) {
        stats.value = {
          totalFiles: props.analysisResults.files?.length || 0,
          totalLines: props.analysisResults.files?.reduce((sum, file) => sum + file.content.split('\n').length, 0) || 0,
          totalIssues: props.analysisResults.files?.reduce((sum, file) => {
            const review = file.reviewResults
            if (review && review.statistics) {
              return sum + review.statistics.total
            }
            return sum
          }, 0) || 0,
          maintainability: props.analysisResults.maintainability || 0
        }

        const allIssues = props.analysisResults.files?.flatMap(file => {
          if (file.reviewResults && file.reviewResults.issues) {
            const issues = []
            const fileIssues = file.reviewResults.issues
            
            fileIssues.codeSmells.forEach(smell => {
              issues.push({
                id: `smell-${file.name}-${smell.line}`,
                type: 'code_smell',
                severity: smell.severity,
                file: file.name,
                line: smell.line,
                message: smell.message
              })
            })
            
            fileIssues.defects.forEach(defect => {
              issues.push({
                id: `defect-${file.name}-${defect.line}`,
                type: 'defect',
                severity: defect.severity,
                file: file.name,
                line: defect.line,
                message: defect.message
              })
            })
            
            fileIssues.performance.forEach(perf => {
              issues.push({
                id: `perf-${file.name}-${perf.line}`,
                type: 'performance',
                severity: perf.severity,
                file: file.name,
                line: perf.line,
                message: perf.message
              })
            })
            
            return issues
          }
          return []
        }) || []
        
        issues.value = allIssues
      }

      initCharts()
      initDependencyGraph()
    })

    return {
      stats,
      issues,
      issuesChart,
      sizeChart
    }
  }
}
</script>

<style scoped>
.dashboard {
  padding: 2rem 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1.5rem;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  font-size: 3rem;
  color: #667eea;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.9rem;
  color: #718096;
  font-weight: 500;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.chart-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.chart-card h3 {
  font-size: 1.2rem;
  color: #2d3748;
  margin-bottom: 1.5rem;
  font-weight: 600;
}

.issues-table {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.issues-table h3 {
  font-size: 1.2rem;
  color: #2d3748;
  margin-bottom: 1.5rem;
  font-weight: 600;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th {
  text-align: left;
  padding: 1rem;
  background: #f7fafc;
  border-bottom: 2px solid #e2e8f0;
  font-weight: 600;
  color: #4a5568;
}

.table td {
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
  color: #2d3748;
}

.issue-type {
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
}

.issue-type.code_smell {
  background: #f6e58d;
  color: #8b8000;
}

.issue-type.defect {
  background: #eb4d4b;
  color: white;
}

.issue-type.performance {
  background: #686de0;
  color: white;
}

.severity {
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
}

.severity.high {
  background: #eb4d4b;
  color: white;
}

.severity.medium {
  background: #f0932b;
  color: white;
}

.severity.low {
  background: #6ab04c;
  color: white;
}

.dependency-visualization {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.dependency-visualization h3 {
  font-size: 1.2rem;
  color: #2d3748;
  margin-bottom: 1.5rem;
  font-weight: 600;
}

.graph-container {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}
</style>
