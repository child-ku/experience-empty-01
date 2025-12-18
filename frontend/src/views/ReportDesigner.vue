<template>
  <div class="report-designer">
    <el-row :gutter="10" style="height: 100%">
      <el-col :span="4" style="height: 100%">
        <el-card title="组件库" class="component-library" style="height: 100%">
          <el-collapse v-model="activeCollapse" accordion>
            <el-collapse-item title="图表组件" name="charts">
              <div class="component-list">
                <div
                  v-for="component in chartComponents"
                  :key="component.type"
                  class="component-item"
                  @click="addChartComponent(component.type)"
                >
                  <el-icon :size="24"><component.icon /></el-icon>
                  <span>{{ component.label }}</span>
                </div>
              </div>
            </el-collapse-item>
            <el-collapse-item title="数据组件" name="data">
              <div class="component-list">
                <div
                  v-for="component in dataComponents"
                  :key="component.type"
                  class="component-item"
                  @click="addDataComponent(component.type)"
                >
                  <el-icon :size="24"><component.icon /></el-icon>
                  <span>{{ component.label }}</span>
                </div>
              </div>
            </el-collapse-item>
            <el-collapse-item title="筛选组件" name="filters">
              <div class="component-list">
                <div
                  v-for="component in filterComponents"
                  :key="component.type"
                  class="component-item"
                  @click="addFilterComponent(component.type)"
                >
                  <el-icon :size="24"><component.icon /></el-icon>
                  <span>{{ component.label }}</span>
                </div>
              </div>
            </el-collapse-item>
          </el-collapse>
        </el-card>
      </el-col>
      <el-col :span="12" style="height: 100%">
        <el-card title="画布编辑区" class="canvas-area" style="height: 100%">
          <div class="canvas-container" ref="canvasRef">
            <div
              v-for="item in canvasItems"
              :key="item.id"
              :ref="el => { if (el) itemRefs[item.id] = el }"
              class="canvas-item"
              :style="{
                left: item.x + 'px',
                top: item.y + 'px',
                width: item.width + 'px',
                height: item.height + 'px'
              }"
              @mousedown="startDrag($event, item)"
            >
              <div class="item-header">
                <span>{{ item.label }}</span>
                <el-button type="text" icon="Delete" size="small" @click.stop="removeItem(item.id)" />
              </div>
              <div class="item-content">
                <ChartComponent v-if="item.type.startsWith('chart-')" :type="item.type" :data="item.data" />
                <DataComponent v-if="item.type.startsWith('data-')" :type="item.type" :data="item.data" />
                <FilterComponent v-if="item.type.startsWith('filter-')" :type="item.type" @change="handleFilterChange" />
              </div>
              <div class="resize-handles">
                <div class="resize-handle top-left" @mousedown.stop="startResize($event, item, 'top-left')"></div>
                <div class="resize-handle top-right" @mousedown.stop="startResize($event, item, 'top-right')"></div>
                <div class="resize-handle bottom-left" @mousedown.stop="startResize($event, item, 'bottom-left')"></div>
                <div class="resize-handle bottom-right" @mousedown.stop="startResize($event, item, 'bottom-right')"></div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8" style="height: 100%">
        <el-card title="属性配置" class="property-panel" style="height: 100%">
          <div v-if="selectedItem" class="property-content">
            <el-form :model="selectedItem" label-width="100px">
              <el-form-item label="组件名称">
                <el-input v-model="selectedItem.label" />
              </el-form-item>
              <el-form-item label="位置 X">
                <el-input-number v-model="selectedItem.x" :min="0" style="width: 100%" />
              </el-form-item>
              <el-form-item label="位置 Y">
                <el-input-number v-model="selectedItem.y" :min="0" style="width: 100%" />
              </el-form-item>
              <el-form-item label="宽度">
                <el-input-number v-model="selectedItem.width" :min="100" style="width: 100%" />
              </el-form-item>
              <el-form-item label="高度">
                <el-input-number v-model="selectedItem.height" :min="100" style="width: 100%" />
              </el-form-item>
              <el-divider />
              <el-form-item label="数据源">
                <el-select v-model="selectedItem.dataSource" placeholder="选择数据源">
                  <el-option label="MySQL 数据源" value="mysql" />
                  <el-option label="Excel 数据源" value="excel" />
                </el-select>
              </el-form-item>
              <el-form-item label="数据表">
                <el-input v-model="selectedItem.table" placeholder="输入数据表名" />
              </el-form-item>
            </el-form>
          </div>
          <div v-else class="empty-property">
            <el-icon size="48" color="#909399"><Setting /></el-icon>
            <p>选择组件以配置属性</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import ChartComponent from '../components/ChartComponent.vue'
import DataComponent from '../components/DataComponent.vue'
import FilterComponent from '../components/FilterComponent.vue'
import {
  TrendCharts,
  Histogram,
  PieChart,
  DataBoard,
  Grid,
  Document,
  Calendar,
  Search,
  Delete
} from '@element-plus/icons-vue'

const canvasRef = ref(null)
const itemRefs = reactive({})
const canvasItems = ref([])
const selectedItem = ref(null)
const activeCollapse = ref('charts')
let itemIdCounter = 1

const chartComponents = [
  { type: 'chart-line', label: '折线图', icon: TrendCharts },
  { type: 'chart-bar', label: '柱状图', icon: Histogram },
  { type: 'chart-pie', label: '饼图', icon: PieChart },
  { type: 'chart-gauge', label: '仪表盘', icon: DataBoard }
]

const dataComponents = [
  { type: 'data-table', label: '数据表格', icon: Grid },
  { type: 'data-text', label: '文本组件', icon: Document }
]

const filterComponents = [
  { type: 'filter-date', label: '日期选择器', icon: Calendar },
  { type: 'filter-select', label: '下拉筛选器', icon: Search },
  { type: 'filter-search', label: '搜索框', icon: Search },
  { type: 'filter-range', label: '数值范围选择器', icon: Search }
]

const addChartComponent = (type) => {
  const label = chartComponents.find(c => c.type === type)?.label || '图表'
  const newItem = {
    id: itemIdCounter++,
    type,
    label,
    x: 50,
    y: 50,
    width: 300,
    height: 200,
    data: [],
    dataSource: '',
    table: ''
  }
  canvasItems.value.push(newItem)
}

const addDataComponent = (type) => {
  const label = dataComponents.find(c => c.type === type)?.label || '数据组件'
  const newItem = {
    id: itemIdCounter++,
    type,
    label,
    x: 50,
    y: 50,
    width: 300,
    height: 200,
    data: [],
    dataSource: '',
    table: ''
  }
  canvasItems.value.push(newItem)
}

const addFilterComponent = (type) => {
  const label = filterComponents.find(c => c.type === type)?.label || '筛选组件'
  const newItem = {
    id: itemIdCounter++,
    type,
    label,
    x: 50,
    y: 50,
    width: 200,
    height: 50,
    data: []
  }
  canvasItems.value.push(newItem)
}

const removeItem = (id) => {
  const index = canvasItems.value.findIndex(item => item.id === id)
  if (index !== -1) {
    canvasItems.value.splice(index, 1)
    if (selectedItem.value?.id === id) {
      selectedItem.value = null
    }
  }
}

let isDragging = false
let currentItem = null
let startX = 0
let startY = 0
let startItemX = 0
let startItemY = 0

const startDrag = (event, item) => {
  event.preventDefault()
  isDragging = true
  currentItem = item
  selectedItem.value = item
  startX = event.clientX
  startY = event.clientY
  startItemX = item.x
  startItemY = item.y
}

const handleMouseMove = (event) => {
  if (!isDragging || !currentItem) return
  const deltaX = event.clientX - startX
  const deltaY = event.clientY - startY
  currentItem.x = Math.max(0, startItemX + deltaX)
  currentItem.y = Math.max(0, startItemY + deltaY)
}

const handleMouseUp = () => {
  isDragging = false
  currentItem = null
}

let isResizing = false
let resizeItem = null
let resizeHandle = null
let startResizeX = 0
let startResizeY = 0
let startResizeWidth = 0
let startResizeHeight = 0

const startResize = (event, item, handle) => {
  event.preventDefault()
  isResizing = true
  resizeItem = item
  resizeHandle = handle
  selectedItem.value = item
  startResizeX = event.clientX
  startResizeY = event.clientY
  startResizeWidth = item.width
  startResizeHeight = item.height
}

const handleResizeMove = (event) => {
  if (!isResizing || !resizeItem) return
  const deltaX = event.clientX - startResizeX
  const deltaY = event.clientY - startResizeY
  switch (resizeHandle) {
    case 'top-left':
      resizeItem.width = Math.max(100, startResizeWidth - deltaX)
      resizeItem.height = Math.max(100, startResizeHeight - deltaY)
      resizeItem.x = startResizeX + deltaX
      resizeItem.y = startResizeY + deltaY
      break
    case 'top-right':
      resizeItem.width = Math.max(100, startResizeWidth + deltaX)
      resizeItem.height = Math.max(100, startResizeHeight - deltaY)
      resizeItem.y = startResizeY + deltaY
      break
    case 'bottom-left':
      resizeItem.width = Math.max(100, startResizeWidth - deltaX)
      resizeItem.height = Math.max(100, startResizeHeight + deltaY)
      resizeItem.x = startResizeX + deltaX
      break
    case 'bottom-right':
      resizeItem.width = Math.max(100, startResizeWidth + deltaX)
      resizeItem.height = Math.max(100, startResizeHeight + deltaY)
      break
  }
}

const handleResizeUp = () => {
  isResizing = false
  resizeItem = null
  resizeHandle = null
}

const handleFilterChange = (filterType, value) => {
  console.log('Filter changed:', filterType, value)
}

onMounted(() => {
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseup', handleMouseUp)
  window.addEventListener('mousemove', handleResizeMove)
  window.addEventListener('mouseup', handleResizeUp)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
  window.removeEventListener('mousemove', handleResizeMove)
  window.removeEventListener('mouseup', handleResizeUp)
})
</script>

<style scoped>
.report-designer {
  padding: 10px;
  height: 100%;
}

.component-library,
.canvas-area,
.property-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.canvas-container {
  flex: 1;
  background-color: #fafafa;
  border: 2px dashed #ddd;
  border-radius: 4px;
  position: relative;
  overflow: hidden;
}

.canvas-item {
  position: absolute;
  background-color: #fff;
  border: 2px solid #409EFF;
  border-radius: 4px;
  cursor: move;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.item-header {
  background-color: #409EFF;
  color: #fff;
  padding: 4px 8px;
  font-size: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-content {
  padding: 10px;
  height: calc(100% - 32px);
}

.resize-handles {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.resize-handle {
  position: absolute;
  width: 8px;
  height: 8px;
  background-color: #fff;
  border: 2px solid #409EFF;
  border-radius: 50%;
  pointer-events: auto;
}

.resize-handle.top-left {
  top: -6px;
  left: -6px;
  cursor: nw-resize;
}

.resize-handle.top-right {
  top: -6px;
  right: -6px;
  cursor: ne-resize;
}

.resize-handle.bottom-left {
  bottom: -6px;
  left: -6px;
  cursor: sw-resize;
}

.resize-handle.bottom-right {
  bottom: -6px;
  right: -6px;
  cursor: se-resize;
}

.component-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.component-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.component-item:hover {
  background-color: #e7f5ff;
  border-color: #409EFF;
}

.property-content {
  overflow-y: auto;
  max-height: calc(100% - 40px);
}

.empty-property {
  text-align: center;
  padding: 60px 0;
  color: #909399;
}

.empty-property p {
  margin-top: 10px;
  margin-bottom: 0;
}
</style>