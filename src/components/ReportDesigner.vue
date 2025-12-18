<template>
  <div class="report-designer">
    <!-- 左侧组件库 -->
    <div class="component-library">
      <h3>组件库</h3>
      
      <div class="component-group">
        <h4>图表组件</h4>
        <div class="component-item" v-for="component in chartComponents" :key="component.type" @mousedown.prevent="startDrag(component)">
          <i :class="component.icon"></i>
          <span>{{ component.name }}</span>
        </div>
      </div>
      
      <div class="component-group">
        <h4>数据组件</h4>
        <div class="component-item" v-for="component in dataComponents" :key="component.type" @mousedown.prevent="startDrag(component)">
          <i :class="component.icon"></i>
          <span>{{ component.name }}</span>
        </div>
      </div>
      
      <div class="component-group">
        <h4>筛选组件</h4>
        <div class="component-item" v-for="component in filterComponents" :key="component.type" @mousedown.prevent="startDrag(component)">
          <i :class="component.icon"></i>
          <span>{{ component.name }}</span>
        </div>
      </div>
    </div>
    
    <!-- 中间画布 -->
    <div class="canvas-container">
      <div class="canvas-header">
        <el-button type="primary" @click="saveReport">保存报表</el-button>
        <el-button type="success" @click="previewReport">预览报表</el-button>
        <el-button @click="clearCanvas">清空画布</el-button>
      </div>
      <div class="canvas" ref="canvasRef" @drop.prevent="handleDrop" @dragover.prevent @mousedown="handleCanvasClick">
        <div 
          v-for="item in canvasItems" 
          :key="item.id"
          class="canvas-item"
          :class="{ selected: selectedItemId === item.id }"
          :style="{
            left: item.x + 'px',
            top: item.y + 'px',
            width: item.width + 'px',
            height: item.height + 'px'
          }"
          @mousedown.prevent="selectItem(item.id)"
        >
          <div class="item-header">
            <span class="item-name">{{ item.name }}</span>
            <el-button type="text" size="small" icon="el-icon-delete" @click.stop="deleteItem(item.id)"></el-button>
          </div>
          <div class="item-content">
            <component :is="getComponentByType(item.type)" :item="item" :datasources="datasources" />
          </div>
          <div class="resize-handles">
            <div class="resize-handle top-left" @mousedown.prevent="startResize(item.id, 'top-left')"></div>
            <div class="resize-handle top-right" @mousedown.prevent="startResize(item.id, 'top-right')"></div>
            <div class="resize-handle bottom-left" @mousedown.prevent="startResize(item.id, 'bottom-left')"></div>
            <div class="resize-handle bottom-right" @mousedown.prevent="startResize(item.id, 'bottom-right')"></div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 右侧属性配置 -->
    <div class="property-panel" v-if="selectedItem">
      <h3>属性配置</h3>
      <el-form :model="selectedItem" label-width="80px">
        <el-form-item label="组件名称">
          <el-input v-model="selectedItem.name" />
        </el-form-item>
        <el-form-item label="宽度">
          <el-input-number v-model="selectedItem.width" :min="100" :max="800" />
        </el-form-item>
        <el-form-item label="高度">
          <el-input-number v-model="selectedItem.height" :min="100" :max="600" />
        </el-form-item>
        
        <!-- 数据源选择 -->
        <el-form-item label="数据源">
          <el-select v-model="selectedItem.datasourceId" placeholder="选择数据源">
            <el-option 
              v-for="ds in datasources" 
              :key="ds.id" 
              :label="ds.name" 
              :value="ds.id"
            />
          </el-select>
        </el-form-item>
        
        <!-- 图表配置 -->
        <div v-if="selectedItem.type.includes('chart') || selectedItem.type === 'dashboard'">
          <el-form-item label="X轴字段">
            <el-select v-model="selectedItem.config.xField" placeholder="选择 x 轴字段">
              <el-option 
                v-for="field in availableFields" 
                :key="field" 
                :label="field" 
                :value="field"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="Y轴字段">
            <el-select v-model="selectedItem.config.yField" placeholder="选择 y 轴字段">
              <el-option 
                v-for="field in availableFields" 
                :key="field" 
                :label="field" 
                :value="field"
              />
            </el-select>
          </el-form-item>
        </div>
        
        <!-- 数据表格配置 -->
        <div v-if="selectedItem.type === 'table'">
          <el-form-item label="显示行数">
            <el-input-number v-model="selectedItem.config.pageSize" :min="5" :max="50" />
          </el-form-item>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import LineChart from './charts/LineChart.vue'
import BarChart from './charts/BarChart.vue'
import PieChart from './charts/PieChart.vue'
import DashboardChart from './charts/DashboardChart.vue'
import DataTable from './DataTable.vue'
import TextComponent from './TextComponent.vue'
import DatePicker from './filters/DatePicker.vue'
import SelectFilter from './filters/SelectFilter.vue'
import SearchBox from './filters/SearchBox.vue'
import RangePicker from './filters/RangePicker.vue'

const props = defineProps({
  datasources: {
    type: Array,
    default: () => []
  }
})

const canvasRef = ref(null)
const canvasItems = ref([])
const selectedItemId = ref(null)
const draggedComponent = ref(null)
const resizingItemId = ref(null)
const resizeDirection = ref(null)

const chartComponents = ref([
  { type: 'line-chart', name: '折线图', icon: 'el-icon-picture' },
  { type: 'bar-chart', name: '柱状图', icon: 'el-icon-picture' },
  { type: 'pie-chart', name: '饼图', icon: 'el-icon-picture' },
  { type: 'dashboard', name: '仪表盘', icon: 'el-icon-picture' }
])

const dataComponents = ref([
  { type: 'table', name: '数据表格', icon: 'el-icon-s-grid' },
  { type: 'text', name: '文本组件', icon: 'el-icon-document' }
])

const filterComponents = ref([
  { type: 'date-picker', name: '日期选择器', icon: 'el-icon-date' },
  { type: 'select-filter', name: '下拉筛选器', icon: 'el-icon-arrow-down' },
  { type: 'search-box', name: '搜索框', icon: 'el-icon-search' },
  { type: 'range-picker', name: '数值范围选择器', icon: 'el-icon-minus' }
])

const selectedItem = computed(() => {
  return canvasItems.value.find(item => item.id === selectedItemId.value)
})

const availableFields = computed(() => {
  if (!selectedItem.value || !selectedItem.value.datasourceId) return []
  
  const datasource = props.datasources.find(ds => ds.id === selectedItem.value.datasourceId)
  if (!datasource) return []
  
  // 从数据源中提取可用字段
  if (datasource.type === 'excel' && datasource.data && datasource.data.length > 0) {
    return Object.keys(datasource.data[0])
  } else if (datasource.type === 'mysql') {
    // 模拟 MySQL 字段
    return ['id', 'name', 'category', 'price', 'sales', 'date']
  }
  
  return []
})

const startDrag = (component) => {
  draggedComponent.value = component
}

const handleDrop = (event) => {
  if (!draggedComponent.value) return
  
  const rect = canvasRef.value.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  
  const newItem = {
    id: draggedComponent.value.type + '_' + Date.now(),
    type: draggedComponent.value.type,
    name: draggedComponent.value.name,
    x: x - 150,
    y: y - 100,
    width: 300,
    height: 200,
    datasourceId: '',
    config: {
      xField: '',
      yField: '',
      pageSize: 10
    }
  }
  
  canvasItems.value.push(newItem)
  draggedComponent.value = null
}

const selectItem = (id) => {
  selectedItemId.value = id
}

const handleCanvasClick = () => {
  selectedItemId.value = null
}

const deleteItem = (id) => {
  const index = canvasItems.value.findIndex(item => item.id === id)
  if (index > -1) {
    canvasItems.value.splice(index, 1)
    selectedItemId.value = null
    ElMessage.success('组件已删除')
  }
}

const startResize = (id, direction) => {
  resizingItemId.value = id
  resizeDirection.value = direction
}

const getComponentByType = (type) => {
  const componentMap = {
    'line-chart': LineChart,
    'bar-chart': BarChart,
    'pie-chart': PieChart,
    'dashboard': DashboardChart,
    'table': DataTable,
    'text': TextComponent,
    'date-picker': DatePicker,
    'select-filter': SelectFilter,
    'search-box': SearchBox,
    'range-picker': RangePicker
  }
  return componentMap[type] || TextComponent
}

const saveReport = () => {
  const reportData = {
    id: 'report_' + Date.now(),
    name: '报表 ' + new Date().toLocaleString(),
    items: canvasItems.value,
    createdAt: new Date().toISOString()
  }
  localStorage.setItem('savedReport', JSON.stringify(reportData))
  ElMessage.success('报表已保存到本地存储')
}

const previewReport = () => {
  ElMessage.info('报表预览功能开发中...')
}

const clearCanvas = () => {
  canvasItems.value = []
  selectedItemId.value = null
  ElMessage.success('画布已清空')
}
</script>

<style scoped>
.report-designer {
  display: flex;
  height: 100%;
  gap: 20px;
  padding: 20px;
}

.component-library {
  width: 250px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
  padding: 15px;
}

.component-library h3 {
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: 600;
}

.component-group {
  margin-bottom: 20px;
}

.component-group h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
  font-weight: 600;
  color: #409eff;
}

.component-item {
  display: flex;
  align-items: center;
  padding: 10px;
  margin-bottom: 8px;
  background-color: #f5f7fa;
  border-radius: 6px;
  cursor: move;
  transition: all 0.3s;
}

.component-item:hover {
  background-color: #e6f7ff;
  transform: translateX(5px);
}

.component-item i {
  margin-right: 10px;
  font-size: 18px;
  color: #409eff;
}

.canvas-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.canvas-header {
  padding: 15px;
  border-bottom: 1px solid #e8e8e8;
  background-color: #fafafa;
}

.canvas {
  flex: 1;
  position: relative;
  background-color: #fafafa;
  background-image: linear-gradient(0deg, transparent 24%, rgba(0, 0, 0, 0.05) 25%, rgba(0, 0, 0, 0.05) 26%, transparent 27%, transparent 74%, rgba(0, 0, 0, 0.05) 75%, rgba(0, 0, 0, 0.05) 76%, transparent 77%, transparent),
                    linear-gradient(90deg, transparent 24%, rgba(0, 0, 0, 0.05) 25%, rgba(0, 0, 0, 0.05) 26%, transparent 27%, transparent 74%, rgba(0, 0, 0, 0.05) 75%, rgba(0, 0, 0, 0.05) 76%, transparent 77%, transparent);
  background-size: 20px 20px;
  overflow: hidden;
}

.canvas-item {
  position: absolute;
  background-color: white;
  border: 2px solid transparent;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.3s;
}

.canvas-item.selected {
  border-color: #409eff;
  box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.1);
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background-color: #f0f2f5;
  border-bottom: 1px solid #e8e8e8;
}

.item-name {
  font-size: 12px;
  font-weight: 600;
  color: #409eff;
}

.item-content {
  padding: 10px;
  height: calc(100% - 40px);
}

.resize-handles {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.resize-handle {
  position: absolute;
  width: 8px;
  height: 8px;
  background-color: #409eff;
  border: 2px solid white;
  border-radius: 50%;
  pointer-events: all;
  cursor: nwse-resize;
}

.resize-handle.top-left {
  top: -5px;
  left: -5px;
}

.resize-handle.top-right {
  top: -5px;
  right: -5px;
}

.resize-handle.bottom-left {
  bottom: -5px;
  left: -5px;
}

.resize-handle.bottom-right {
  bottom: -5px;
  right: -5px;
}

.property-panel {
  width: 300px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
  padding: 15px;
}

.property-panel h3 {
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: 600;
}
</style>
