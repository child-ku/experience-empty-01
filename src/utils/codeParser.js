import * as acorn from 'acorn'
import * as acornWalk from 'acorn-walk'
const { simple } = acornWalk

export const parseJavaScript = (code) => {
  try {
    return acorn.parse(code, {
      ecmaVersion: 'latest',
      sourceType: 'module'
    })
  } catch (error) {
    console.error('Error parsing JavaScript:', error)
    return null
  }
}

export const parseJava = (code) => {
  console.log('Java parsing not fully implemented yet')
  return null
}

export const extractDependencies = (ast) => {
  const dependencies = []

  if (!ast) return dependencies

  simple(ast, {
    ImportDeclaration(node) {
      dependencies.push({ type: 'import', source: node.source.value })
    },
    CallExpression(node) {
      if (node.callee.type === 'Identifier' && node.callee.name === 'require') {
        const arg = node.arguments[0]
        if (arg && arg.type === 'Literal' && typeof arg.value === 'string') {
          dependencies.push({ type: 'require', source: arg.value })
        }
      }
    }
  })

  return dependencies
}

export const extractFunctions = (ast) => {
  const functions = []

  if (!ast) return functions

  const extractFunctionInfo = (node, type) => {
    const name = node.id ? node.id.name : 'anonymous'
    const params = node.params ? node.params.length : 0

    functions.push({
      name,
      type,
      params,
      start: node.start,
      end: node.end
    })
  }

  simple(ast, {
    FunctionDeclaration: (node) => extractFunctionInfo(node, 'function'),
    FunctionExpression: (node) => extractFunctionInfo(node, 'expression'),
    ArrowFunctionExpression: (node) => extractFunctionInfo(node, 'arrow')
  })

  return functions
}
