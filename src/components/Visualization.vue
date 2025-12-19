<template>
  <div class="visualization">
    <a-card title="代码质量可视化" :bordered="false" class="visualization-card">
      <a-tabs v-model:activeKey="activeVisual" type="card">
        <a-tab-pane key="complexity" tab="复杂度图表">
          <div class="chart-container">
            <h3>文件复杂度对比</h3>
            <div id="complexityChart" style="height: 400px"></div>
          </div>
        </a-tab-pane>
        <a-tab-pane key="dependencies" tab="依赖关系图">
          <div class="dependency-graph">
            <h3>模块依赖关系</h3>
            <div id="dependencyGraph" style="height: 500px"></div>
          </div>
        </a-tab-pane>
        <a-tab-pane key="issues" tab="问题分布">
          <div class="chart-container">
            <h3>问题类型分布</h3>
            <div id="issuesChart" style="height: 400px"></div>
          </div>
        </a-tab-pane>
      </a-tabs>
    </a-card>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import * as d3 from 'd3'

const props = defineProps({
  analysisData: {
    type: Object,
    required: true
  }
})

const activeVisual = ref('complexity')

onMounted(() => {
  renderCharts()
})

watch(() => props.analysisData, () => {
  renderCharts()
}, { deep: true })

watch(() => activeVisual.value, () => {
  renderCharts()
})

const renderCharts = () => {
  renderComplexityChart()
  renderIssuesChart()
  renderDependencyGraph()
}

const renderComplexityChart = () => {
  const container = d3.select('#complexityChart')
  container.selectAll('*').remove()

  const width = container.node().clientWidth
  const height = 400
  const margin = { top: 20, right: 30, bottom: 40, left: 60 }

  const svg = container.append('svg')
    .attr('width', width)
    .attr('height', height)

  const files = props.analysisData.files
  const x = d3.scaleBand()
    .domain(files.map(d => d.fileName))
    .range([margin.left, width - margin.right])
    .padding(0.3)

  const maxValue = d3.max(files, d => Math.max(
    d.complexity.cyclomatic,
    d.complexity.cognitive
  ))

  const y = d3.scaleLinear()
    .domain([0, maxValue * 1.1])
    .range([height - margin.bottom, margin.top])

  // 圈复杂度条形
  svg.selectAll('.cyclomatic-bar')
    .data(files)
    .enter()
    .append('rect')
    .attr('class', 'cyclomatic-bar')
    .attr('x', d => x(d.fileName))
    .attr('y', d => y(d.complexity.cyclomatic))
    .attr('width', x.bandwidth() / 2 - 2)
    .attr('height', d => height - margin.bottom - y(d.complexity.cyclomatic))
    .attr('fill', '#1890ff')

  // 认知复杂度条形
  svg.selectAll('.cognitive-bar')
    .data(files)
    .enter()
    .append('rect')
    .attr('class', 'cognitive-bar')
    .attr('x', d => x(d.fileName) + x.bandwidth() / 2 + 2)
    .attr('y', d => y(d.complexity.cognitive))
    .attr('width', x.bandwidth() / 2 - 2)
    .attr('height', d => height - margin.bottom - y(d.complexity.cognitive))
    .attr('fill', '#722ed1')

  // X 轴
  svg.append('g')
    .attr('transform', `translate(0, ${height - margin.bottom})`)
    .call(d3.axisBottom(x))
    .selectAll('text')
    .attr('transform', 'rotate(-45)')
    .style('text-anchor', 'end')

  // Y 轴
  svg.append('g')
    .attr('transform', `translate(${margin.left}, 0)`)
    .call(d3.axisLeft(y))

  // 图例
  const legend = svg.append('g')
    .attr('transform', `translate(${width - margin.right - 200}, ${margin.top})`)

  legend.append('rect')
    .attr('width', 15)
    .attr('height', 15)
    .attr('fill', '#1890ff')

  legend.append('text')
    .attr('x', 20)
    .attr('y', 12)
    .text('圈复杂度')

  legend.append('rect')
    .attr('y', 25)
    .attr('width', 15)
    .attr('height', 15)
    .attr('fill', '#722ed1')

  legend.append('text')
    .attr('x', 20)
    .attr('y', 37)
    .text('认知复杂度')
}

const renderIssuesChart = () => {
  const container = d3.select('#issuesChart')
  container.selectAll('*').remove()

  const width = container.node().clientWidth
  const height = 400
  const radius = Math.min(width, height) / 2 - 20

  const svg = container.append('svg')
    .attr('width', width)
    .attr('height', height)
    .append('g')
    .attr('transform', `translate(${width / 2}, ${height / 2})`)

  const issuesByType = {
    '代码异味': 0,
    '潜在缺陷': 0,
    '性能问题': 0
  }

  props.analysisData.files.forEach(file => {
    file.issues.forEach(issue => {
      if (issue.type === 'code_smell') issuesByType['代码异味']++
      if (issue.type === 'bug') issuesByType['潜在缺陷']++
      if (issue.type === 'performance') issuesByType['性能问题']++
    })
  })

  const data = Object.entries(issuesByType)
    .filter(([_, count]) => count > 0)
    .map(([name, count]) => ({ name, count }))

  const color = d3.scaleOrdinal()
    .domain(data.map(d => d.name))
    .range(['#faad14', '#ff4d4f', '#1890ff'])

  const pie = d3.pie()
    .value(d => d.count)

  const arc = d3.arc()
    .innerRadius(0)
    .outerRadius(radius)

  const arcs = svg.selectAll('.arc')
    .data(pie(data))
    .enter()
    .append('g')
    .attr('class', 'arc')

  arcs.append('path')
    .attr('d', arc)
    .attr('fill', d => color(d.data.name))

  arcs.append('text')
    .attr('transform', d => `translate(${arc.centroid(d)})`)
    .attr('text-anchor', 'middle')
    .text(d => `${d.data.name}: ${d.data.count}`)
}

const renderDependencyGraph = () => {
  const container = d3.select('#dependencyGraph')
  container.selectAll('*').remove()

  const width = container.node().clientWidth
  const height = 500

  const svg = container.append('svg')
    .attr('width', width)
    .attr('height', height)

  // 简单的依赖关系可视化
  const files = props.analysisData.files
  const nodes = files.map((file, index) => ({
    id: file.fileName,
    group: index % 3
  }))

  const links = files.flatMap((file, i) => {
    const deps = []
    // 模拟依赖关系
    for (let j = 0; j < files.length; j++) {
      if (i !== j && Math.random() > 0.7) {
        deps.push({ source: file.fileName, target: files[j].fileName })
      }
    }
    return deps
  })

  const simulation = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links).id(d => d.id).distance(100))
    .force('charge', d3.forceManyBody().strength(-300))
    .force('center', d3.forceCenter(width / 2, height / 2))

  const link = svg.append('g')
    .selectAll('line')
    .data(links)
    .enter()
    .append('line')
    .attr('stroke', '#999')
    .attr('stroke-opacity', 0.6)

  const node = svg.append('g')
    .selectAll('circle')
    .data(nodes)
    .enter()
    .append('circle')
    .attr('r', 15)
    .attr('fill', d => d3.schemeCategory10[d.group])
    .call(d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended))

  const label = svg.append('g')
    .selectAll('text')
    .data(nodes)
    .enter()
    .append('text')
    .text(d => d.id)
    .attr('text-anchor', 'middle')
    .attr('dy', -20)

  simulation.on('tick', () => {
    link
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y)

    node
      .attr('cx', d => d.x)
      .attr('cy', d => d.y)

    label
      .attr('x', d => d.x)
      .attr('y', d => d.y)
  })

  function dragstarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart()
    d.fx = d.x
    d.fy = d.y
  }

  function dragged(event, d) {
    d.fx = event.x
    d.fy = event.y
  }

  function dragended(event, d) {
    if (!event.active) simulation.alphaTarget(0)
    d.fx = null
    d.fy = null
  }
}
</script>

<style scoped>
.visualization {
  padding: 2rem 0;
}

.visualization-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.chart-container,
.dependency-graph {
  padding: 1rem 0;
}

.chart-container h3,
.dependency-graph h3 {
  margin-bottom: 1rem;
  font-size: 1.2rem;
  font-weight: 600;
}
</style>
