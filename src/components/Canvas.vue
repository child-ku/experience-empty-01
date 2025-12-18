<template>
  <div class="canvas-container">
    <div class="canvas-header">
      <h3>画布预览</h3>
      <a-space>
        <a-button size="small" @click="loadSavedForm">加载保存</a-button>
      </a-space>
    </div>
    <div 
      class="canvas" 
      ref="canvasRef"
      @drop="handleDrop"
      @dragover="handleDragOver"
    >
      <div
        v-for="component in formComponents"
        :key="component.id"
        :class="['component-wrapper', { selected: selectedId === component.id }]"
        @click="selectComponent(component)"
      >
        <div class="component-actions">
          <a-button
            size="small"
            type="text"
            danger
            @click.stop="deleteComponent(component.id)"
          >
            删除
          </a-button>
        </div>
        <ComponentRenderer :component="component" />
      </div>
      <div v-if="formComponents.length === 0" class="empty-canvas">
        <a-empty description="从左侧拖拽组件到此处开始设计" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import ComponentRenderer from './ComponentRenderer.vue'
import { generateId } from '../utils'

const emit = defineEmits(['select-component'])
const canvasRef = ref(null)
// 暴露给父组件的组件列表
const formComponents = ref([])
const selectedId = ref(null)

const addComponent = (type) => {
  const newComponent = {
    id: generateId(),
    type: type,
    label: getDefaultLabel(type),
    placeholder: getDefaultPlaceholder(type),
    required: false,
    options: type === 'radio' || type === 'checkbox' || type === 'select' ? ['选项1', '选项2', '选项3'] : [],
    value: ''
  }
  formComponents.value.push(newComponent)
  selectComponent(newComponent)
}

const getDefaultLabel = (type) => {
  const labels = {
    text: '文本输入',
    number: '数字输入',
    radio: '单选框',
    checkbox: '多选框',
    select: '下拉选择',
    date: '日期选择',
    file: '文件上传',
    textarea: '多行文本',
    paragraph: '段落文本',
    divider: '分割线'
  }
  return labels[type] || '新组件'
}

const getDefaultPlaceholder = (type) => {
  const placeholders = {
    text: '请输入文本',
    number: '请输入数字',
    textarea: '请输入内容'
  }
  return placeholders[type] || ''
}

const selectComponent = (component) => {
  selectedId.value = component.id
  emit('select-component', component)
}

const updateComponent = (id, properties) => {
  const index = formComponents.value.findIndex(comp => comp.id === id)
  if (index !== -1) {
    formComponents.value[index] = { ...formComponents.value[index], ...properties }
    emit('select-component', formComponents.value[index])
  }
}

const deleteComponent = (id) => {
  const index = formComponents.value.findIndex(comp => comp.id === id)
  if (index !== -1) {
    formComponents.value.splice(index, 1)
    selectedId.value = null
    emit('select-component', null)
    message.success('组件已删除')
  }
}

const getFormData = () => {
  return {
    components: formComponents.value,
    created: new Date().toISOString()
  }
}

const loadSavedForm = () => {
  const savedData = localStorage.getItem('formDesignerData')
  if (savedData) {
    const parsed = JSON.parse(savedData)
    formComponents.value = parsed.components || []
    message.success('表单已加载')
  } else {
    message.warning('没有找到保存的表单')
  }
}

const clearForm = () => {
  formComponents.value = []
  selectedId.value = null
  emit('select-component', null)
  message.success('画布已清空')
}

const handleDragOver = (event) => {
  event.preventDefault()
  event.dataTransfer.dropEffect = 'copy'
}

const handleDrop = (event) => {
  event.preventDefault()
  const componentType = event.dataTransfer.getData('componentType')
  if (componentType) {
    addComponent(componentType)
  }
}

onMounted(() => {
  // 尝试加载保存的表单
  loadSavedForm()
})

// 暴露给父组件的方法
defineExpose({
  addComponent,
  updateComponent,
  deleteComponent,
  getFormData,
  loadSavedForm,
  clearForm,
  formComponents
})
</script>

<style scoped>
.canvas-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #fafafa;
}

.canvas-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background-color: white;
  border-bottom: 1px solid #e8e8e8;
}

.canvas-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.canvas {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.component-wrapper {
  margin-bottom: 16px;
  padding: 12px;
  border: 2px solid transparent;
  border-radius: 4px;
  background-color: white;
  cursor: pointer;
  transition: all 0.3s;
}

.component-wrapper:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.component-wrapper.selected {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.component-actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 8px;
}

.empty-canvas {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}
</style>
