export const runCode = (files, previewRef, consoleLogs) => {
  consoleLogs.value.push({ type: 'info', message: '开始运行代码...' })
  
  let htmlContent = ''
  let cssContent = ''
  let jsContent = ''
  
  files.value.forEach(file => {
    if (file.type === 'html') {
      htmlContent = file.content
    } else if (file.type === 'css') {
      cssContent += file.content + '\n'
    } else if (file.type === 'javascript') {
      jsContent += file.content + '\n'
    }
  })
  
  const headTag = '</head>'
  const bodyTag = '</body>'
  
  if (htmlContent) {
    if (cssContent) {
      const styleTag = '<style>' + cssContent + '</style>'
      if (htmlContent.includes(headTag)) {
        htmlContent = htmlContent.replace(headTag, styleTag + headTag)
      } else {
        htmlContent = htmlContent.replace(bodyTag, styleTag + bodyTag)
      }
    }
    
    if (jsContent) {
      const scriptTag = '<script>' + jsContent + '</script>'
      htmlContent = htmlContent.replace(bodyTag, scriptTag + bodyTag)
    }
  } else {
    htmlContent = '\n      <!DOCTYPE html>\n      <html>\n      <head>\n        <style>' + cssContent + '</style>\n      </head>\n      <body>\n        <script>' + jsContent + '</script>\n      </body>\n      </html>\n    '
  }
  
  if (previewRef.value) {
    const iframeDoc = previewRef.value.contentDocument || previewRef.value.contentWindow.document
    iframeDoc.open()
    iframeDoc.write(htmlContent)
    iframeDoc.close()
  }
  
  consoleLogs.value.push({ type: 'info', message: '代码运行完成' })
}