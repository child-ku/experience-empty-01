import * as acornWalk from 'acorn-walk'
const { simple } = acornWalk

export const calculateComplexity = (ast) => {
  if (!ast) return { cyclomatic: 1, cognitive: 1, halstead: { volume: 0, difficulty: 0, effort: 0, time: 0, bugs: 0 } }

  const cyclomatic = calculateCyclomaticComplexity(ast)
  const cognitive = calculateCognitiveComplexity(ast)
  const halstead = calculateHalsteadMetrics(ast)

  return { cyclomatic, cognitive, halstead }
}

const calculateCyclomaticComplexity = (ast) => {
  let complexity = 1

  simple(ast, {
    IfStatement: () => complexity++,
    ForStatement: () => complexity++,
    ForInStatement: () => complexity++,
    ForOfStatement: () => complexity++,
    WhileStatement: () => complexity++,
    DoWhileStatement: () => complexity++,
    SwitchCase: () => complexity++,
    ConditionalExpression: () => complexity++,
    LogicalExpression: (node) => {
      if (node.operator === '&&' || node.operator === '||') {
        complexity++
      }
    },
    CatchClause: () => complexity++
  })

  return complexity
}

const calculateCognitiveComplexity = (ast) => {
  let complexity = 0
  let nestingDepth = 0

  const incrementComplexity = () => {
    complexity += 1 + nestingDepth
  }

  simple(ast, {
    IfStatement: () => incrementComplexity(),
    ForStatement: () => incrementComplexity(),
    ForInStatement: () => incrementComplexity(),
    ForOfStatement: () => incrementComplexity(),
    WhileStatement: () => incrementComplexity(),
    DoWhileStatement: () => incrementComplexity(),
    SwitchCase: () => incrementComplexity(),
    CatchClause: () => incrementComplexity(),
    ArrowFunctionExpression: () => nestingDepth++,
    FunctionExpression: () => nestingDepth++,
    FunctionDeclaration: () => nestingDepth++
  })

  return Math.max(1, complexity)
}

const calculateHalsteadMetrics = (ast) => {
  const operators = new Set()
  const operands = new Set()
  let operatorCount = 0
  let operandCount = 0

  simple(ast, {
    Identifier: (node, state, parent) => {
      if (parent && parent.type === 'CallExpression' && parent.callee === node) {
        operators.add(node.name)
        operatorCount++
      } else {
        operands.add(node.name)
        operandCount++
      }
    },
    Literal: (node) => {
      operands.add(node.value)
      operandCount++
    },
    BinaryExpression: (node) => {
      operators.add(node.operator)
      operatorCount++
    },
    LogicalExpression: (node) => {
      operators.add(node.operator)
      operatorCount++
    },
    UnaryExpression: (node) => {
      operators.add(node.operator)
      operatorCount++
    },
    AssignmentExpression: (node) => {
      operators.add(node.operator)
      operatorCount++
    }
  })

  const n1 = operators.size
  const n2 = operands.size
  const N1 = operatorCount
  const N2 = operandCount

  const volume = (N1 + N2) * Math.log2(n1 + n2)
  const difficulty = (n1 / 2) * (N2 / n2)
  const effort = difficulty * volume
  const time = effort / 18
  const bugs = volume / 3000

  return { volume, difficulty, effort, time, bugs }
}
