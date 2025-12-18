<template>
  <div class="component-panel">
    <h3>组件库</h3>
    <div class="component-list">
      <a-card
        v-for="component in components"
        :key="component.type"
        hoverable
        class="component-item"
        @click="handleAddComponent(component.type)"
        draggable="true"
        @dragstart="handleDragStart($event, component.type)"
      >
        <template #cover>
          <div class="component-icon">{{ component.icon }}</div>
        </template>
        <a-card-meta :title="component.label" />
      </a-card>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const emit = defineEmits(['add-component'])

const components = [
  { type: 'text', label: '文本输入', icon: '📝' },
  { type: 'number', label: '数字输入', icon: '🔢' },
  { type: 'radio', label: '单选框', icon: '🔘' },
  { type: 'checkbox', label: '多选框', icon: '☑️' },
  { type: 'select', label: '下拉选择', icon: '📋' },
  { type: 'date', label: '日期选择', icon: '📅' },
  { type: 'file', label: '文件上传', icon: '📁' },
  { type: 'textarea', label: '多行文本', icon: '📄' },
  { type: 'paragraph', label: '段落文本', icon: '📝' },
  { type: 'divider', label: '分割线', icon: '📏' }
]

const handleAddComponent = (type) => {
  emit('add-component', type)
}

const handleDragStart = (event, type) => {
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.setData('componentType', type)
}
</script>

<style scoped>
.component-panel {
  width: 280px;
  background-color: white;
  border-right: 1px solid #e8e8e8;
  padding: 16px;
  overflow-y: auto;
}

.component-panel h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
}

.component-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.component-item {
  cursor: pointer;
  transition: all 0.3s;
}

.component-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.component-icon {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  background-color: #f0f2f5;
}
</style>
