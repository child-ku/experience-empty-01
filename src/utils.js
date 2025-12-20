// 工具函数文件，避免在Vue模板中直接使用HTML标签字符串
export const updatePreview = (files, previewRef) => {
  const htmlFile = files.find(f => f.name.endsWith('.html'))
  const cssFile = files.find(f => f.name.endsWith('.css'))
  const jsFile = files.find(f => f.name.endsWith('.js'))

  let htmlContent = htmlFile ? htmlFile.content : '<!DOCTYPE html><html><body></body></html>'

  // 注入CSS
  if (cssFile) {
    const styleTag = '<style>' + cssFile.content + '</style>'
    if (htmlContent.includes('</head>')) {
      htmlContent = htmlContent.replace('</head>', styleTag + '</head>')
    } else {
      htmlContent = htmlContent.replace('<body>', '<head>' + styleTag + '</head><body>')
    }
  }

  // 注入JavaScript
  if (jsFile) {
    const scriptTag = '<script>' + jsFile.content + '</script>'
    htmlContent = htmlContent.replace('</body>', scriptTag + '</body>')
  }

  if (previewRef) {
    const iframe = previewRef
    iframe.srcdoc = htmlContent
  }
}
