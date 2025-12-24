<template>
  <div class="preview-page">
    <div class="preview-header">
      <div class="header-left">
        <button @click="goBack" class="back-btn">← 返回</button>
        <h1>{{ formTitle }}</h1>
      </div>
      <div class="header-right">
        <button @click="submitForm" class="submit-btn">提交</button>
      </div>
    </div>
    <div class="preview-content">
      <div class="form-container">
        <div class="form-header">
          <h1>{{ formTitle }}</h1>
          <p>{{ formDescription }}</p>
        </div>
        <form @submit.prevent="submitForm" class="form-body">
          <div v-for="component in formComponents" :key="component.id" class="form-component">
            <label v-if="component.label" class="form-label">
              {{ component.label }}
              <span v-if="component.required" class="required">*</span>
            </label>
            <component-renderer
              :component="component"
              :is-preview="true"
              v-model="formData[component.fieldName]"
            />
            <div v-if="errors[component.fieldName]" class="error-message">{{ errors[component.fieldName] }}</div>
          </div>
          <div class="submit-container">
            <button type="submit" class="submit-btn">提交</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import ComponentRenderer from '../components/ComponentRenderer.vue'

const router = useRouter()
const route = useRoute()
const store = useStore()

const formTitle = ref('')
const formDescription = ref('')
const formComponents = ref([])
const formData = ref({})
const errors = ref({})

const formId = route.params.id

const goBack = () => {
  router.push('/')
}

const submitForm = () => {
  // 表单验证
  const validationErrors = {}
  formComponents.value.forEach(component => {
    if (component.required && !formData.value[component.fieldName]) {
      validationErrors[component.fieldName] = '此字段为必填项'
    }
    // 其他验证规则...
  })
  errors.value = validationErrors
  if (Object.keys(validationErrors).length > 0) {
    return
  }
  // 提交表单数据
  console.log('表单数据:', formData.value)
  alert('表单提交成功！')
  // 可以在这里对接API提交数据
}

const loadForm = () => {
  if (formId === 'preview') {
    // 预览模式，从localStorage获取
    const previewForm = JSON.parse(localStorage.getItem('previewForm'))
    if (previewForm) {
      formTitle.value = previewForm.title
      formDescription.value = previewForm.description
      formComponents.value = previewForm.components || []
    }
  } else {
    // 查看已保存的表单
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
.preview-page {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.preview-header {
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

.header-left h1 {
  font-size: 20px;
  color: #333;
  margin: 0;
}

.header-right {
  display: flex;
  gap: 15px;
}

.submit-btn {
  background-color: #67c23a;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.submit-btn:hover {
  background-color: #85ce61;
}

.preview-content {
  padding: 40px 20px;
  display: flex;
  justify-content: center;
}

.form-container {
  max-width: 800px;
  width: 100%;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.form-header {
  background-color: #409eff;
  color: white;
  padding: 40px;
  text-align: center;
}

.form-header h1 {
  font-size: 28px;
  margin-bottom: 10px;
  font-weight: bold;
}

.form-header p {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

.form-body {
  padding: 40px;
}

.form-component {
  margin-bottom: 25px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.required {
  color: #f56c6c;
  margin-left: 5px;
}

.error-message {
  color: #f56c6c;
  font-size: 14px;
  margin-top: 5px;
}

.submit-container {
  text-align: center;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.submit-container .submit-btn {
  font-size: 16px;
  padding: 12px 30px;
}
</style>