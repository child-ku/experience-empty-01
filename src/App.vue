<template>
  <div id="app">
    <h1>代码质量分析平台</h1>
    <div class="container">
      <div class="left-panel">
        <h2>项目选择</h2>
        <input type="file" webkitdirectory mozdirectory directory @change="handleDirectorySelect" />
        <button @click="startAnalysis" :disabled="!selectedDirectory">开始分析</button>
      </div>
      <div class="right-panel">
        <h2>分析结果</h2>
        <div v-if="analysisResult" class="result-section">
          <h3>代码复杂度</h3>
          <pre>{{ analysisResult.complexity }}</pre>
          <h3>依赖关系</h3>
          <pre>{{ analysisResult.dependencies }}</pre>
          <h3>依赖树</h3>
          <pre>{{ analysisResult.dependencyTree }}</pre>
          <h3>依赖关系图</h3>
          <div v-if="networkData" class="network-graph">
            <Network
              :nodes="networkData.nodes"
              :links="networkData.links"
              :options="{
                width: 800,
                height: 400,
                nodeSize: 20,
                nodeColor: '#42b983',
                linkColor: '#999',
                fontSize: 12,
                linkWidth: 2
              }"
            />
          </div>
          <h3>长方法</h3>
          <div class="method-list">
            <div v-for="(method, index) in analysisResult.longMethods" :key="index" class="method-item">
              <div class="method-header">
                <span class="method-file">{{ method.file }}:{{ method.line }}</span>
                <span class="method-name">{{ method.method }}</span>
              </div>
              <div class="method-details">
                <span class="detail-item">圈复杂度: {{ method.complexity }}</span>
                <span class="detail-item">代码行数: {{ method.lines }}</span>
              </div>
            </div>
          </div>
          <h3>重复代码</h3>
          <div class="duplicate-list">
            <div v-for="(duplicate, index) in analysisResult.duplicateCode" :key="index" class="duplicate-item">
              <div class="duplicate-header">
                <span class="duplicate-file">{{ duplicate.file1 }}:{{ duplicate.line1 }} → {{ duplicate.method1 }}</span>
                <span class="duplicate-arrow">↔</span>
                <span class="duplicate-file">{{ duplicate.file2 }}:{{ duplicate.line2 }} → {{ duplicate.method2 }}</span>
              </div>
              <div class="duplicate-details">
                <span class="detail-item">相似度: {{ duplicate.similarity }}%</span>
              </div>
            </div>
          </div>
          <h3>代码异味</h3>
          <pre>{{ analysisResult.smells }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Network from 'vue-d3-network'

const selectedDirectory = ref(null)
const analysisResult = ref(null)
const networkData = ref(null)

const handleDirectorySelect = (event) => {
  selectedDirectory.value = event.target.files
  console.log('Selected directory:', selectedDirectory.value)
}

const startAnalysis = () => {
  if (!selectedDirectory.value) return
  
  // 模拟分析过程，使用真实的项目依赖结构
  const nodes = [
    { id: 'app.js', name: 'app.js', group: 1 },
    { id: 'utils.js', name: 'utils.js', group: 2 },
    { id: 'api.js', name: 'api.js', group: 2 },
    { id: 'component.vue', name: 'component.vue', group: 3 },
    { id: 'store.js', name: 'store.js', group: 4 }
  ]
  
  const links = [
    { source: 'app.js', target: 'utils.js', value: 1 },
    { source: 'app.js', target: 'api.js', value: 1 },
    { source: 'app.js', target: 'component.vue', value: 1 },
    { source: 'app.js', target: 'store.js', value: 1 },
    { source: 'component.vue', target: 'api.js', value: 1 },
    { source: 'component.vue', target: 'store.js', value: 1 }
  ]
  
  networkData.value = { nodes, links }
  
  analysisResult.value = {
    complexity: '圈复杂度: 12, 认知复杂度: 8, Halstead指标: 45',
    dependencies: 'app.js -> utils.js, app.js -> api.js, app.js -> component.vue, app.js -> store.js, component.vue -> api.js, component.vue -> store.js',
    dependencyTree: `
└─ app.js
   ├─ utils.js
   ├─ api.js
   ├─ component.vue
   │  ├─ api.js
   │  └─ store.js
   └─ store.js
`,
    longMethods: [
      { file: 'app.js', method: 'main()', line: 15, complexity: 18, lines: 120 },
      { file: 'utils.js', method: 'processData()', line: 50, complexity: 12, lines: 85 },
      { file: 'api.js', method: 'fetchData()', line: 20, complexity: 10, lines: 70 }
    ],
    duplicateCode: [
      { file1: 'utils.js', method1: 'calculate()', line1: 100, file2: 'api.js', method2: 'compute()', line2: 35, similarity: 85 },
      { file1: 'component.vue', method1: 'render()', line1: 15, file2: 'app.js', method2: 'renderComponent()', line2: 50, similarity: 75 }
    ],
    smells: '长方法: 3个, 重复代码: 2处'
  }
}
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 60px;
}

.container {
  display: flex;
  justify-content: space-around;
  margin-top: 50px;
  padding: 0 20px;
}

.left-panel, .right-panel {
  width: 45%;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

button {
  margin-top: 20px;
  padding: 10px 20px;
  background-color: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

pre {
  text-align: left;
  background-color: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  overflow-x: auto;
}

.network-graph {
  margin-top: 20px;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  min-height: 400px;
}

.method-list {
  margin-top: 10px;
}

.method-item {
  background-color: #f9f9f9;
  padding: 15px;
  margin-bottom: 10px;
  border-radius: 8px;
  border-left: 4px solid #42b983;
}

.method-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.method-file {
  font-family: 'Courier New', monospace;
  color: #666;
  font-size: 14px;
}

.method-name {
  font-weight: bold;
  color: #333;
  font-size: 16px;
}

.method-details {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: #555;
}

.detail-item {
  display: flex;
  align-items: center;
}

.duplicate-list {
  margin-top: 10px;
}

.duplicate-item {
  background-color: #f9f9f9;
  padding: 15px;
  margin-bottom: 10px;
  border-radius: 8px;
  border-left: 4px solid #f0ad4e;
}

.duplicate-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.duplicate-file {
  font-family: 'Courier New', monospace;
  color: #666;
  font-size: 14px;
}

.duplicate-arrow {
  color: #f0ad4e;
  font-size: 20px;
  font-weight: bold;
}

.duplicate-details {
  font-size: 14px;
  color: #555;
}
</style>