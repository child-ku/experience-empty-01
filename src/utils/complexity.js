import { CodeParser } from './parser'

export class ComplexityAnalyzer {
  constructor() {
    this.parser = new CodeParser()
  }

  analyze(code, language) {
    const result = this.parser.parse(code, language)
    if (!result.success) {
      return result
    }

    const ast = result.ast
    const complexity = {
      success: true,
      language: language,
      cyclomatic: this.calculateCyclomatic(ast, language),
      cognitive: this.calculateCognitive(ast, language),
      halstead: this.calculateHalstead(ast, language),
      maintainability: this.calculateMaintainability(ast, language)
    }

    return complexity
  }

  calculateCyclomatic(ast, language) {
    let complexity = 1

    const visitor = {
      IfStatement() { complexity++ },
      ForStatement() { complexity++ },
      ForInStatement() { complexity++ },
      ForOfStatement() { complexity++ },
      WhileStatement() { complexity++ },
      DoWhileStatement() { complexity++ },
      SwitchStatement() { complexity++ },
      CatchClause() { complexity++ },
      LogicalExpression(node) {
        if (node.operator === '&&' || node.operator === '||') {
          complexity++
        }
      },
      ConditionalExpression() { complexity++ },
      TryStatement() { complexity++ }
    }

    this.traverse(ast, visitor)
    return complexity
  }

  calculateCognitive(ast, language) {
    let cognitive = 0

    const visitor = {
      IfStatement() { cognitive += 1 },
      ForStatement() { cognitive += 1 },
      ForInStatement() { cognitive += 1 },
      ForOfStatement() { cognitive += 1 },
      WhileStatement() { cognitive += 1 },
      DoWhileStatement() { cognitive += 1 },
      SwitchStatement() { cognitive += 1 },
      CatchClause() { cognitive += 1 },
      LogicalExpression(node) {
        if (node.operator === '&&' || node.operator === '||') {
          cognitive += 0.5
        }
      },
      ConditionalExpression() { cognitive += 0.5 },
      TryStatement() { cognitive += 1 }
    }

    this.traverse(ast, visitor)
    return Math.round(cognitive * 100) / 100
  }

  calculateHalstead(ast, language) {
    const operators = new Set()
    const operands = new Set()
    let operatorCount = 0
    let operandCount = 0

    const visitor = {
      BinaryExpression(node) {
        operators.add(node.operator)
        operatorCount++
        operandCount += 2
      },
      UnaryExpression(node) {
        operators.add(node.operator)
        operatorCount++
        operandCount++
      },
      AssignmentExpression(node) {
        operators.add(node.operator)
        operatorCount++
        operandCount += 2
      },
      UpdateExpression(node) {
        operators.add(node.operator)
        operatorCount++
        operandCount++
      },
      LogicalExpression(node) {
        operators.add(node.operator)
        operatorCount++
        operandCount += 2
      },
      CallExpression(node) {
        operators.add('()')
        operatorCount++
        operandCount++
      },
      MemberExpression(node) {
        operators.add('.')
        operatorCount++
        operandCount += 2
      },
      Identifier(node) {
        operands.add(node.name)
        operandCount++
      },
      Literal(node) {
        operands.add(node.value)
        operandCount++
      }
    }

    this.traverse(ast, visitor)

    const uniqueOperators = operators.size
    const uniqueOperands = operands.size
    const totalOperators = operatorCount
    const totalOperands = operandCount

    const vocabulary = uniqueOperators + uniqueOperands
    const length = totalOperators + totalOperands
    const volume = length > 0 ? length * Math.log2(vocabulary) : 0
    const difficulty = (uniqueOperators / 2) * (totalOperands / (uniqueOperands || 1))
    const effort = volume * difficulty
    const time = effort / 18
    const bugs = volume / 3000

    return {
      vocabulary,
      length,
      volume: Math.round(volume * 100) / 100,
      difficulty: Math.round(difficulty * 100) / 100,
      effort: Math.round(effort * 100) / 100,
      time: Math.round(time * 100) / 100,
      bugs: Math.round(bugs * 100) / 100
    }
  }

  calculateMaintainability(ast, language) {
    const lines = ast.loc?.end.line || 1
    const functions = this.extractFunctions(ast)
    const avgFunctionSize = functions.length > 0 ? lines / functions.length : 1
    const cyclomatic = this.calculateCyclomatic(ast, language)

    const maintainabilityIndex = 171 - (3.42 * Math.log(avgFunctionSize)) - (40 * Math.log(cyclomatic))
    return Math.max(0, Math.min(100, Math.round(maintainabilityIndex * 100) / 100))
  }

  extractFunctions(ast) {
    const functions = []
    this.traverse(ast, {
      FunctionDeclaration(node) {
        functions.push(node)
      },
      FunctionExpression(node) {
        functions.push(node)
      }
    })
    return functions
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
