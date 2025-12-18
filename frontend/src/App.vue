<template>
  <div id="app">
    <el-container style="height: 100vh">
      <el-header>
        <div class="header-content">
          <h1>📊 可视化数据报表平台</h1>
          <el-menu
            mode="horizontal"
            :default-active="$route.path"
            background-color="#409EFF"
            text-color="#fff"
            active-text-color="#ffd04b"
            style="flex: 1; justify-content: flex-end"
          >
            <el-menu-item index="/">
              <el-icon><Setting /></el-icon>
              数据源配置
            </el-menu-item>
            <el-menu-item index="/designer">
              <el-icon><Edit /></el-icon>
              报表设计器
            </el-menu-item>
          </el-menu>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { Setting, Edit } from '@element-plus/icons-vue'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  height: 100vh;
}

.el-header {
  background-color: #409EFF;
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 0 20px;
}

.header-content {
  display: flex;
  align-items: center;
  height: 100%;
  gap: 20px;
}

.header-content h1 {
  font-size: 24px;
  margin: 0;
  font-weight: 600;
}
</style>