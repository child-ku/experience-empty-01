<template>
  <div class="form-list">
    <div class="header">
      <h1>表单列表</h1>
      <button @click="createNewForm" class="create-btn">创建新表单</button>
    </div>
    <div class="form-cards">
      <div v-for="form in forms" :key="form.id" class="form-card">
        <div class="card-header">
          <h3>{{ form.title }}</h3>
          <span class="date">{{ formatDate(form.createdAt) }}</span>
        </div>
        <div class="card-body">
          <p>{{ form.description }}</p>
        </div>
        <div class="card-actions">
          <button @click="editForm(form.id)" class="edit-btn">编辑</button>
          <button @click="previewForm(form.id)" class="preview-btn">预览</button>
          <button @click="deleteForm(form.id)" class="delete-btn">删除</button>
        </div>
      </div>
      <div v-if="forms.length === 0" class="empty-state">
        <p>还没有任何表单，点击上方按钮创建第一个表单吧！</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'

const router = useRouter()
const store = useStore()
const forms = ref([])

const createNewForm = () => {
  router.push('/design')
}

const editForm = (id) => {
  router.push(`/design/${id}`)
}

const previewForm = (id) => {
  router.push(`/preview/${id}`)
}

const deleteForm = (id) => {
  if (confirm('确定要删除这个表单吗？')) {
    store.dispatch('deleteForm', id)
    loadForms()
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const loadForms = () => {
  forms.value = store.getters.getAllForms
}

onMounted(() => {
  loadForms()
})
</script>

<style scoped>
.form-list {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.header h1 {
  font-size: 24px;
  color: #333;
}

.create-btn {
  background-color: #409eff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.create-btn:hover {
  background-color: #66b1ff;
}

.form-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.form-card {
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
}

.form-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.card-header h3 {
  font-size: 18px;
  color: #333;
  margin: 0;
}

.card-header .date {
  font-size: 12px;
  color: #999;
}

.card-body p {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 20px;
}

.card-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.edit-btn, .preview-btn, .delete-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s;
}

.edit-btn {
  background-color: #409eff;
  color: white;
}

.edit-btn:hover {
  background-color: #66b1ff;
}

.preview-btn {
  background-color: #67c23a;
  color: white;
}

.preview-btn:hover {
  background-color: #85ce61;
}

.delete-btn {
  background-color: #f56c6c;
  color: white;
}

.delete-btn:hover {
  background-color: #f78989;
}

.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 100px 0;
  color: #999;
  font-size: 16px;
}
</style>