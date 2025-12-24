<template>
  <div class="design-page">
    <div class="design-header">
      <div class="header-left">
        <button @click="goBack" class="back-btn">← 返回</button>
        <input
          v-model="formTitle"
          placeholder="表单标题"
          class="form-title-input"
        />
      </div>
      <div class="header-right">
        <button @click="saveForm" class="save-btn">保存</button>
        <button @click="previewForm" class="preview-btn">预览</button>
      </div>
    </div>
    <div class="design-content">
      <div class="component-panel">
        <h3>组件库</h3>
        <div class="component-list">
          <div
            v-for="component in componentLibrary"
            :key="component.type"
            @click="addFormComponent(component)"
            class="component-item"
          >
            <span class="component-icon">{{ component.icon }}</span>
            <span class="component-name">{{ component.name }}</span>
          </div>
        </div>
      </div>
      <div class="canvas-panel">
        <div class="canvas-header">
          <h3>表单画布</h3>
        </div>
        <div class="canvas-content">
          <div class="form-container">
            <div v-for="component in formComponents" :key="component.id" class="form-component">
              <div class="component-header" @click="selectComponent(component.id)">
                <span class="component-title">{{ component.label }}</span>
                <span class="component-type">{{ component.type }}</span>
              </div>
              <div class="component-body">
                <component-renderer
                  :component="component"
                  :is-preview="false"
                />
              </div>
            </div>
            <div v-if="formComponents.length === 0" class="empty-canvas">
              <p>从左侧组件库拖拽或点击组件添加到画布</p>
            </div>
          </div>
        </div>
      </div>
      <div class="property-panel">
        <h3>属性面板</h3>
        <div v-if="selectedComponent" class="property-content">
          <div class="property-group">
            <label>标签</label>
            <input
              v-model="selectedComponent.label"
              @input="updateComponent"
              placeholder="请输入标签"
            />
          </div>
          <div class="property-group">
            <label>字段名</label>
            <input
              v-model="selectedComponent.fieldName"
              @input="updateComponent"
              placeholder="请输入字段名"
            />
          </div>
          <div class="property-group">
            <label>提示文字</label>
            <input
              v-model="selectedComponent.placeholder"
              @input="updateComponent"
              placeholder="请输入提示文字"
            />
          </div>
          <div class="property-group">
            <label>是否必填</label>
            <input
              type="checkbox"
              v-model="selectedComponent.required"
              @change="updateComponent"
            />
          </div>
          <div class="property-group" v-if="selectedComponent.type === 'select' || selectedComponent.type === 'radio' || selectedComponent.type === 'checkbox'">
            <label>选项</label>
            <div class="options-container">
              <div v-for="(option, index) in selectedComponent.options" :key="index" class="option-item">
                <input
                  v-model="option.label"
                  @input="updateComponent"
                  placeholder="选项名称"
                />
                <input
                  v-model="option.value"
                  @input="updateComponent"
                  placeholder="选项值"
                />
                <button @click="deleteOption(index)" class="delete-option-btn">×</button>
              </div>
              <button @click="addOption" class="add-option-btn">+ 添加选项</button>
            </div>
          </div>
          <div class="property-actions">
            <button @click="deleteComponent" class="delete-component-btn">删除组件</button>
          </div>
        </div>
        <div v-else class="empty-property">
          <p>请选择一个组件来编辑属性</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import ComponentRenderer from '../components/ComponentRenderer.vue'

const router = useRouter()
const route = useRoute()
const store = useStore()

const formTitle = ref('')
const formDescription = ref('')
const formComponents = ref([])
const selectedComponent = ref(null)
const componentLibrary = ref([
  { type: 'text', name: '单行文本', icon: '📝' },
  { type: 'number', name: '数字', icon: '🔢' },
  { type: 'radio', name: '单选框', icon: '🔘' },
  { type: 'checkbox', name: '多选框', icon: '☑️' },
  { type: 'select', name: '下拉选择', icon: '📋' },
  { type: 'date', name: '日期选择', icon: '📅' },
  { type: 'file', name: '文件上传', icon: '📎' }
])

const formId = route.params.id
let isEditMode = false

const goBack = () => {
  router.push('/')
}

const saveForm = () => {
  if (!formTitle.value.trim()) {
    alert('请输入表单标题')
    return
  }
  const form = {
    id: formId || Date.now().toString(),
    title: formTitle.value,
    description: formDescription.value,
    components: formComponents.value,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  if (isEditMode) {
    store.dispatch('updateForm', { id: formId, form })
  } else {
    store.dispatch('addForm', form)
  }
  alert('表单保存成功')
  router.push('/')
}

const previewForm = () => {
  const tempForm = {
    id: 'preview',
    title: formTitle.value,
    description: formDescription.value,
    components: formComponents.value
  }
  // 保存到localStorage用于预览
  localStorage.setItem('previewForm', JSON.stringify(tempForm))
  router.push('/preview/preview')
}

const addFormComponent = (componentType) => {
  const newComponent = {
    id: Date.now().toString(),
    type: componentType.type,
    label: componentType.name,
    fieldName: componentType.type + Date.now(),
    placeholder: '',
    required: false,
    options: []
  }
  // 默认选项
  if (newComponent.type === 'radio' || newComponent.type === 'checkbox' || newComponent.type === 'select') {
    newComponent.options = [
      { label: '选项1', value: 'option1' },
      { label: '选项2', value: 'option2' }
    ]
  }
  formComponents.value.push(newComponent)
}

const selectComponent = (id) => {
  const component = formComponents.value.find(c => c.id === id)
  if (component) {
    selectedComponent.value = JSON.parse(JSON.stringify(component))
  }
}

const updateComponent = () => {
  const index = formComponents.value.findIndex(c => c.id === selectedComponent.value.id)
  if (index !== -1) {
    formComponents.value[index] = JSON.parse(JSON.stringify(selectedComponent.value))
  }
}

const deleteComponent = () => {
  if (selectedComponent.value) {
    formComponents.value = formComponents.value.filter(c => c.id !== selectedComponent.value.id)
    selectedComponent.value = null
  }
}

const addOption = () => {
  if (selectedComponent.value) {
    selectedComponent.value.options.push({
      label: '新选项',
      value: 'newOption' + Date.now()
    })
    updateComponent()
  }
}

const deleteOption = (index) => {
  if (selectedComponent.value) {
    selectedComponent.value.options.splice(index, 1)
    updateComponent()
  }
}

const loadForm = () => {
  if (formId && formId !== 'preview') {
    isEditMode = true
    const form = store.getters.getFormById(formId)
    if (form) {
      formTitle.value = form.title
      formDescription.value = form.description
      formComponents.value = form.components || []
    }
  }
}

onMounted(() => {
  loadForm()
})
</script>

<style scoped>
.design-page {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.design-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.back-btn {
  background-color: #e6f2ff;
  color: #409eff;
  border: none;
  padding: 8px 15px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.back-btn:hover {
  background-color: #66b1ff;
  color: white;
}

.form-title-input {
  font-size: 20px;
  font-weight: bold;
  border: none;
  outline: none;
  padding: 5px 10px;
  min-width: 300px;
  color: #333;
}

.header-right {
  display: flex;
  gap: 15px;
}

.save-btn, .preview-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.save-btn {
  background-color: #67c23a;
  color: white;
}

.save-btn:hover {
  background-color: #85ce61;
}

.preview-btn {
  background-color: #409eff;
  color: white;
}

.preview-btn:hover {
  background-color: #66b1ff;
}

.design-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.component-panel {
  width: 250px;
  background-color: white;
  border-right: 1px solid #eee;
  padding: 20px;
  overflow-y: auto;
}

.component-panel h3 {
  font-size: 16px;
  margin-bottom: 15px;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
}

.component-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.component-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border: 1px solid #eee;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  background-color: #fafafa;
}

.component-item:hover {
  border-color: #409eff;
  background-color: #e6f2ff;
}

.component-icon {
  font-size: 20px;
}

.component-name {
  font-size: 14px;
  color: #333;
}

.canvas-panel {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.canvas-header {
  background-color: white;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.canvas-header h3 {
  font-size: 16px;
  color: #333;
  margin: 0;
}

.canvas-content {
  background-color: white;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.form-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px;
  background-color: #fafafa;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.form-component {
  margin-bottom: 25px;
  padding: 15px;
  background-color: white;
  border: 1px solid #eee;
  border-radius: 4px;
  transition: all 0.3s;
}

.form-component:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.component-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
  cursor: pointer;
}

.component-title {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.component-type {
  font-size: 12px;
  color: #999;
  background-color: #f0f0f0;
  padding: 2px 6px;
  border-radius: 4px;
}

.component-body {
  padding: 10px 0;
}

.empty-canvas {
  text-align: center;
  padding: 100px 0;
  color: #999;
  font-size: 16px;
}

.property-panel {
  width: 300px;
  background-color: white;
  border-left: 1px solid #eee;
  padding: 20px;
  overflow-y: auto;
}

.property-panel h3 {
  font-size: 16px;
  margin-bottom: 15px;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
}

.property-content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.property-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.property-group label {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.property-group input {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
}

.property-group input:focus {
  border-color: #409eff;
}

.options-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-item {
  display: flex;
  gap: 10px;
  align-items: center;
}

.option-item input {
  flex: 1;
}

.delete-option-btn {
  background-color: #f56c6c;
  color: white;
  border: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-option-btn {
  background-color: #f0f0f0;
  color: #666;
  border: none;
  padding: 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  text-align: center;
  margin-top: 5px;
}

.add-option-btn:hover {
  background-color: #e0e0e0;
}

.property-actions {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.delete-component-btn {
  background-color: #f56c6c;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.delete-component-btn:hover {
  background-color: #f78989;
}

.empty-property {
  text-align: center;
  padding: 50px 0;
  color: #999;
  font-size: 14px;
}
</style>