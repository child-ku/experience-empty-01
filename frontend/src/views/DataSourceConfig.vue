<template>
  <div class="data-source-config">
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card title="数据源配置" class="config-card">
          <el-tabs v-model:activeName="activeTab" @tab-click="handleTabClick">
            <el-tab-pane label="MySQL 数据库" name="mysql">
              <el-form ref="mysqlForm" :model="mysqlConfig" label-width="120px">
                <el-form-item label="主机地址" prop="host" required>
                  <el-input v-model="mysqlConfig.host" placeholder="请输入主机地址" />
                </el-form-item>
                <el-form-item label="端口" prop="port" required>
                  <el-input-number v-model="mysqlConfig.port" :min="1" :max="65535" style="width: 100%" />
                </el-form-item>
                <el-form-item label="数据库名" prop="database" required>
                  <el-input v-model="mysqlConfig.database" placeholder="请输入数据库名" />
                </el-form-item>
                <el-form-item label="用户名" prop="username" required>
                  <el-input v-model="mysqlConfig.username" placeholder="请输入用户名" />
                </el-form-item>
                <el-form-item label="密码" prop="password">
                  <el-input v-model="mysqlConfig.password" type="password" placeholder="请输入密码" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="testMysqlConnection" :loading="testingConnection">
                    <el-icon><Connection /></el-icon>
                    测试连接
                  </el-button>
                  <el-button type="success" @click="loadMysqlTables" :loading="loadingTables" :disabled="!mysqlConnected">
                    <el-icon><FolderOpened /></el-icon>
                    加载数据表
                  </el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>
            <el-tab-pane label="Excel 文件" name="excel">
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
                <div class="el-upload__tip" slot="tip">仅支持 .xlsx 和 .xls 格式文件</div>
              </el-upload>
              <div v-if="excelFile" class="file-info">
                <el-icon><Document /></el-icon>
                已选择文件: {{ excelFile.name }}
                <el-button type="text" icon="Delete" @click="clearExcelFile" />
              </div>
              <el-form-item v-if="excelFile">
                <el-button type="primary" @click="loadExcelSheets" :loading="loadingSheets">
                  <el-icon><FolderOpened /></el-icon>
                  加载工作表
                </el-button>
              </el-form-item>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card title="数据表列表" class="tables-card">
          <el-tree
            v-if="tables.length > 0"
            :data="tables"
            :props="treeProps"
            @node-click="handleTableClick"
            default-expand-all
          />
          <div v-else class="empty-state">
            <el-icon size="48" color="#909399"><Folder /></el-icon>
            <p>请先配置数据源并加载数据表</p>
          </div>
        </el-card>
        <el-card title="数据预览" class="preview-card" style="margin-top: 20px">
          <el-table
            v-if="previewData.length > 0"
            :data="previewData"
            border
            stripe
            style="width: 100%"
            max-height="400"
          >
            <el-table-column
              v-for="(column, index) in previewColumns"
              :key="index"
              :prop="column.prop"
              :label="column.label"
              :min-width="120"
              show-overflow-tooltip
            />
          </el-table>
          <div v-else class="empty-state">
            <el-icon size="48" color="#909399"><Reading /></el-icon>
            <p>选择数据表查看数据预览</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { Connection, FolderOpened, Document, Delete, Folder, Reading } from '@element-plus/icons-vue'

const activeTab = ref('mysql')
const testingConnection = ref(false)
const loadingTables = ref(false)
const loadingSheets = ref(false)
const mysqlConnected = ref(false)

const mysqlConfig = reactive({
  host: 'localhost',
  port: 3306,
  database: '',
  username: 'root',
  password: 'root'
})

const excelFile = ref(null)
const tables = ref([])
const treeProps = {
  children: 'children',
  label: 'label'
}

const previewData = ref([])
const previewColumns = ref([])

const testMysqlConnection = async () => {
  testingConnection.value = true
  try {
    const response = await axios.post('/api/datasource/test-connection', {
      type: 'mysql',
      ...mysqlConfig
    })
    if (response.data.success) {
      ElMessage.success('MySQL 连接测试成功')
      mysqlConnected.value = true
    }
  } catch (error) {
    console.error('Connection test error:', error)
    ElMessage.error(`连接测试失败: ${error.response?.data?.message || error.message}`)
    mysqlConnected.value = false
  } finally {
    testingConnection.value = false
  }
}

const loadMysqlTables = async () => {
  loadingTables.value = true
  try {
    const response = await axios.post('/api/datasource/get-tables', {
      type: 'mysql',
      ...mysqlConfig
    })
    if (response.data.success) {
      tables.value = response.data.tables.map(table => ({
        label: `${table.name}${table.comment ? ` (${table.comment})` : ''}`,
        name: table.name,
        type: 'mysql'
      }))
      ElMessage.success('数据表加载成功')
    }
  } catch (error) {
    console.error('Load tables error:', error)
    ElMessage.error(`数据表加载失败: ${error.response?.data?.message || error.message}`)
  } finally {
    loadingTables.value = false
  }
}

const handleExcelUpload = (file) => {
  excelFile.value = file.raw
}

const clearExcelFile = () => {
  excelFile.value = null
}

const loadExcelSheets = async () => {
  if (!excelFile.value) {
    ElMessage.warning('请先选择 Excel 文件')
    return
  }
  
  loadingSheets.value = true
  const formData = new FormData()
  formData.append('file', excelFile.value)
  
  try {
    const response = await axios.post('/api/datasource/upload-excel', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    
    if (response.data.success) {
      const sheetsResponse = await axios.post('/api/datasource/get-tables', {
        type: 'excel',
        filepath: response.data.filepath
      })
      
      if (sheetsResponse.data.success) {
        tables.value = sheetsResponse.data.tables.map(sheet => ({
          label: sheet.name,
          name: sheet.name,
          type: 'excel',
          filepath: response.data.filepath
        }))
        ElMessage.success('工作表加载成功')
      }
    }
  } catch (error) {
    console.error('Excel upload error:', error)
    ElMessage.error(`Excel 文件处理失败: ${error.response?.data?.message || error.message}`)
  } finally {
    loadingSheets.value = false
  }
}

const handleTableClick = async (table) => {
  try {
    let response
    if (table.type === 'mysql') {
      response = await axios.post('/api/query/preview', {
        type: 'mysql',
        ...mysqlConfig,
        table: table.name
      })
    } else if (table.type === 'excel') {
      response = await axios.post('/api/query/preview', {
        type: 'excel',
        filepath: table.filepath,
        sheet: table.name
      })
    }
    
    if (response?.data?.success) {
      previewData.value = response.data.data
      
      if (previewData.value.length > 0) {
        previewColumns.value = Object.keys(previewData.value[0]).map(key => ({
          prop: key,
          label: key
        }))
      } else {
        previewColumns.value = []
      }
    }
  } catch (error) {
    console.error('Data preview error:', error)
    ElMessage.error(`数据预览失败: ${error.response?.data?.message || error.message}`)
  }
}

const handleTabClick = (tab) => {
  tables.value = []
  previewData.value = []
  previewColumns.value = []
}
</script>

<style scoped>
.data-source-config {
  padding: 20px;
}

.config-card,
.tables-card,
.preview-card {
  height: 100%;
}

.upload-area {
  margin-bottom: 20px;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background-color: #f0f9eb;
  border-radius: 4px;
  color: #67c23a;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
  color: #909399;
}

.empty-state p {
  margin-top: 10px;
  margin-bottom: 0;
}
</style>