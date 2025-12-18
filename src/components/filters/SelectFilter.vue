<template>
  <div class="filter-component select-filter">
    <label class="filter-label">{{ label }}</label>
    <el-select
      v-model="selectedValue"
      placeholder="请选择"
      style="width: 100%"
      @change="handleChange"
    >
      <el-option
        v-for="option in options"
        :key="option.value"
        :label="option.label"
        :value="option.value"
      />
    </el-select>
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

const label = ref(props.item.config?.label || '下拉选择')
const selectedValue = ref(null)
const options = ref(props.item.config?.options || [
  { value: 'option1', label: '选项 1' },
  { value: 'option2', label: '选项 2' },
  { value: 'option3', label: '选项 3' },
  { value: 'option4', label: '选项 4' }
])

const handleChange = (value) => {
  console.log('下拉筛选器变化:', value)
  ElMessage.info(`选择的值: ${value}`)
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
