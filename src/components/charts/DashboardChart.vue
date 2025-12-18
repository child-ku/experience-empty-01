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
      { name: '完成率', value: 75 },
      { name: '销售额', value: 68 },
      { name: '增长率', value: 82 }
    ]
  } else if (datasource.type === 'excel' && datasource.data) {
    data = datasource.data
  }
  
  const xField = props.item.config.xField
  const yField = props.item.config.yField
  
  // 构建图表配置
  const option = {
    tooltip: {
      formatter: '{a} <br/>{b} : {c}%'
    },
    series: [
      {
        name: yField || '指标',
        type: 'gauge',
        min: 0,
        max: 100,
        splitNumber: 10,
        axisLine: {
          lineStyle: {
            width: 10,
            color: [
              [0.3, '#67e0e3'],
              [0.7, '#37a2da'],
              [1, '#fd666d']
            ]
          }
        },
        axisTick: {
          distance: -25,
          splitNumber: 5,
          lineStyle: {
            width: 2,
            color: '#999'
          }
        },
        splitLine: {
          distance: -30,
          length: 14,
          lineStyle: {
            width: 3,
            color: '#999'
          }
        },
        axisLabel: {
          distance: -20,
          color: '#999',
          fontSize: 12
        },
        anchor: {
          show: false
        },
        title: {
          show: true,
          offsetCenter: [0, '-30%'],
          fontSize: 14
        },
        detail: {
          valueAnimation: true,
          width: '60%',
          lineHeight: 40,
          borderRadius: 8,
          offsetCenter: [0, '-15%'],
          fontSize: 32,
          fontWeight: 'bolder',
          formatter: '{value}%',
          color: 'inherit'
        },
        data: [
          {
            value: data[0]?.value || 0,
            name: data[0]?.name || (xField ? data[0]?.[xField] : '指标')
          }
        ]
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
