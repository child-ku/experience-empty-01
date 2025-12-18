<template>
  <div class="chart-component" :style="{ width: '100%', height: '100%' }">
    <div ref="chartRef" :style="{ width: '100%', height: '100%' }"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  type: {
    type: String,
    required: true
  },
  data: {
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
  
  let option = {}
  
  switch (props.type) {
    case 'chart-line':
      option = getLineChartOption()
      break
    case 'chart-bar':
      option = getBarChartOption()
      break
    case 'chart-pie':
      option = getPieChartOption()
      break
    case 'chart-gauge':
      option = getGaugeChartOption()
      break
    default:
      option = getDefaultOption()
  }
  
  chartInstance.setOption(option)
}

const getLineChartOption = () => {
  const categories = props.data.map(item => item.category || item.name || 'Unknown')
  const values = props.data.map(item => item.value || 0)
  
  return {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: categories.length > 0 ? categories : ['示例1', '示例2', '示例3', '示例4']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '数值',
        type: 'line',
        data: values.length > 0 ? values : [120, 132, 101, 134]
      }
    ]
  }
}

const getBarChartOption = () => {
  const categories = props.data.map(item => item.category || item.name || 'Unknown')
  const values = props.data.map(item => item.value || 0)
  
  return {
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
      data: categories.length > 0 ? categories : ['示例1', '示例2', '示例3', '示例4']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '数值',
        type: 'bar',
        data: values.length > 0 ? values : [120, 200, 150, 80]
      }
    ]
  }
}

const getPieChartOption = () => {
  const data = props.data.length > 0 
    ? props.data.map(item => ({
        value: item.value || 0,
        name: item.name || item.category || 'Unknown'
      }))
    : [
        { value: 335, name: '示例1' },
        { value: 310, name: '示例2' },
        { value: 234, name: '示例3' },
        { value: 135, name: '示例4' }
      ]
  
  return {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      bottom: 0,
      left: 'center'
    },
    series: [
      {
        name: '数值',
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
        data: data
      }
    ]
  }
}

const getGaugeChartOption = () => {
  const value = props.data.length > 0 ? props.data[0].value || 60 : 60
  
  return {
    tooltip: {
      formatter: '{a} <br/>{b} : {c}%'
    },
    series: [
      {
        name: '完成率',
        type: 'gauge',
        detail: {
          formatter: '{value}%'
        },
        data: [
          {
            value: value,
            name: '进度'
          }
        ]
      }
    ]
  }
}

const getDefaultOption = () => {
  return {
    title: {
      text: '请选择数据源',
      left: 'center',
      top: 'center'
    }
  }
}

onMounted(() => {
  nextTick(() => {
    initChart()
    window.addEventListener('resize', () => {
      chartInstance?.resize()
    })
  })
})

watch(() => props.data, () => {
  updateChart()
}, { deep: true })
</script>

<style scoped>
.chart-component {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>