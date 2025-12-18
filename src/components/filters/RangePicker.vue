<template>
  <div class="filter-component range-picker">
    <label class="filter-label">{{ label }}</label>
    <div class="range-inputs">
      <el-input-number
        v-model="minValue"
        :min="0"
        :max="maxValue"
        placeholder="最小值"
        style="width: 45%"
        @change="handleChange"
      />
      <span class="range-separator">-</span>
      <el-input-number
        v-model="maxValue"
        :min="minValue"
        :max="10000"
        placeholder="最大值"
        style="width: 45%"
        @change="handleChange"
      />
    </div>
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

const label = ref(props.item.config?.label || '数值范围')
const minValue = ref(null)
const maxValue = ref(null)

const handleChange = () => {
  console.log('数值范围变化:', { min: minValue.value, max: maxValue.value })
  ElMessage.info(`范围: ${minValue.value || 0} - ${maxValue.value || 10000}`)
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

.range-inputs {
  display: flex;
  align-items: center;
  gap: 10px;
}

.range-separator {
  color: #909399;
  font-weight: 600;
}
</style>
