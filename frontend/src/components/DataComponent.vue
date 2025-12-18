<template>
  <div class="data-component">
    <el-table
      v-if="type === 'data-table' && data.length > 0"
      :data="data"
      border
      stripe
      style="width: 100%"
      max-height="100%"
    >
      <el-table-column
        v-for="(key, index) in Object.keys(data[0])"
        :key="index"
        :prop="key"
        :label="key"
        :min-width="120"
        show-overflow-tooltip
      />
    </el-table>
    <div v-if="type === 'data-table' && data.length === 0" class="empty-data">
      <el-icon size="32" color="#909399"><Reading /></el-icon>
      <p>暂无数据，请选择数据源</p>
    </div>
    <div v-if="type === 'data-text'" class="text-component">
      <el-input
        v-model="textContent"
        type="textarea"
        :rows="6"
        placeholder="请输入文本内容"
        style="width: 100%"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { Reading } from '@element-plus/icons-vue'

const props = defineProps({
  type: {
    type: String,
    required: true
  },
  data: {
    type: Array,
    default: () => []
  }
})

const textContent = ref('')

watch(() => props.data, (newData) => {
  if (props.type === 'data-text' && newData.length > 0) {
    textContent.value = JSON.stringify(newData, null, 2)
  }
}, { deep: true })
</script>

<style scoped>
.data-component {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.empty-data {
  text-align: center;
  padding: 40px 0;
  color: #909399;
}

.empty-data p {
  margin-top: 10px;
  margin-bottom: 0;
}

.text-component {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>