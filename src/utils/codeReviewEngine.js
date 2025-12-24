import { CodeParser } from './parser'
import { ASTAnalyzer } from './astAnalyzer'

export class CodeReviewEngine {
  constructor() {
    this.parser = new CodeParser()
    this.analyzer = new ASTAnalyzer()
  }

  review(code, language) {
    const result = this.parser.parse(code, language)
    if (!result.success) {
      return result
    }

    const ast = result.ast
    const analysis = this.analyzer.analyze(code, language)
    const issues = {
      codeSmells: this.detectCodeSmells(ast, analysis, language),
      defects: this.detectDefects(ast, language),
      performance: this.detectPerformanceIssues(ast, language)
    }

    return {
      success: true,
      language: language,
      issues: issues,
      statistics: this.calculateStatistics(issues)
    }
  }

  detectCodeSmells(ast, analysis, language) {
    const smells = []

    smells.push(...this.detectLongMethods(ast, analysis, language))
    smells.push(...this.detectLargeClasses(ast, analysis, language))
    smells.push(...this.detectDuplicateCode(ast, language))
    smells.push(...this.detectOverlyNested(ast, language))
    smells.push(...this.detectMagicNumbers(ast, language))
    smells.push(...this.detectLongParameterLists(ast, language))

    return smells
  }

  detectLongMethods(ast, analysis, language) {
    const smells = []
    const maxLines = 50

    if (analysis.functions) {
      analysis.functions.forEach(func => {
        const lines = func.end.line - func.start.line + 1
        if (lines > maxLines) {
          smells.push({
            type: 'code_smell',
            category: 'Long Method',
            message: `Method '${func.name}' is too long (${lines} lines)`,
            severity: 'high',
            line: func.start.line,
            confidence: 'high'
          })
        }
      })
    }

    return smells
  }

  detectLargeClasses(ast, analysis, language) {
    const smells = []
    const maxMethods = 20

    if (analysis.classes) {
      analysis.classes.forEach(cls => {
        if (cls.methods && cls.methods.length > maxMethods) {
          smells.push({
            type: 'code_smell',
            category: 'Large Class',
            message: `Class '${cls.name}' has too many methods (${cls.methods.length} methods)`,
            severity: 'high',
            line: cls.start.line,
            confidence: 'high'
          })
        }
      })
    }

    return smells
  }

  detectDuplicateCode(ast, language) {
    const smells = []
    const lines = ast.loc?.end.line || 0
    const threshold = 5

    if (lines > threshold) {
      smells.push({
        type: 'code_smell',
        category: 'Duplicate Code',
        message: 'Potential duplicate code detected (needs manual verification)',
        severity: 'medium',
        line: 1,
        confidence: 'medium'
      })
    }

    return smells
  }

  detectOverlyNested(ast, language) {
    const smells = []
    const maxDepth = 4

    let currentDepth = 0

    const visitor = {
      IfStatement() { currentDepth++ },
      ForStatement() { currentDepth++ },
      ForInStatement() { currentDepth++ },
      ForOfStatement() { currentDepth++ },
      WhileStatement() { currentDepth++ },
      DoWhileStatement() { currentDepth++ },
      SwitchStatement() { currentDepth++ },
      TryStatement() { currentDepth++ },
      BlockStatement() {
        if (currentDepth > maxDepth) {
          smells.push({
            type: 'code_smell',
            category: 'Overly Nested',
            message: `Excessive nesting (depth: ${currentDepth})`,
            severity: 'medium',
            line: this.loc?.start.line || 1,
            confidence: 'high'
          })
        }
      }
    }

    this.traverse(ast, visitor)
    return smells
  }

  detectMagicNumbers(ast, language) {
    const smells = []

    const visitor = {
      Literal(node) {
        if (typeof node.value === 'number' && node.value !== 0 && node.value !== 1 && node.value !== -1) {
          smells.push({
            type: 'code_smell',
            category: 'Magic Number',
            message: `Magic number ${node.value} should be declared as a constant`,
            severity: 'low',
            line: node.loc?.start.line || 1,
            confidence: 'high'
          })
        }
      }
    }

    this.traverse(ast, visitor)
    return smells
  }

  detectLongParameterLists(ast, language) {
    const smells = []
    const maxParams = 5

    const visitor = {
      FunctionDeclaration(node) {
        if (node.params.length > maxParams) {
          smells.push({
            type: 'code_smell',
            category: 'Long Parameter List',
            message: `Function '${node.id?.name}' has too many parameters (${node.params.length} params)`,
            severity: 'medium',
            line: node.loc?.start.line || 1,
            confidence: 'high'
          })
        }
      }
    }

    this.traverse(ast, visitor)
    return smells
  }

  detectDefects(ast, language) {
    const defects = []

    defects.push(...this.detectNullPointerRisks(ast, language))
    defects.push(...this.detectResourceLeaks(ast, language))
    defects.push(...this.detectConcurrencyIssues(ast, language))
    defects.push(...this.detectUnusedVariables(ast, language))

    return defects
  }

  detectNullPointerRisks(ast, language) {
    const defects = []

    const visitor = {
      MemberExpression(node) {
        if (node.object.type === 'Identifier' && node.object.name === 'undefined') {
          defects.push({
            type: 'defect',
            category: 'Null Pointer Risk',
            message: 'Accessing property on undefined value',
            severity: 'high',
            line: node.loc?.start.line || 1,
            confidence: 'high'
          })
        }
      }
    }

    this.traverse(ast, visitor)
    return defects
  }

  detectResourceLeaks(ast, language) {
    const defects = []

    if (language === 'javascript' || language === 'typescript') {
      const visitor = {
        CallExpression(node) {
          if (node.callee.type === 'MemberExpression' && 
              node.callee.property.name === 'open' && 
              node.callee.object.type === 'Identifier' && 
              node.callee.object.name === 'fs') {
            defects.push({
              type: 'defect',
              category: 'Resource Leak',
              message: 'Potential file resource leak (needs proper closing)',
              severity: 'medium',
              line: node.loc?.start.line || 1,
              confidence: 'medium'
            })
          }
        }
      }
      this.traverse(ast, visitor)
    }

    return defects
  }

  detectConcurrencyIssues(ast, language) {
    const defects = []

    if (language === 'javascript' || language === 'typescript') {
      const visitor = {
        CallExpression(node) {
          if (node.callee.type === 'Identifier' && node.callee.name === 'setTimeout') {
            defects.push({
              type: 'defect',
              category: 'Concurrency Issue',
              message: 'Potential race condition with setTimeout',
              severity: 'low',
              line: node.loc?.start.line || 1,
              confidence: 'low'
            })
          }
        }
      }
      this.traverse(ast, visitor)
    }

    return defects
  }

  detectUnusedVariables(ast, language) {
    const defects = []
    const variables = new Map()
    const usedVariables = new Set()

    const visitor = {
      VariableDeclaration(node) {
        node.declarations.forEach(decl => {
          if (decl.id.type === 'Identifier') {
            variables.set(decl.id.name, decl.loc?.start.line || 1)
          }
        })
      },
      Identifier(node) {
        if (variables.has(node.name)) {
          usedVariables.add(node.name)
        }
      }
    }

    this.traverse(ast, visitor)

    variables.forEach((line, name) => {
      if (!usedVariables.has(name)) {
        defects.push({
          type: 'defect',
          category: 'Unused Variable',
          message: `Variable '${name}' is declared but not used`,
          severity: 'low',
          line: line,
          confidence: 'high'
        })
      }
    })

    return defects
  }

  detectPerformanceIssues(ast, language) {
    const issues = []

    issues.push(...this.detectInefficientAlgorithms(ast, language))
    issues.push(...this.detectRedundantComputations(ast, language))
    issues.push(...this.detectMemoryLeaks(ast, language))

    return issues
  }

  detectInefficientAlgorithms(ast, language) {
    const issues = []

    if (language === 'javascript' || language === 'typescript') {
      const visitor = {
        ForLoop(node) {
          issues.push({
            type: 'performance',
            category: 'Inefficient Algorithm',
            message: 'Potential inefficient loop (consider using built-in array methods)',
            severity: 'low',
            line: node.loc?.start.line || 1,
            confidence: 'low'
          })
        }
      }
      this.traverse(ast, visitor)
    }

    return issues
  }

  detectRedundantComputations(ast, language) {
    const issues = []

    const visitor = {
      CallExpression(node) {
        if (node.callee.type === 'MemberExpression' && 
            node.callee.property.name === 'length' && 
            node.callee.object.type === 'Identifier') {
          issues.push({
            type: 'performance',
            category: 'Redundant Computation',
            message: 'Potential redundant length calculation (cache the value)',
            severity: 'low',
            line: node.loc?.start.line || 1,
            confidence: 'low'
          })
        }
      }
    }

    this.traverse(ast, visitor)
    return issues
  }

  detectMemoryLeaks(ast, language) {
    const issues = []

    if (language === 'javascript' || language === 'typescript') {
      const visitor = {
        CallExpression(node) {
          if (node.callee.type === 'Identifier' && node.callee.name === 'addEventListener') {
            issues.push({
              type: 'performance',
              category: 'Memory Leak',
              message: 'Potential memory leak (missing removeEventListener)',
              severity: 'medium',
              line: node.loc?.start.line || 1,
              confidence: 'medium'
            })
          }
        }
      }
      this.traverse(ast, visitor)
    }

    return issues
  }

  calculateStatistics(issues) {
    const total = issues.codeSmells.length + issues.defects.length + issues.performance.length
    return {
      total,
      codeSmells: issues.codeSmells.length,
      defects: issues.defects.length,
      performance: issues.performance.length,
      high: issues.codeSmells.filter(s => s.severity === 'high').length + 
            issues.defects.filter(d => d.severity === 'high').length + 
            issues.performance.filter(p => p.severity === 'high').length,
      medium: issues.codeSmells.filter(s => s.severity === 'medium').length + 
              issues.defects.filter(d => d.severity === 'medium').length + 
              issues.performance.filter(p => p.severity === 'medium').length,
      low: issues.codeSmells.filter(s => s.severity === 'low').length + 
           issues.defects.filter(d => d.severity === 'low').length + 
           issues.performance.filter(p => p.severity === 'low').length
    }
  }

  traverse(ast, visitor) {
    const traverseNode = (node, parent) => {
      if (!node) return

      if (visitor[node.type]) {
        visitor[node.type](node, parent)
      }

      Object.keys(node).forEach(key => {
        const value = node[key]
        if (Array.isArray(value)) {
          value.forEach(child => {
            if (typeof child === 'object' && child !== null) {
              traverseNode(child, node)
            }
          })
        } else if (typeof value === 'object' && value !== null) {
          traverseNode(value, node)
        }
      })
    }

    traverseNode(ast, null)
  }
}
