import { CodeParser } from './parser'

export class ASTAnalyzer {
  constructor() {
    this.parser = new CodeParser()
  }

  analyze(code, language) {
    const result = this.parser.parse(code, language)
    if (!result.success) {
      return result
    }

    const ast = result.ast
    const analysis = {
      success: true,
      language: language,
      structure: this.extractStructure(ast, language),
      dependencies: this.extractDependencies(ast, language),
      callGraph: this.extractCallGraph(ast, language),
      functions: this.extractFunctions(ast, language),
      classes: this.extractClasses(ast, language),
      variables: this.extractVariables(ast, language)
    }

    return analysis
  }

  extractStructure(ast, language) {
    const structure = {
      functions: [],
      classes: [],
      variables: [],
      imports: [],
      exports: []
    }

    if (language === 'javascript' || language === 'typescript') {
      this.traverseJavaScriptAST(ast, structure)
    } else if (language === 'java') {
      this.traverseJavaAST(ast, structure)
    }

    return structure
  }

  traverseJavaScriptAST(ast, structure) {
    const visitor = {
      FunctionDeclaration(node) {
        structure.functions.push({
          name: node.id?.name || 'anonymous',
          start: node.loc?.start,
          end: node.loc?.end,
          parameters: node.params.map(p => p.name || p.type || 'unknown'),
          complexity: 0
        })
      },
      FunctionExpression(node) {
        if (node.id) {
          structure.functions.push({
            name: node.id.name,
            start: node.loc?.start,
            end: node.loc?.end,
            parameters: node.params.map(p => p.name || p.type || 'unknown'),
            complexity: 0
          })
        }
      },
      ClassDeclaration(node) {
        structure.classes.push({
          name: node.id?.name || 'anonymous',
          start: node.loc?.start,
          end: node.loc?.end,
          methods: node.body.body.filter(m => m.type === 'MethodDefinition').map(m => m.key.name)
        })
      },
      VariableDeclaration(node) {
        node.declarations.forEach(decl => {
          structure.variables.push({
            name: decl.id?.name || 'anonymous',
            start: node.loc?.start,
            end: node.loc?.end,
            type: 'variable'
          })
        })
      },
      ImportDeclaration(node) {
        structure.imports.push({
          module: node.source.value,
          specifiers: node.specifiers.map(s => s.imported?.name || s.local?.name || '*')
        })
      },
      ExportNamedDeclaration(node) {
        structure.exports.push({
          type: 'named',
          declarations: node.declaration ? [node.declaration.id?.name] : node.specifiers.map(s => s.exported?.name)
        })
      },
      ExportDefaultDeclaration(node) {
        structure.exports.push({
          type: 'default',
          declaration: node.declaration?.id?.name || 'default'
        })
      }
    }

    this.traverse(ast, visitor)
  }

  traverseJavaAST(ast, structure) {
    ast.body.forEach(node => {
      if (node.type === 'ClassDeclaration') {
        structure.classes.push({
          name: node.id.name,
          start: node.loc.start,
          end: node.loc.end,
          methods: node.body.body.filter(m => m.type === 'MethodDefinition').map(m => m.key.name)
        })

        node.body.body.forEach(method => {
          if (method.type === 'MethodDefinition') {
            structure.functions.push({
              name: method.key.name,
              start: method.loc.start,
              end: method.loc.end,
              parameters: [],
              complexity: 0
            })
          }
        })
      }
    })
  }

  extractDependencies(ast, language) {
    const dependencies = {
      internal: [],
      external: []
    }

    if (language === 'javascript' || language === 'typescript') {
      ast.body.forEach(node => {
        if (node.type === 'ImportDeclaration') {
          const module = node.source.value
          if (module.startsWith('./') || module.startsWith('../')) {
            dependencies.internal.push(module)
          } else {
            dependencies.external.push(module)
          }
        }
      })
    }

    return dependencies
  }

  extractCallGraph(ast, language) {
    const callGraph = {
      nodes: [],
      edges: []
    }

    const visited = new Set()

    const addNode = (name, type = 'function') => {
      if (!visited.has(name)) {
        visited.add(name)
        callGraph.nodes.push({ id: name, label: name, type })
      }
    }

    const addEdge = (from, to) => {
      callGraph.edges.push({ from, to })
    }

    if (language === 'javascript' || language === 'typescript') {
      this.traverse(ast, {
        CallExpression(node) {
          if (node.callee.type === 'Identifier') {
            const caller = this.getCurrentFunction()
            const callee = node.callee.name
            if (caller && callee) {
              addNode(caller, 'function')
              addNode(callee, 'function')
              addEdge(caller, callee)
            }
          }
        }
      })
    }

    return callGraph
  }

  extractFunctions(ast, language) {
    const functions = []
    if (language === 'javascript' || language === 'typescript') {
      this.traverse(ast, {
        FunctionDeclaration(node) {
          functions.push({
            name: node.id?.name || 'anonymous',
            start: node.loc?.start,
            end: node.loc?.end,
            parameters: node.params.length
          })
        },
        FunctionExpression(node) {
          if (node.id) {
            functions.push({
              name: node.id.name,
              start: node.loc?.start,
              end: node.loc?.end,
              parameters: node.params.length
            })
          }
        }
      })
    }
    return functions
  }

  extractClasses(ast, language) {
    const classes = []
    if (language === 'javascript' || language === 'typescript') {
      this.traverse(ast, {
        ClassDeclaration(node) {
          classes.push({
            name: node.id?.name || 'anonymous',
            start: node.loc?.start,
            end: node.loc?.end,
            methods: node.body.body.filter(m => m.type === 'MethodDefinition').length
          })
        }
      })
    }
    return classes
  }

  extractVariables(ast, language) {
    const variables = []
    if (language === 'javascript' || language === 'typescript') {
      this.traverse(ast, {
        VariableDeclaration(node) {
          node.declarations.forEach(decl => {
            variables.push({
              name: decl.id?.name || 'anonymous',
              start: node.loc?.start,
              end: node.loc?.end,
              type: node.kind
            })
          })
        }
      })
    }
    return variables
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

  getCurrentFunction() {
    return null
  }
}
