<template>
  <div id="app">
    <el-container style="height: 100vh">
      <el-header class="header">
        <h1>代码质量分析平台</h1>
      </el-header>
      <el-container>
        <el-aside width="250px" class="aside">
          <el-menu
            default-active="1"
            class="el-menu-vertical-demo"
            @select="handleMenuSelect"
          >
            <el-menu-item index="1">
              <el-icon><Upload /></el-icon>
              <span>项目上传</span>
            </el-menu-item>
            <el-menu-item index="2">
              <el-icon><DataAnalysis /></el-icon>
              <span>代码分析</span>
            </el-menu-item>
            <el-menu-item index="3">
              <el-icon><Warning /></el-icon>
              <span>代码审查</span>
            </el-menu-item>
            <el-menu-item index="4">
              <el-icon><Connection /></el-icon>
              <span>依赖关系</span>
            </el-menu-item>
          </el-menu>
        </el-aside>
        <el-main class="main">
          <component :is="currentComponent"></component>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import UploadView from './components/UploadView.vue'
import AnalysisView from './components/AnalysisView.vue'
import ReviewView from './components/ReviewView.vue'
import DependencyView from './components/DependencyView.vue'
import { Upload, DataAnalysis, Warning, Connection } from '@element-plus/icons-vue'

const currentComponent = ref('UploadView')

const components = {
  UploadView,
  AnalysisView,
  ReviewView,
  DependencyView
}

const handleMenuSelect = (index) => {
  const componentMap = {
    '1': 'UploadView',
    '2': 'AnalysisView',
    '3': 'ReviewView',
    '4': 'DependencyView'
  }
  currentComponent.value = componentMap[index]
}
</script>

<style scoped>
.header {
  background-color: #1890ff;
  color: white;
  display: flex;
  align-items: center;
  padding: 0 20px;
}

.header h1 {
  margin: 0;
  font-size: 24px;
}

.aside {
  background-color: #f0f2f5;
}

.main {
  padding: 20px;
  background-color: #fafafa;
}
</style>
