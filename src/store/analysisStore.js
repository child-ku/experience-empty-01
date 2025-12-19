import { reactive, computed } from 'vue'
import { parseJavaScript } from '../utils/codeParser'
import { calculateComplexity } from '../utils/complexityCalculator'
import { detectCodeSmells } from '../utils/codeReviewEngine'

export const useAnalysisStore = () => {
  const state = reactive({
    files: [],
    analysisResults: {
      totalFiles: 0,
      averageCyclomatic: 0,
      codeSmells: 0,
      defects: 0,
      complexityData: [],
      codeSmells: [],
      defects: [],
      performanceIssues: [],
      dependencies: []
    }
  })

  const setFiles = (files) => {
    state.files = files
  }

  const analyzeProject = async () => {
    const results = {
      totalFiles: state.files.length,
      averageCyclomatic: 0,
      codeSmells: 0,
      defects: 0,
      complexityData: [],
      codeSmells: [],
      defects: [],
      performanceIssues: [],
      dependencies: []
    }

    let totalCyclomatic = 0

    for (const file of state.files) {
      try {
        const content = await file.text()
        const extension = file.name.split('.').pop().toLowerCase()

        // 解析代码
        const ast = parseJavaScript(content)

        // 计算复杂度
        const complexity = calculateComplexity(ast, content)
        totalCyclomatic += complexity.cyclomatic
        results.complexityData.push({
          file: file.name,
          cyclomatic: complexity.cyclomatic,
          cognitive: complexity.cognitive,
          halstead: complexity.halstead
        })

        // 检测代码问题
        const review = detectCodeSmells(ast, content, file.name)
        results.codeSmells.push(...review.codeSmells)
        results.defects.push(...review.defects)
        results.performanceIssues.push(...review.performanceIssues)

      } catch (error) {
        console.error(`Error analyzing file ${file.name}:`, error)
      }
    }

    results.averageCyclomatic = state.files.length > 0 ? totalCyclomatic / state.files.length : 0
    results.codeSmellsCount = results.codeSmells.length
    results.defectsCount = results.defects.length
    results.performanceIssuesCount = results.performanceIssues.length

    state.analysisResults = results
    console.log('Analysis complete:', results)
  }

  return {
    files: computed(() => state.files),
    analysisResults: computed(() => state.analysisResults),
    setFiles,
    analyzeProject
  }
}
