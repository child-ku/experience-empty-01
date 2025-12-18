<template>
  <div class="form-designer-app">
    <a-layout style="height: 100vh">
      <a-layout-header class="header">
        <div class="logo">表单设计器平台</div>
        <a-space>
          <a-button type="primary" @click="saveForm">保存表单</a-button>
          <a-button @click="previewForm">预览表单</a-button>
          <a-button @click="clearForm">清空画布</a-button>
        </a-space>
      </a-layout-header>
      <a-layout>
        <ComponentPanel @add-component="addComponent" />
        <Canvas @select-component="selectComponent" ref="canvasRef" />
        <PropertyPanel :selected-component="selectedComponent" @update-component="updateComponent" />
      </a-layout>
    </a-layout>

    <a-modal
      v-model:open="previewVisible"
      title="表单预览"
      :footer="null"
      width="800px"
    >
      <FormRenderer :form-components="canvasRef ? canvasRef.formComponents : []" />
    </a-modal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ComponentPanel from './components/ComponentPanel.vue'
import Canvas from './components/Canvas.vue'
import PropertyPanel from './components/PropertyPanel.vue'
import FormRenderer from './components/FormRenderer.vue'
import { message } from 'ant-design-vue'

const canvasRef = ref(null)
const selectedComponent = ref(null)
const previewVisible = ref(false)

const addComponent = (componentType) => {
  canvasRef.value?.addComponent(componentType)
}

const selectComponent = (component) => {
  selectedComponent.value = component
}

const updateComponent = (id, properties) => {
  canvasRef.value?.updateComponent(id, properties)
}

const saveForm = () => {
  const formData = canvasRef.value?.getFormData()
  localStorage.setItem('formDesignerData', JSON.stringify(formData))
  message.success('表单保存成功！')
}

const previewForm = () => {
  previewVisible.value = true
}

const clearForm = () => {
  canvasRef.value?.clearForm()
  selectedComponent.value = null
  message.info('画布已清空')
}
</script>

<style scoped>
.form-designer-app {
  width: 100%;
  height: 100%;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  background-color: #001529;
}

.logo {
  color: white;
  font-size: 20px;
  font-weight: bold;
}
</style>
