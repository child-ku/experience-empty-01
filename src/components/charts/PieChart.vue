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
      { name: '产品 A', value: 335 },
      { name: '产品 B', value: 310 },
      { name: '产品 C', value: 234 },
      { name: '产品 D', value: 135 },
      { name: '产品 E', value: 154 }
    ]
  } else if (datasource.type === 'excel' && datasource.data) {
    data = datasource.data
  }
  
  const xField = props.item.config.xField
  const yField = props.item.config.yField
  
  // 构建图表配置
  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 10
    },
    series: [
      {
        name: yField || '数值',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: data.map(item => ({
          name: item[xField] || item.name,
          value: item[yField] || item.value
        }))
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
