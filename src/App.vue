<template>
  <div class="app-container">
    <header class="app-header">
      <h1>智能书签管理工具</h1>
      <p>完全在浏览器端运行的智能书签管理解决方案</p>
    </header>

    <div class="main-content">
      <a-tabs v-model:activeKey="activeTab" type="card">
        <a-tab-pane key="1" tab="书签列表">
          <BookmarkList 
            :bookmarks="bookmarks" 
            @delete="handleDeleteBookmark"
            @edit="handleEditBookmark"
          />
        </a-tab-pane>
        <a-tab-pane key="2" tab="导入书签">
          <ImportBookmarks 
            @import="handleImportBookmarks"
          />
        </a-tab-pane>
        <a-tab-pane key="3" tab="添加书签">
          <AddBookmark 
            @add="handleAddBookmark"
          />
        </a-tab-pane>
        <a-tab-pane key="4" tab="智能管理">
          <SmartManager 
            :bookmarks="bookmarks"
            @organize="handleSmartOrganize"
            @detect-duplicates="handleDetectDuplicates"
          />
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import BookmarkList from './components/BookmarkList.vue'
import ImportBookmarks from './components/ImportBookmarks.vue'
import AddBookmark from './components/AddBookmark.vue'
import SmartManager from './components/SmartManager.vue'

const activeTab = ref('1')
const bookmarks = ref([])

// 从 localStorage 加载书签
const loadBookmarks = () => {
  const saved = localStorage.getItem('bookmarks')
  if (saved) {
    bookmarks.value = JSON.parse(saved)
  }
}

// 保存书签到 localStorage
const saveBookmarks = () => {
  localStorage.setItem('bookmarks', JSON.stringify(bookmarks.value))
}

// 添加书签
const handleAddBookmark = (bookmark) => {
  const newBookmark = {
    id: Date.now(),
    ...bookmark,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  bookmarks.value.push(newBookmark)
  saveBookmarks()
}

// 导入书签
const handleImportBookmarks = (newBookmarks) => {
  const imported = newBookmarks.map(bookmark => ({
    id: Date.now() + Math.random(),
    ...bookmark,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }))
  bookmarks.value.push(...imported)
  saveBookmarks()
}

// 删除书签
const handleDeleteBookmark = (id) => {
  bookmarks.value = bookmarks.value.filter(b => b.id !== id)
  saveBookmarks()
}

// 编辑书签
const handleEditBookmark = (id, updatedBookmark) => {
  const index = bookmarks.value.findIndex(b => b.id === id)
  if (index !== -1) {
    bookmarks.value[index] = {
      ...bookmarks.value[index],
      ...updatedBookmark,
      updatedAt: new Date().toISOString()
    }
    saveBookmarks()
  }
}

// 智能组织
const handleSmartOrganize = () => {
  bookmarks.value = bookmarks.value.map(bookmark => {
    const autoTags = generateSmartTags(bookmark.title, bookmark.description)
    const category = autoCategorize(bookmark.title, bookmark.url)
    return {
      ...bookmark,
      tags: [...new Set([...(bookmark.tags || []), ...autoTags])],
      category: bookmark.category || category
    }
  })
  saveBookmarks()
}

// 重复检测
const handleDetectDuplicates = () => {
  const seenUrls = new Map()
  const duplicates = []
  
  bookmarks.value.forEach(bookmark => {
    if (seenUrls.has(bookmark.url)) {
      duplicates.push(bookmark)
    } else {
      seenUrls.set(bookmark.url, bookmark)
    }
  })
  
  if (duplicates.length > 0) {
    console.log('检测到重复书签:', duplicates)
    alert(`检测到 ${duplicates.length} 个重复书签`)
  } else {
    alert('没有发现重复书签')
  }
}

// 生成智能标签
const generateSmartTags = (title, description) => {
  const keywords = []
  const text = (title + ' ' + (description || '')).toLowerCase()
  
  const tagMap = {
    'github': '开发',
    'vue': '前端',
    'react': '前端',
    'javascript': '编程',
    'python': '编程',
    '教程': '学习',
    '文档': '学习',
    '博客': '阅读',
    '新闻': '资讯',
    '视频': '娱乐',
    '音乐': '娱乐'
  }
  
  Object.keys(tagMap).forEach(key => {
    if (text.includes(key)) {
      keywords.push(tagMap[key])
    }
  })
  
  return keywords
}

// 自动分类
const autoCategorize = (title, url) => {
  const text = (title + ' ' + url).toLowerCase()
  
  if (text.includes('github') || text.includes('code') || text.includes('programming')) {
    return '开发'
  } else if (text.includes('vue') || text.includes('react') || text.includes('javascript')) {
    return '前端'
  } else if (text.includes('news') || text.includes('article')) {
    return '资讯'
  } else if (text.includes('video') || text.includes('music')) {
    return '娱乐'
  } else {
    return '其他'
  }
}

onMounted(() => {
  loadBookmarks()
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.app-header {
  text-align: center;
  color: white;
  margin-bottom: 30px;
}

.app-header h1 {
  font-size: 2.5rem;
  margin-bottom: 10px;
  font-weight: bold;
}

.app-header p {
  font-size: 1.1rem;
  opacity: 0.9;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}
</style>