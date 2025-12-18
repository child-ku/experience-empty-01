<template>
  <div class="filter-component date-picker">
    <label class="filter-label">{{ label }}</label>
    <el-date-picker
      v-model="selectedDate"
      type="date"
      placeholder="选择日期"
      style="width: 100%"
      @change="handleChange"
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

const label = ref(props.item.config?.label || '日期选择')
const selectedDate = ref(null)

const handleChange = (date) => {
  console.log('日期选择器变化:', date)
  ElMessage.info(`选择的日期: ${date ? date.toLocaleDateString() : '未选择'}`)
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
