<template>
  <div class="app-container">
    <header class="app-header">
      <h1>数据报表生成平台</h1>
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <el-tab-pane label="数据源管理" name="datasource"></el-tab-pane>
        <el-tab-pane label="报表设计器" name="designer"></el-tab-pane>
      </el-tabs>
    </header>
    
    <main class="app-main">
      <DataSourceManager v-if="activeTab === 'datasource'" @data-connected="handleDataConnected" />
      <ReportDesigner v-if="activeTab === 'designer'" :datasources="datasources" />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import DataSourceManager from './components/DataSourceManager.vue'
import ReportDesigner from './components/ReportDesigner.vue'

const activeTab = ref('datasource')
const datasources = ref([])

const handleTabClick = (tab) => {
  console.log('切换到标签页:', tab.name)
}

const handleDataConnected = (datasource) => {
  datasources.value.push(datasource)
  console.log('数据连接已添加:', datasource)
}
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

.app-header {
  background-color: #409eff;
  color: white;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.app-header h1 {
  margin: 0;
  padding: 16px 0;
  font-size: 20px;
  font-weight: 600;
}

.app-main {
  flex: 1;
  overflow: hidden;
}
</style>
