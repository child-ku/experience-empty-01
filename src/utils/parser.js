import * as acorn from 'acorn'
import * as acornWalk from 'acorn-walk'
import * as esprima from 'esprima'
import * as escodegen from 'escodegen'

export class CodeParser {
  constructor() {
    this.parsers = {
      javascript: this.parseJavaScript.bind(this),
      typescript: this.parseTypeScript.bind(this),
      java: this.parseJava.bind(this)
    }
  }

  parse(code, language = 'javascript') {
    if (this.parsers[language]) {
      return this.parsers[language](code)
    }
    throw new Error(`Unsupported language: ${language}`)
  }

  parseJavaScript(code) {
    try {
      const ast = acorn.parse(code, {
        ecmaVersion: 'latest',
        sourceType: 'module',
        locations: true,
        ranges: true
      })
      
      return {
        success: true,
        ast: ast,
        language: 'javascript',
        errors: []
      }
    } catch (error) {
      return {
        success: false,
        ast: null,
        language: 'javascript',
        errors: [error.message]
      }
    }
  }

  parseTypeScript(code) {
    try {
      const ast = acorn.parse(code, {
        ecmaVersion: 'latest',
        sourceType: 'module',
        locations: true,
        ranges: true,
        allowReserved: true,
        allowReturnOutsideFunction: true
      })
      
      return {
        success: true,
        ast: ast,
        language: 'typescript',
        errors: []
      }
    } catch (error) {
      return {
        success: false,
        ast: null,
        language: 'typescript',
        errors: [error.message]
      }
    }
  }

  parseJava(code) {
    try {
      const lines = code.split('\n')
      const javaAst = this.parseJavaAST(lines)
      
      return {
        success: true,
        ast: javaAst,
        language: 'java',
        errors: []
      }
    } catch (error) {
      return {
        success: false,
        ast: null,
        language: 'java',
        errors: [error.message]
      }
    }
  }

  parseJavaAST(lines) {
    const ast = {
      type: 'Program',
      body: [],
      sourceType: 'script',
      loc: { start: { line: 1, column: 0 }, end: { line: lines.length, column: lines[lines.length - 1]?.length || 0 } }
    }

    let currentClass = null
    let currentMethod = null
    let inClass = false
    let inMethod = false
    let inComment = false

    lines.forEach((line, index) => {
      const lineNum = index + 1
      const trimmedLine = line.trim()

      if (trimmedLine.startsWith('/*')) {
        inComment = true
      }
      if (trimmedLine.endsWith('*/')) {
        inComment = false
      }
      if (inComment || trimmedLine.startsWith('//') || trimmedLine === '') {
        return
      }

      if (trimmedLine.startsWith('class ') || trimmedLine.endsWith(' class') || trimmedLine.includes(' class ')) {
        const classNameMatch = trimmedLine.match(/class\s+(\w+)/)
        if (classNameMatch) {
          currentClass = {
            type: 'ClassDeclaration',
            id: { type: 'Identifier', name: classNameMatch[1] },
            body: { type: 'ClassBody', body: [] },
            superClass: null,
            loc: { start: { line: lineNum, column: 0 }, end: { line: lineNum, column: line.length } }
          }
          ast.body.push(currentClass)
          inClass = true
          inMethod = false
        }
      } else if (trimmedLine.includes('(') && trimmedLine.includes(')') && !trimmedLine.startsWith('if') && !trimmedLine.startsWith('while') && !trimmedLine.startsWith('for')) {
        const methodMatch = trimmedLine.match(/(public|protected|private|static|final)?\s*(\w+)\s+(\w+)\s*\(.*\)/)
        if (methodMatch && inClass) {
          currentMethod = {
            type: 'MethodDefinition',
            key: { type: 'Identifier', name: methodMatch[3] },
            value: { type: 'FunctionExpression', params: [], body: { type: 'BlockStatement', body: [] } },
            computed: false,
            static: trimmedLine.includes('static'),
            loc: { start: { line: lineNum, column: 0 }, end: { line: lineNum, column: line.length } }
          }
          currentClass.body.body.push(currentMethod)
          inMethod = true
        }
      }
    })

    return ast
  }

  getAST(ast) {
    return JSON.parse(JSON.stringify(ast))
  }

  getTokens(code, language) {
    try {
      if (language === 'javascript' || language === 'typescript') {
        return esprima.tokenize(code)
      } else if (language === 'java') {
        return this.tokenizeJava(code)
      }
    } catch (error) {
      return []
    }
  }

  tokenizeJava(code) {
    const tokens = []
    const lines = code.split('\n')
    lines.forEach((line, lineNum) => {
      const trimmedLine = line.trim()
      if (trimmedLine === '' || trimmedLine.startsWith('//')) {
        return
      }
      const words = trimmedLine.split(/\s+/)
      words.forEach((word, index) => {
        if (word.match(/^[A-Za-z_][A-Za-z0-9_]*$/)) {
          tokens.push({ type: 'Identifier', value: word, loc: { start: { line: lineNum + 1, column: 0 } } })
        } else if (word.match(/^[0-9]+(\.[0-9]+)?$/)) {
          tokens.push({ type: 'NumericLiteral', value: word, loc: { start: { line: lineNum + 1, column: 0 } } })
        } else if (word.match(/^"[^"]*"$/)) {
          tokens.push({ type: 'StringLiteral', value: word, loc: { start: { line: lineNum + 1, column: 0 } } })
        } else if (word.match(/^[(){}\[\];,.<>+-/*=!&|]+$/)) {
          tokens.push({ type: 'Punctuator', value: word, loc: { start: { line: lineNum + 1, column: 0 } } })
        }
      })
    })
    return tokens
  }
}
