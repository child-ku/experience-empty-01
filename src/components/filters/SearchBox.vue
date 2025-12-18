<template>
  <div class="filter-component search-box">
    <label class="filter-label">{{ label }}</label>
    <el-input
      v-model="searchText"
      placeholder="请输入搜索内容"
      prefix-icon="el-icon-search"
      style="width: 100%"
      @input="handleInput"
      @keyup.enter="handleSearch"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
})

const label = ref(props.item.config?.label || '搜索框')
const searchText = ref('')

const handleInput = (value) => {
  console.log('搜索框输入:', value)
}

const handleSearch = () => {
  console.log('执行搜索:', searchText.value)
  ElMessage.success(`搜索关键词: ${searchText.value}`)
}
</script>

<style scoped>
.filter-component {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 10px;
}

.filter-label {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 8px;
}
</style>
