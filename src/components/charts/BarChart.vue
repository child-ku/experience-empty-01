<template>
  <div class="chart-container" ref="chartRef"></div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  datasources: {
    type: Array,
    default: () => []
  }
})

const chartRef = ref(null)
let chartInstance = null

const initChart = () => {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value)
  updateChart()
}

const updateChart = () => {
  if (!chartInstance) return
  
  // 获取数据源
  const datasource = props.datasources.find(ds => ds.id === props.item.datasourceId)
  if (!datasource) {
    chartInstance.setOption({
      title: {
        text: '请选择数据源',
        left: 'center',
        top: 'center',
        textStyle: {
          color: '#909399',
          fontSize: 14
        }
      }
    })
    return
  }
  
  // 准备数据
  let data = []
  if (datasource.type === 'mysql') {
    // 模拟 MySQL 数据
    data = [
      { name: '一月', value: 120 },
      { name: '二月', value: 200 },
      { name: '三月', value: 150 },
      { name: '四月', value: 180 },
      { name: '五月', value: 220 },
      { name: '六月', value: 170 }
    ]
  } else if (datasource.type === 'excel' && datasource.data) {
    data = datasource.data
  }
  
  const xField = props.item.config.xField
  const yField = props.item.config.yField
  
  // 构建图表配置
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.map(item => item[xField] || item.name || item.x)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: yField || '数值',
        type: 'bar',
        data: data.map(item => item[yField] || item.value || item.y),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#667eea' }
          ])
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#2196F3' },
              { offset: 1, color: '#42A5F5' }
            ])
          }
        }
      }
    ]
  }
  
  chartInstance.setOption(option)
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', () => {
    chartInstance?.resize()
  })
})

watch(() => [props.item, props.datasources], () => {
  updateChart()
}, { deep: true })
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 100%;
}
</style>
