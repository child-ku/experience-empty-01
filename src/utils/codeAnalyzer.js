// 代码质量分析引擎
class CodeAnalyzer {
  constructor() {
    this.supportedLanguages = ['javascript', 'typescript', 'java']
  }

  // 分析单个文件
  analyzeFile(fileContent, fileName, language) {
    const result = {
      fileName,
      language,
      complexity: {},
      issues: [],
      ast: null
    }

    try {
      // 计算代码复杂度
      result.complexity = this.calculateComplexity(fileContent, language)
      
      // 检测代码问题
      result.issues = this.detectIssues(fileContent, language)
      
      // 解析 AST
      result.ast = this.parseAST(fileContent, language)
      
    } catch (error) {
      console.error(`分析文件 ${fileName} 时出错:`, error)
      result.issues.push({
        type: 'error',
        severity: 'critical',
        message: `分析错误: ${error.message}`,
        line: 0
      })
    }

    return result
  }

  // 计算代码复杂度
  calculateComplexity(code, language) {
    const complexity = {
      cyclomatic: this.calculateCyclomaticComplexity(code, language),
      cognitive: this.calculateCognitiveComplexity(code, language),
      halstead: this.calculateHalsteadMetrics(code, language)
    }
    return complexity
  }

  // 圈复杂度计算
  calculateCyclomaticComplexity(code, language) {
    let complexity = 1
    
    // 常见的控制流语句
    const patterns = [
      /\bif\b/, /\bfor\b/, /\bwhile\b/, /\bdo\b.*\bwhile\b/,
      /\bswitch\b/, /\bcase\b/, /\bcatch\b/,
      /\b&&\b/, /\|\|\b/, /\?:/,
      /\bbreak\b/, /\bcontinue\b/
    ]

    patterns.forEach(pattern => {
      const matches = code.match(new RegExp(pattern, 'g'))
      if (matches) {
        complexity += matches.length
      }
    })

    return Math.max(1, complexity)
  }

  // 认知复杂度计算
  calculateCognitiveComplexity(code, language) {
    let complexity = 0
    
    // 基本控制流语句
    const basePatterns = [/\bif\b/, /\bfor\b/, /\bwhile\b/, /\bdo\b.*\bwhile\b/, /\bswitch\b/, /\bcatch\b/]
    const nestingPatterns = [/\{[\s]*\bif\b/, /\{[\s]*\bfor\b/, /\{[\s]*\bwhile\b/]

    basePatterns.forEach(pattern => {
      const matches = code.match(new RegExp(pattern, 'g'))
      if (matches) complexity += matches.length
    })

    nestingPatterns.forEach(pattern => {
      const matches = code.match(new RegExp(pattern, 'g'))
      if (matches) complexity += matches.length * 2
    })

    return Math.max(1, complexity)
  }

  // Halstead 指标计算
  calculateHalsteadMetrics(code, language) {
    // 简单实现，统计操作符和操作数
    const operators = code.match(/[+\-*\/%=<>!&|\^~?:;,()\[\]{}]/g) || []
    const operands = code.match(/\b\w+\b/g) || []

    const n1 = new Set(operators).size
    const n2 = new Set(operands).size
    const N1 = operators.length
    const N2 = operands.length

    const volume = (N1 + N2) * Math.log2(n1 + n2) || 0
    const difficulty = (n1 / 2) * (N2 / n2) || 0
    const effort = difficulty * volume || 0

    return {
      operators: { unique: n1, total: N1 },
      operands: { unique: n2, total: N2 },
      volume: Math.round(volume * 100) / 100,
      difficulty: Math.round(difficulty * 100) / 100,
      effort: Math.round(effort * 100) / 100
    }
  }

  // 检测代码问题
  detectIssues(code, language) {
    const issues = []

    // 检测长方法
    const lines = code.split('\n')
    if (lines.length > 100) {
      issues.push({
        type: 'code_smell',
        severity: 'warning',
        message: '长方法: 方法超过 100 行',
        line: 0
      })
    }

    // 检测过度嵌套
    let maxNesting = 0
    let currentNesting = 0
    for (let i = 0; i < code.length; i++) {
      if (code[i] === '{') currentNesting++
      if (code[i] === '}') currentNesting--
      maxNesting = Math.max(maxNesting, currentNesting)
    }
    if (maxNesting > 5) {
      issues.push({
        type: 'code_smell',
        severity: 'warning',
        message: `过度嵌套: 嵌套深度达到 ${maxNesting}`,
        line: 0
      })
    }

    // 检测重复代码
    const duplicatePattern = this.detectDuplicateCode(code)
    if (duplicatePattern) {
      issues.push({
        type: 'code_smell',
        severity: 'warning',
        message: '重复代码: 发现重复的代码模式',
        line: 0
      })
    }

    // 检测空指针风险
    if (code.includes('null.') || code.includes('undefined.')) {
      issues.push({
        type: 'bug',
        severity: 'critical',
        message: '潜在空指针异常: 直接访问 null/undefined 属性',
        line: this.findLineNumber(code, /null\.|undefined\./)
      })
    }

    // 检测资源泄漏风险
    if ((code.includes('open(') || code.includes('connect(') || code.includes('create')) &&
        !(code.includes('close(') || code.includes('disconnect('))) {
      issues.push({
        type: 'bug',
        severity: 'warning',
        message: '资源泄漏风险: 打开资源但未关闭',
        line: this.findLineNumber(code, /open\(|connect\(|create/)
      })
    }

    return issues
  }

  // 检测重复代码
  detectDuplicateCode(code) {
    const lines = code.split('\n').filter(line => line.trim().length > 0)
    const lineGroups = []

    for (let i = 0; i < lines.length - 3; i++) {
      const group = lines.slice(i, i + 4).join('\n')
      for (let j = i + 1; j < lines.length - 3; j++) {
        const compareGroup = lines.slice(j, j + 4).join('\n')
        if (group === compareGroup) {
          return true
        }
      }
    }
    return false
  }

  // 查找行号
  findLineNumber(code, pattern) {
    const lines = code.split('\n')
    for (let i = 0; i < lines.length; i++) {
      if (pattern.test(lines[i])) {
        return i + 1
      }
    }
    return 0
  }

  // 解析 AST
  parseAST(code, language) {
    try {
      if (language === 'javascript' || language === 'typescript') {
        const acorn = require('acorn')
        const acornTS = require('acorn-typescript')
        
        return acorn.parse(code, {
          ecmaVersion: 'latest',
          sourceType: 'module',
          plugins: { typescript: true }
        })
      }
      return null
    } catch (error) {
      console.error('解析 AST 失败:', error)
      return null
    }
  }
}

export default new CodeAnalyzer()
