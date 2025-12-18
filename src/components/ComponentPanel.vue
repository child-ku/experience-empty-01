<template>
  <div class="component-panel">
    <div class="panel-header">
      <h3>组件库</h3>
    </div>
    <div class="panel-content">
      <!-- 基础输入组件 -->
      <div class="component-group">
        <div class="group-title">基础输入</div>
        <div 
          v-for="component in basicComponents" 
          :key="component.type"
          class="component-item"
          @click="addComponent(component.type)"
          draggable="true"
          @dragstart="onDragStart($event, component.type)"
        >
          <span class="component-icon">{{ component.icon }}</span>
          <span class="component-name">{{ component.name }}</span>
        </div>
      </div>

      <!-- 选择组件 -->
      <div class="component-group">
        <div class="group-title">选择组件</div>
        <div 
          v-for="component in selectComponents" 
          :key="component.type"
          class="component-item"
          @click="addComponent(component.type)"
          draggable="true"
          @dragstart="onDragStart($event, component.type)"
        >
          <span class="component-icon">{{ component.icon }}</span>
          <span class="component-name">{{ component.name }}</span>
        </div>
      </div>

      <!-- 高级组件 -->
      <div class="component-group">
        <div class="group-title">高级组件</div>
        <div 
          v-for="component in advancedComponents" 
          :key="component.type"
          class="component-item"
          @click="addComponent(component.type)"
          draggable="true"
          @dragstart="onDragStart($event, component.type)"
        >
          <span class="component-icon">{{ component.icon }}</span>
          <span class="component-name">{{ component.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const emit = defineEmits(['add-component'])

// 基础输入组件
const basicComponents = [
  { type: 'text', name: '文本输入', icon: '📝' },
  { type: 'number', name: '数字输入', icon: '🔢' },
  { type: 'textarea', name: '多行文本', icon: '📄' }
]

// 选择组件
const selectComponents = [
  { type: 'radio', name: '单选框', icon: '🔘' },
  { type: 'checkbox', name: '多选框', icon: '☑️' },
  { type: 'select', name: '下拉选择', icon: '📋' }
]

// 高级组件
const advancedComponents = [
  { type: 'date', name: '日期选择', icon: '📅' },
  { type: 'file', name: '文件上传', icon: '📎' },
  { type: 'rating', name: '评分组件', icon: '⭐' }
]

// 添加组件
const addComponent = (componentType) => {
  emit('add-component', componentType)
}

// 拖拽开始
const onDragStart = (event, componentType) => {
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.setData('componentType', componentType)
}
</script>

<style scoped>
.component-panel {
  width: 280px;
  background-color: white;
  border-right: 1px solid #DCDFE6;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  padding: 16px;
  border-bottom: 1px solid #DCDFE6;
  background-color: #F5F7FA;
}

.panel-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.component-group {
  margin-bottom: 24px;
}

.group-title {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 12px;
  padding: 0 8px;
}

.component-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  background-color: #F5F7FA;
  border: 1px solid #E4E7ED;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.component-item:hover {
  background-color: #ECF5FF;
  border-color: #409EFF;
  transform: translateX(4px);
}

.component-icon {
  font-size: 20px;
  margin-right: 12px;
}

.component-name {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}
</style>
