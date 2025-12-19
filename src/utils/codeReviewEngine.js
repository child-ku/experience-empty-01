import * as acornWalk from 'acorn-walk'
const { simple } = acornWalk

export const detectCodeSmells = (ast, code, filename) => {
  const codeSmells = []
  const defects = []
  const performanceIssues = []

  if (!ast) {
    return { codeSmells, defects, performanceIssues }
  }

  detectLongMethods(ast, code, filename, codeSmells)
  detectLargeClasses(ast, filename, codeSmells)
  detectNestedCode(ast, filename, codeSmells)
  detectNullPointerRisks(ast, filename, defects)
  detectResourceLeaks(ast, filename, defects)
  detectInefficientAlgorithms(ast, filename, performanceIssues)
  detectDuplicateCode(code, filename, codeSmells)

  return { codeSmells, defects, performanceIssues }
}

const detectLongMethods = (ast, code, filename, codeSmells) => {
  const lines = code.split('\n')

  simple(ast, {
    FunctionDeclaration: (node) => {
      const startLine = node.loc?.start?.line || 0
      const endLine = node.loc?.end?.line || 0
      const length = endLine - startLine

      if (length > 50) {
        codeSmells.push({
          file: filename,
          type: '长方法',
          severity: length > 100 ? '高' : '中',
          description: `方法长度为 ${length} 行，超过 50 行的推荐长度`,
          line: startLine
        })
      }
    }
  })
}

const detectLargeClasses = (ast, filename, codeSmells) => {
  simple(ast, {
    ClassDeclaration: (node) => {
      const members = node.body.body.length
      if (members > 20) {
        codeSmells.push({
          file: filename,
          type: '大类',
          severity: members > 30 ? '高' : '中',
          description: `类包含 ${members} 个成员，超过 20 个的推荐数量`,
          line: node.loc?.start?.line || 0
        })
      }
    }
  })
}

const detectNestedCode = (ast, filename, codeSmells) => {
  let maxDepth = 0
  let currentDepth = 0

  const checkDepth = (node, increment) => {
    currentDepth += increment
    maxDepth = Math.max(maxDepth, currentDepth)
    
    if (maxDepth > 4) {
      codeSmells.push({
        file: filename,
        type: '过度嵌套',
        severity: maxDepth > 6 ? '高' : '中',
        description: `代码嵌套深度为 ${maxDepth}，超过 4 层的推荐深度`,
        line: node.loc?.start?.line || 0
      })
    }
  }

  // 使用自定义遍历方式处理嵌套深度，因为 acorn-walk 没有 exit 钩子
  const traverseWithDepth = (node) => {
    if (node.type === 'IfStatement' || node.type === 'ForStatement' || node.type === 'WhileStatement' || node.type === 'SwitchCase') {
      checkDepth(node, 1)
    }

    // 遍历子节点
    for (const key in node) {
      const value = node[key]
      if (value && typeof value === 'object') {
        if (Array.isArray(value)) {
          value.forEach(child => traverseWithDepth(child))
        } else {
          traverseWithDepth(value)
        }
      }
    }

    if (node.type === 'IfStatement' || node.type === 'ForStatement' || node.type === 'WhileStatement' || node.type === 'SwitchCase') {
      currentDepth--
    }
  }

  traverseWithDepth(ast)
}

const detectNullPointerRisks = (ast, filename, defects) => {
  simple(ast, {
    MemberExpression: (node) => {
      const object = node.object
      if (object.type === 'Identifier' || object.type === 'CallExpression') {
        defects.push({
          file: filename,
          type: '空指针风险',
          severity: '中',
          description: '潜在的空指针异常风险，建议添加 null/undefined 检查',
          line: node.loc?.start?.line || 0
        })
      }
    }
  })
}

const detectResourceLeaks = (ast, filename, defects) => {
  simple(ast, {
    CallExpression: (node) => {
      const callee = node.callee
      if (callee.type === 'MemberExpression') {
        const methodName = callee.property.name
        if (methodName === 'open' || methodName === 'connect' || methodName === 'create') {
          defects.push({
            file: filename,
            type: '资源泄漏风险',
            severity: '高',
            description: `检测到资源打开操作 (${methodName})，请确保资源被正确关闭`,
            line: node.loc?.start?.line || 0
          })
        }
      }
    }
  })
}

const detectInefficientAlgorithms = (ast, filename, performanceIssues) => {
  simple(ast, {
    ForStatement: (node) => {
      const body = node.body
      if (body.type === 'BlockStatement') {
        body.body.forEach(statement => {
          if (statement.type === 'ForStatement' || statement.type === 'WhileStatement') {
            performanceIssues.push({
              file: filename,
              type: '嵌套循环',
              severity: '高',
              description: '检测到嵌套循环，可能导致 O(n^2) 时间复杂度',
              line: node.loc?.start?.line || 0
            })
          }
        })
      }
    }
  })
}

const detectDuplicateCode = (code, filename, codeSmells) => {
  const lines = code.split('\n')
  const blocks = []

  for (let i = 0; i < lines.length - 5; i++) {
    const block = lines.slice(i, i + 5).join('\n')
    for (let j = i + 1; j < lines.length - 5; j++) {
      const compareBlock = lines.slice(j, j + 5).join('\n')
      if (block === compareBlock && block.trim().length > 0) {
        codeSmells.push({
          file: filename,
          type: '重复代码',
          severity: '中',
          description: '检测到重复代码块，建议提取为公共函数',
          line: i + 1
        })
        break
      }
    }
  }
}
