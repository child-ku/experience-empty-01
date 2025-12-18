<template>
  <div class="filter-component">
    <el-date-picker
      v-if="type === 'filter-date'"
      v-model="dateValue"
      type="date"
      placeholder="选择日期"
      style="width: 100%"
      @change="handleFilterChange"
    />
    <el-select
      v-if="type === 'filter-select'"
      v-model="selectValue"
      placeholder="请选择"
      style="width: 100%"
      @change="handleFilterChange"
    >
      <el-option
        v-for="item in selectOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-input
      v-if="type === 'filter-search'"
      v-model="searchValue"
      placeholder="请输入搜索内容"
      style="width: 100%"
      @input="handleFilterChange"
      @keyup.enter="handleFilterChange"
    >
      <template #prefix>
        <el-icon><Search /></el-icon>
      </template>
    </el-input>
    <el-input-number
      v-if="type === 'filter-range'"
      v-model="rangeValue"
      :min="0"
      :max="1000"
      placeholder="数值范围"
      style="width: 100%"
      @change="handleFilterChange"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Search } from '@element-plus/icons-vue'

const props = defineProps({
  type: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['change'])

const dateValue = ref(null)
const selectValue = ref('')
const searchValue = ref('')
const rangeValue = ref(null)

const selectOptions = [
  { value: 'option1', label: '选项1' },
  { value: 'option2', label: '选项2' },
  { value: 'option3', label: '选项3' },
  { value: 'option4', label: '选项4' }
]

const handleFilterChange = () => {
  let value
  switch (props.type) {
    case 'filter-date':
      value = dateValue.value
      break
    case 'filter-select':
      value = selectValue.value
      break
    case 'filter-search':
      value = searchValue.value
      break
    case 'filter-range':
      value = rangeValue.value
      break
    default:
      value = null
  }
  emit('change', props.type, value)
}
</script>

<style scoped>
.filter-component {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>