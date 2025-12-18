<template>
  <div class="datasource-manager">
    <div class="datasource-tabs">
      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane label="MySQL 连接" name="mysql">
          <div class="connection-form">
            <el-form ref="mysqlForm" :model="mysqlConfig" label-width="120px">
              <el-form-item label="主机地址" prop="host" :rules="[{ required: true, message: '请输入主机地址', trigger: 'blur' }]">
                <el-input v-model="mysqlConfig.host" placeholder="localhost" />
              </el-form-item>
              <el-form-item label="端口" prop="port" :rules="[{ required: true, message: '请输入端口', trigger: 'blur' }]">
                <el-input-number v-model="mysqlConfig.port" :min="1" :max="65535" style="width: 100%" />
              </el-form-item>
              <el-form-item label="用户名" prop="user" :rules="[{ required: true, message: '请输入用户名', trigger: 'blur' }]">
                <el-input v-model="mysqlConfig.user" placeholder="root" />
              </el-form-item>
              <el-form-item label="密码" prop="password">
                <el-input v-model="mysqlConfig.password" type="password" placeholder="root" />
              </el-form-item>
              <el-form-item label="数据库名称" prop="database" :rules="[{ required: true, message: '请输入数据库名称', trigger: 'blur' }]">
                <el-input v-model="mysqlConfig.database" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="testMySQLConnection" :loading="testingConnection">测试连接</el-button>
                <el-button type="success" @click="saveMySQLConnection" style="margin-left: 10px">保存连接</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="Excel 文件" name="excel">
          <div class="excel-upload">
            <el-upload
              class="upload-area"
              drag
              action=""
              :auto-upload="false"
              :show-file-list="false"
              :on-change="handleExcelUpload"
            >
              <i class="el-icon-upload"></i>
              <div class="el-upload__text">将文件拖到此处，或<em>点击选择文件</em></div>
              <div class="el-upload__tip" slot="tip">只能上传 .xlsx/.xls 文件</div>
            </el-upload>
            
            <div v-if="excelData" class="excel-preview">
              <h3>数据预览</h3>
              <el-table :data="excelData.slice(0, 10)" border stripe style="width: 100%">
                <el-table-column
                  v-for="(column, index) in excelColumns"
                  :key="index"
                  :prop="column.prop"
                  :label="column.label"
                  :min-width="120"
                />
              </el-table>
              <el-button type="success" @click="saveExcelConnection" style="margin-top: 10px">保存数据</el-button>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <div class="datasource-list">
      <h3>已保存的数据源</h3>
      <el-card v-for="datasource in savedDatasources" :key="datasource.id" class="datasource-item">
        <div class="datasource-info">
          <div class="datasource-name">{{ datasource.name }}</div>
          <div class="datasource-type">{{ getTypeLabel(datasource.type) }}</div>
          <div class="datasource-description">{{ datasource.description }}</div>
        </div>
        <el-button type="danger" size="small" @click="removeDatasource(datasource.id)">删除</el-button>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import * as XLSX from 'xlsx'

const emit = defineEmits(['data-connected'])

const activeTab = ref('mysql')
const testingConnection = ref(false)
const savedDatasources = ref([])
const excelData = ref(null)
const excelColumns = ref([])

const mysqlConfig = ref({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: ''
})

const testMySQLConnection = async () => {
  testingConnection.value = true
  try {
    // 模拟 MySQL 连接测试（在实际应用中，这应该通过后端 API 完成）
    setTimeout(() => {
      ElMessage.success('MySQL 连接测试成功！')
      testingConnection.value = false
    }, 1000)
  } catch (error) {
    console.error('连接测试失败:', error)
    ElMessage.error('连接测试失败：' + error.message)
    testingConnection.value = false
  }
}

const saveMySQLConnection = () => {
  const datasource = {
    id: 'mysql_' + Date.now(),
    name: mysqlConfig.value.database,
    type: 'mysql',
    config: mysqlConfig.value,
    description: `MySQL 数据库: ${mysqlConfig.value.host}:${mysqlConfig.value.port}/${mysqlConfig.value.database}`
  }
  savedDatasources.value.push(datasource)
  emit('data-connected', datasource)
  ElMessage.success('MySQL 数据源已保存')
}

const handleExcelUpload = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result)
      const workbook = XLSX.read(data, { type: 'array' })
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
      const jsonData = XLSX.utils.sheet_to_json(firstSheet)
      
      excelData.value = jsonData
      
      // 提取列信息
      if (jsonData.length > 0) {
        const columns = Object.keys(jsonData[0]).map((key, index) => ({
          prop: key,
          label: key
        }))
        excelColumns.value = columns
      }
      
      ElMessage.success('Excel 文件加载成功！')
    } catch (error) {
      console.error('Excel 文件解析失败:', error)
      ElMessage.error('Excel 文件解析失败：' + error.message)
    }
  }
  reader.readAsArrayBuffer(file.raw)
}

const saveExcelConnection = () => {
  const datasource = {
    id: 'excel_' + Date.now(),
    name: 'Excel 数据',
    type: 'excel',
    data: excelData.value,
    columns: excelColumns.value,
    description: `Excel 数据，共 ${excelData.value.length} 条记录`
  }
  savedDatasources.value.push(datasource)
  emit('data-connected', datasource)
  ElMessage.success('Excel 数据源已保存')
}

const removeDatasource = (id) => {
  const index = savedDatasources.value.findIndex(item => item.id === id)
  if (index > -1) {
    savedDatasources.value.splice(index, 1)
    ElMessage.success('数据源已删除')
  }
}

const getTypeLabel = (type) => {
  const labels = {
    mysql: 'MySQL 数据库',
    excel: 'Excel 文件'
  }
  return labels[type] || type
}
</script>

<style scoped>
.datasource-manager {
  display: flex;
  height: 100%;
  gap: 20px;
  padding: 20px;
}

.datasource-tabs {
  flex: 2;
  overflow-y: auto;
}

.datasource-list {
  flex: 1;
  overflow-y: auto;
}

.connection-form {
  padding: 20px 0;
}

.excel-upload {
  padding: 20px;
}

.upload-area {
  margin-bottom: 20px;
}

.excel-preview {
  margin-top: 20px;
}

.excel-preview h3 {
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: 600;
}

.datasource-item {
  margin-bottom: 10px;
}

.datasource-info {
  margin-bottom: 10px;
}

.datasource-name {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 5px;
}

.datasource-type {
  font-size: 12px;
  color: #409eff;
  margin-bottom: 5px;
}

.datasource-description {
  font-size: 12px;
  color: #606266;
}
</style>
