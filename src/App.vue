<template>
  <div class="form-designer-app">
    <!-- 顶部导航栏 -->
    <header class="app-header">
      <div class="header-left">
        <h1>表单设计平台</h1>
        <span class="project-name">{{ currentProject.name }}</span>
      </div>
      <div class="header-right">
        <button class="btn btn-primary" @click="saveProject">保存项目</button>
        <button class="btn btn-success" @click="previewForm">预览表单</button>
        <button class="btn" @click="newProject">新建项目</button>
      </div>
    </header>

    <!-- 主工作区 -->
    <main class="main-workspace">
      <!-- 左侧组件库 -->
      <ComponentPanel @add-component="addNewComponent" />

      <!-- 中间画布区域 -->
      <CanvasArea 
        ref="canvasRef"
        :components="formComponents"
        :selected-component="selectedComponent"
        @select-component="selectComponent"
        @update-components="updateComponents"
        @add-component="addNewComponent"
      />

      <!-- 右侧属性面板 -->
      <PropertyPanel 
        :component="selectedComponent"
        @update-property="updateComponentProperty"
      />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import ComponentPanel from './components/ComponentPanel.vue'
import CanvasArea from './components/CanvasArea.vue'
import PropertyPanel from './components/PropertyPanel.vue'

// 状态管理
const formComponents = ref([])
const selectedComponent = ref(null)
const canvasRef = ref(null)
const currentProject = ref({
  id: Date.now(),
  name: '未命名表单',
  created: new Date().toISOString()
})

// 新增组件
const addNewComponent = (componentType) => {
  const newComponent = {
    id: `component_${Date.now()}`,
    type: componentType,
    label: getDefaultLabel(componentType),
    placeholder: getDefaultPlaceholder(componentType),
    defaultValue: '',
    required: false,
    rating: 0, // 评分组件初始值
    options: componentType === 'radio' || componentType === 'checkbox' || componentType === 'select' 
      ? [{ label: '选项1', value: 'option1' }, { label: '选项2', value: 'option2' }] 
      : [],
    width: '100%',
    height: 'auto'
  }
  
  formComponents.value.push(newComponent)
  selectComponent(newComponent)
  saveToLocalStorage()
}

// 获取默认标签
const getDefaultLabel = (type) => {
  const labels = {
    text: '文本输入',
    number: '数字输入',
    radio: '单选框',
    checkbox: '多选框',
    select: '下拉选择',
    date: '日期选择',
    file: '文件上传'
  }
  return labels[type] || '新组件'
}

// 获取默认占位符
const getDefaultPlaceholder = (type) => {
  const placeholders = {
    text: '请输入文本',
    number: '请输入数字',
    radio: '',
    checkbox: '',
    select: '请选择',
    date: '请选择日期',
    file: '请选择文件'
  }
  return placeholders[type] || ''
}

// 选择组件
const selectComponent = (component) => {
  selectedComponent.value = component
}

// 更新组件属性
const updateComponentProperty = (property, value) => {
  if (selectedComponent.value) {
    selectedComponent.value[property] = value
    saveToLocalStorage()
  }
}

// 更新组件列表
const updateComponents = (newComponents) => {
  formComponents.value = newComponents
  saveToLocalStorage()
}

// 保存项目
const saveProject = () => {
  saveToLocalStorage()
  alert('项目已保存到本地浏览器!')
}

// 预览表单
const previewForm = () => {
  const previewWindow = window.open('', '_blank')
  if (previewWindow) {
    let formContent = ''
    
    formComponents.value.forEach(component => {
      let componentHtml = `<div style="margin-bottom: 20px;">`
      componentHtml += `<label style="display: block; margin-bottom: 8px; font-weight: 500;">${component.label}`
      if (component.required) {
        componentHtml += `<span style="color: #F56C6C;"> *</span>`
      }
      componentHtml += `</label>`
      
      switch (component.type) {
        case 'text':
        case 'number':
          componentHtml += `<input type="${component.type}" placeholder="${component.placeholder || ''}" style="width: 100%; padding: 8px 12px; border: 1px solid #DCDFE6; border-radius: 4px; font-size: 14px;" />`
          break
        case 'textarea':
          componentHtml += `<textarea placeholder="${component.placeholder || ''}" style="width: 100%; padding: 8px 12px; border: 1px solid #DCDFE6; border-radius: 4px; font-size: 14px; min-height: 80px; resize: vertical;" ></textarea>`
          break
        case 'radio':
          componentHtml += `<div>`
          component.options.forEach((option, index) => {
            componentHtml += `<label style="display: block; margin-bottom: 4px;"><input type="radio" name="radio_${component.id}" value="${option.value}" /> ${option.label}</label>`
          })
          componentHtml += `</div>`
          break
        case 'checkbox':
          componentHtml += `<div>`
          component.options.forEach((option, index) => {
            componentHtml += `<label style="display: block; margin-bottom: 4px;"><input type="checkbox" value="${option.value}" /> ${option.label}</label>`
          })
          componentHtml += `</div>`
          break
        case 'select':
          componentHtml += `<select style="width: 100%; padding: 8px 12px; border: 1px solid #DCDFE6; border-radius: 4px; font-size: 14px;">`
          componentHtml += `<option value="">${component.placeholder || '请选择'}</option>`
          component.options.forEach((option, index) => {
            componentHtml += `<option value="${option.value}">${option.label}</option>`
          })
          componentHtml += `</select>`
          break
        case 'date':
          componentHtml += `<input type="date" style="width: 100%; padding: 8px 12px; border: 1px solid #DCDFE6; border-radius: 4px; font-size: 14px;" />`
          break
        case 'file':
          componentHtml += `<input type="file" style="width: 100%; padding: 8px 12px;" />`
          break
        case 'rating':
          componentHtml += `<div class="rating" style="font-size: 24px; cursor: pointer;">`
          for (let i = 1; i <= 5; i++) {
            componentHtml += `<span class="star" onclick="rateStar(this, ${i})" onmouseenter="hoverStar(this, ${i})" onmouseleave="leaveStar(this)">★</span>`
          }
          componentHtml += `</div>`
          break
      }
      
      componentHtml += `</div>`
      formContent += componentHtml
    })
    
    const previewHtml = `
      <html>
      <head>
        <title>表单预览</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
          .rating { font-size: 24px; cursor: pointer; }
          .star { color: #DCDFE6; transition: color 0.3s; }
          .star:hover, .star.active { color: #FFD700; }
        </style>
        <script>
          let currentRating = 0;
          function rateStar(element, rating) {
            currentRating = rating;
            highlightStars(element, rating);
          }
          function hoverStar(element, rating) {
            highlightStars(element, rating);
          }
          function leaveStar(element) {
            highlightStars(element, currentRating);
          }
          function highlightStars(element, rating) {
            const stars = element.parentElement.querySelectorAll('.star');
            stars.forEach((star, index) => {
              if (index + 1 <= rating) {
                star.classList.add('active');
              } else {
                star.classList.remove('active');
              }
            });
          }
        <\/script>
      </head>
      <body>
        <h1>表单预览</h1>
        <div id="preview-content">${formContent}</div>
      </body>
      </html>`
    previewWindow.document.write(previewHtml)
    previewWindow.document.close()
  }
}

// 新建项目
const newProject = () => {
  if (confirm('确定要新建项目吗?当前未保存的更改将丢失。')) {
    formComponents.value = []
    selectedComponent.value = null
    currentProject.value = {
      id: Date.now(),
      name: '未命名表单',
      created: new Date().toISOString()
    }
    localStorage.removeItem('form_designer_project')
  }
}

// 保存到本地存储
const saveToLocalStorage = () => {
  const projectData = {
    project: currentProject.value,
    components: formComponents.value
  }
  localStorage.setItem('form_designer_project', JSON.stringify(projectData))
}

// 从本地存储加载
const loadFromLocalStorage = () => {
  const savedData = localStorage.getItem('form_designer_project')
  if (savedData) {
    const projectData = JSON.parse(savedData)
    currentProject.value = projectData.project
    formComponents.value = projectData.components
  }
}

// 生命周期
onMounted(() => {
  loadFromLocalStorage()
})
</script>

<style scoped>
.form-designer-app {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #F5F7FA;
}

.app-header {
  height: 60px;
  background-color: #409EFF;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.header-left h1 {
  font-size: 20px;
  font-weight: 600;
  margin-right: 20px;
}

.header-left {
  display: flex;
  align-items: center;
}

.project-name {
  background-color: rgba(255, 255, 255, 0.2);
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 14px;
}

.header-right {
  display: flex;
  gap: 10px;
}

.main-workspace {
  flex: 1;
  display: flex;
  overflow: hidden;
}
</style>
