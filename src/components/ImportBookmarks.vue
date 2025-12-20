<template>
  <div class="import-bookmarks">
    <a-row :gutter="[16, 16]">
      <a-col :span="8">
        <a-card title="浏览器书签导入" bordered={false}>
          <p>导入 Chrome/Firefox/Edge 导出的 HTML 书签文件</p>
          <a-upload
            v-model:file-list="htmlFileList"
            accept=".html"
            :before-upload="beforeHtmlUpload"
            :show-upload-list="false"
          >
            <a-button type="primary" block>
              <UploadOutlined /> 选择 HTML 文件
            </a-button>
          </a-upload>
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card title="CSV 批量导入" bordered={false}>
          <p>从 CSV 文件批量导入书签数据</p>
          <a-upload
            v-model:file-list="csvFileList"
            accept=".csv"
            :before-upload="beforeCsvUpload"
            :show-upload-list="false"
          >
            <a-button type="primary" block>
              <UploadOutlined /> 选择 CSV 文件
            </a-button>
          </a-upload>
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card title="JSON 批量导入" bordered={false}>
          <p>从 JSON 文件批量导入书签数据</p>
          <a-upload
            v-model:file-list="jsonFileList"
            accept=".json"
            :before-upload="beforeJsonUpload"
            :show-upload-list="false"
          >
            <a-button type="primary" block>
              <UploadOutlined /> 选择 JSON 文件
            </a-button>
          </a-upload>
        </a-card>
      </a-col>
    </a-row>

    <a-card title="导入说明" style="margin-top: 20px">
      <h4>CSV 文件格式要求：</h4>
      <pre>title,url,tags,description,category
书签标题,https://example.com,标签1,标签2,描述,分类</pre>
      
      <h4 style="margin-top: 16px">JSON 文件格式要求：</h4>
      <pre>[{
  "title": "书签标题",
  "url": "https://example.com",
  "tags": ["标签1", "标签2"],
  "description": "描述",
  "category": "分类"
}]</pre>
    </a-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { UploadOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'

const emit = defineEmits(['import'])

const htmlFileList = ref([])
const csvFileList = ref([])
const jsonFileList = ref([])

// 处理 HTML 文件上传
const beforeHtmlUpload = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    const content = e.target.result
    const bookmarks = parseHtmlBookmarks(content)
    emit('import', bookmarks)
    message.success(`成功导入 ${bookmarks.length} 个书签`)
  }
  reader.readAsText(file)
  return false
}

// 处理 CSV 文件上传
const beforeCsvUpload = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    const content = e.target.result
    const bookmarks = parseCsvBookmarks(content)
    emit('import', bookmarks)
    message.success(`成功导入 ${bookmarks.length} 个书签`)
  }
  reader.readAsText(file)
  return false
}

// 处理 JSON 文件上传
const beforeJsonUpload = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    const content = e.target.result
    const bookmarks = JSON.parse(content)
    emit('import', bookmarks)
    message.success(`成功导入 ${bookmarks.length} 个书签`)
  }
  reader.readAsText(file)
  return false
}

// 解析 HTML 书签
const parseHtmlBookmarks = (htmlContent) => {
  const bookmarks = []
  const parser = new DOMParser()
  const doc = parser.parseFromString(htmlContent, 'text/html')
  const anchors = doc.querySelectorAll('a')
  
  anchors.forEach(anchor => {
    const href = anchor.getAttribute('href')
    const title = anchor.textContent.trim()
    
    if (href && href.startsWith('http')) {
      bookmarks.push({
        title,
        url: href,
        tags: [],
        description: '',
        category: ''
      })
    }
  })
  
  return bookmarks
}

// 解析 CSV 书签
const parseCsvBookmarks = (csvContent) => {
  const lines = csvContent.split('\n').filter(line => line.trim())
  const headers = lines[0].split(',').map(h => h.trim())
  const bookmarks = []
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim())
    const bookmark = {}
    
    headers.forEach((header, index) => {
      if (values[index]) {
        if (header === 'tags') {
          bookmark.tags = values[index].split(';').map(t => t.trim())
        } else {
          bookmark[header] = values[index]
        }
      }
    })
    
    if (bookmark.url) {
      bookmarks.push(bookmark)
    }
  }
  
  return bookmarks
}
</script>

<style scoped>
.import-bookmarks {
  padding: 20px;
}

pre {
  background: #f6f8fa;
  padding: 12px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 12px;
  margin: 8px 0;
}
</style>