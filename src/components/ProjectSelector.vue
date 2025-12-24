<template>
  <div class="project-selector">
    <div class="card">
      <div class="card-header">
        <h2>选择项目文件夹</h2>
        <p>请选择要分析的代码项目文件夹</p>
      </div>
      <div class="card-body">
        <div class="input-group">
          <input 
            type="text" 
            class="form-control" 
            placeholder="项目路径..." 
            :value="selectedPath" 
            readonly
          />
          <button class="btn btn-primary" @click="selectFolder">选择文件夹</button>
        </div>
        <div class="form-group">
          <label for="language">选择语言</label>
          <select 
            id="language" 
            class="form-control" 
            v-model="selectedLanguage"
          >
            <option value="javascript">JavaScript/TypeScript</option>
            <option value="java">Java</option>
          </select>
        </div>
        <div class="form-group">
          <label for="maxDepth">最大文件深度</label>
          <input 
            type="range" 
            id="maxDepth" 
            class="form-control" 
            min="1" 
            max="10" 
            v-model.number="maxDepth"
          />
          <span class="range-value">{{ maxDepth }}</span>
        </div>
        <div class="form-group">
          <label class="checkbox-label">
            <input type="checkbox" v-model="includeTests" />
            包含测试文件
          </label>
        </div>
        <div class="form-group">
          <label class="checkbox-label">
            <input type="checkbox" v-model="includeNodeModules" />
            包含 node_modules
          </label>
        </div>
        <button 
          class="btn btn-success btn-block" 
          @click="startAnalysis" 
          :disabled="!selectedPath"
        >
          开始分析
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { selectFolder, readFolder } from '../utils/fileSystem'
import { analyzeFile } from '../utils/astAnalyzer'
import { calculateComplexity } from '../utils/complexity'
import { reviewCode } from '../utils/codeReviewEngine'
import { generateGraphData } from '../utils/dependencyVisualizer'

export default {
  name: 'ProjectSelector',
  setup() {
    const router = useRouter()
    const selectedPath = ref('')
    const selectedLanguage = ref('javascript')
    const maxDepth = ref(3)
    const includeTests = ref(false)
    const includeNodeModules = ref(false)

    const selectFolder = async () => {
      try {
        const folderPath = await selectFolder()
        if (folderPath) {
          selectedPath.value = folderPath
        }
      } catch (error) {
        alert('选择文件夹失败: ' + error.message)
      }
    }

    const startAnalysis = async () => {
      if (!selectedPath.value) {
        alert('请先选择项目文件夹')
        return
      }

      try {
        // 读取文件夹中的文件
        const files = await readFolder(
          selectedPath.value,
          selectedLanguage.value,
          maxDepth.value,
          includeTests.value,
          includeNodeModules.value
        )

        if (files.length === 0) {
          alert('没有找到可分析的文件')
          return
        }

        // 分析每个文件
        const analysisResults = await Promise.all(files.map(async (file) => {
          try {
            // 解析代码
            const ast = await analyzeFile(file.content, selectedLanguage.value)
            
            // 计算复杂度
            const complexity = calculateComplexity(ast, selectedLanguage.value)
            
            // 代码审查
            const reviewResults = reviewCode(ast, complexity, selectedLanguage.value)
            
            return {
              ...file,
              ast,
              complexity,
              reviewResults
            }
          } catch (error) {
            console.error(`分析文件 ${file.name} 失败:`, error)
            return file
          }
        }))

        // 计算整体可维护性
        const totalMaintainability = analysisResults.reduce((sum, file) => {
          return sum + (file.complexity?.maintainability || 0)
        }, 0) / analysisResults.length

        // 生成依赖关系图
        const dependencyGraph = generateGraphData(analysisResults, selectedLanguage.value)

        // 导航到仪表盘并传递分析结果
        router.push({
          name: 'Dashboard',
          query: {
            analysisResults: JSON.stringify({
              files: analysisResults,
              maintainability: Math.round(totalMaintainability * 100) / 100,
              dependencyGraph
            })
          }
        })
      } catch (error) {
        alert('分析失败: ' + error.message)
        console.error('分析失败:', error)
      }
    }

    return {
      selectedPath,
      selectedLanguage,
      maxDepth,
      includeTests,
      includeNodeModules,
      selectFolder,
      startAnalysis
    }
  }
}
</script>

<style scoped>
.project-selector {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
  padding: 2rem;
}

.card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  max-width: 600px;
  width: 100%;
  overflow: hidden;
}

.card-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  text-align: center;
}

.card-header h2 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  font-weight: 700;
}

.card-header p {
  font-size: 1.1rem;
  opacity: 0.9;
}

.card-body {
  padding: 2rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  font-size: 0.95rem;
  color: #2d3748;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.form-control {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.input-group {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.input-group .form-control {
  flex: 1;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary {
  background: #667eea;
  color: white;
}

.btn-primary:hover {
  background: #5568d3;
  transform: translateY(-2px);
}

.btn-success {
  background: #22c55e;
  color: white;
}

.btn-success:hover {
  background: #16a34a;
  transform: translateY(-2px);
}

.btn-block {
  width: 100%;
  padding: 1rem;
  font-size: 1.1rem;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.95rem;
  color: #2d3748;
}

.checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.range-value {
  display: inline-block;
  margin-left: 1rem;
  font-weight: 600;
  color: #667eea;
}
</style>