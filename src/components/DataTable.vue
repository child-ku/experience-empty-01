<template>
  <div class="data-table-container">
    <el-table 
      v-if="tableData.length > 0" 
      :data="tableData" 
      border 
      stripe 
      style="width: 100%" 
      max-height="100%"
    >
      <el-table-column
        v-for="(column, index) in tableColumns"
        :key="index"
        :prop="column.prop"
        :label="column.label"
        :min-width="120"
        show-overflow-tooltip
      />
    </el-table>
    <div v-else class="no-data">
      <i class="el-icon-document"></i>
      <p>暂无数据，请选择数据源</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  datasources: {
    type: Array,
    default: () => []
  }
})

const tableData = ref([])
const tableColumns = ref([])

const updateData = () => {
  const datasource = props.datasources.find(ds => ds.id === props.item.datasourceId)
  if (!datasource) {
    tableData.value = []
    tableColumns.value = []
    return
  }
  
  if (datasource.type === 'mysql') {
    // 模拟 MySQL 数据
    tableData.value = [
      { id: 1, name: '产品 A', category: '电子产品', price: 2999, sales: 1200 },
      { id: 2, name: '产品 B', category: '家居用品', price: 599, sales: 2500 },
      { id: 3, name: '产品 C', category: '服装', price: 199, sales: 5800 },
      { id: 4, name: '产品 D', category: '电子产品', price: 1599, sales: 890 },
      { id: 5, name: '产品 E', category: '家居用品', price: 399, sales: 1600 }
    ]
    
    tableColumns.value = [
      { prop: 'id', label: 'ID' },
      { prop: 'name', label: '产品名称' },
      { prop: 'category', label: '分类' },
      { prop: 'price', label: '价格' },
      { prop: 'sales', label: '销量' }
    ]
  } else if (datasource.type === 'excel' && datasource.data) {
    tableData.value = datasource.data
    tableColumns.value = datasource.columns || Object.keys(datasource.data[0] || {}).map(key => ({
      prop: key,
      label: key
    }))
  }
}

watch(() => [props.item, props.datasources], () => {
  updateData()
}, { deep: true })

updateData()
</script>

<style scoped>
.data-table-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.no-data {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #909399;
}

.no-data i {
  font-size: 48px;
  margin-bottom: 10px;
}

.no-data p {
  margin: 0;
  font-size: 14px;
}
</style>
