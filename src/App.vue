<template>
  <div class="app-container">
    <header class="app-header">
      <h1>智能书签管理工具</h1>
    </header>

    <main class="app-main">
      <a-tabs v-model:activeKey="activeTab" type="card">
        <a-tab-pane key="import" tab="导入书签">
          <div class="import-section">
            <a-space direction="vertical" size="large" style="width: 100%">
              <a-card title="浏览器书签导入">
                <a-upload
                  name="file"
                  :show-upload-list="false"
                  :before-upload="handleBrowserBookmarkUpload"
                  accept=".html"
                >
                  <a-button type="primary">
                    <template #icon><UploadOutlined /></template>
                    上传浏览器书签HTML文件
                  </a-button>
                </a-upload>
                <div style="margin-top: 8px; color: #666;">
                  支持 Chrome/Firefox/Edge 导出的书签文件
                </div>
              </a-card>

              <a-card title="批量导入">
                <a-space wrap>
                  <a-upload
                    name="file"
                    :show-upload-list="false"
                    :before-upload="handleCSVUpload"
                    accept=".csv"
                  >
                    <a-button type="primary">
                      <template #icon><UploadOutlined /></template>
                      上传CSV文件
                    </a-button>
                  </a-upload>
                  <a-upload
                    name="file"
                    :show-upload-list="false"
                    :before-upload="handleJSONUpload"
                    accept=".json"
                  >
                    <a-button type="primary">
                      <template #icon><UploadOutlined /></template>
                      上传JSON文件
                    </a-button>
                  </a-upload>
                </a-space>
              </a-card>

              <a-card title="手动添加">
                <a-form layout="vertical">
                  <a-row :gutter="16">
                    <a-col :span="12">
                      <a-form-item label="标题">
                        <a-input v-model:value="newBookmark.title" placeholder="输入书签标题" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="URL">
                        <a-input v-model:value="newBookmark.url" placeholder="输入URL地址" />
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-row :gutter="16">
                    <a-col :span="12">
                      <a-form-item label="标签">
                        <a-input v-model:value="newBookmark.tags" placeholder="用逗号分隔多个标签" />
                      </a-form-item>
                    </a-col>
                    <a-col :span="12">
                      <a-form-item label="分类">
                        <a-select v-model:value="newBookmark.category" placeholder="选择或输入分类">
                          <a-select-option value="技术">技术</a-select-option>
                          <a-select-option value="学习">学习</a-select-option>
                          <a-select-option value="娱乐">娱乐</a-select-option>
                          <a-select-option value="工作">工作</a-select-option>
                          <a-select-option value="其他">其他</a-select-option>
                        </a-select>
                      </a-form-item>
                    </a-col>
                  </a-row>
                  <a-form-item label="描述">
                    <a-textarea v-model:value="newBookmark.description" rows="3" placeholder="输入书签描述" />
                  </a-form-item>
                  <a-form-item>
                    <a-button type="primary" @click="addBookmark">
                      <template #icon><PlusOutlined /></template>
                      添加书签
                    </a-button>
                  </a-form-item>
                </a-form>
              </a-card>
            </a-space>
          </div>
        </a-tab-pane>

        <a-tab-pane key="manage" tab="管理书签">
          <div class="manage-section">
            <a-card>
              <template #extra>
                <a-space>
                  <a-button @click="detectDuplicates">
                    <template #icon><SearchOutlined /></template>
                    检测重复
                  </a-button>
                  <a-button type="primary" @click="organizeBookmarks">
                    <template #icon><SortAscendingOutlined /></template>
                    智能整理
                  </a-button>
                </a-space>
              </template>

              <a-row :gutter="16" style="margin-bottom: 16px;">
                <a-col :span="8">
                  <a-input-search
                    placeholder="搜索书签"
                    allow-clear
                    enter-button
                    @search="onSearch"
                  />
                </a-col>
                <a-col :span="6">
                  <a-select v-model:value="filterCategory" placeholder="按分类筛选" allow-clear>
                    <a-select-option v-for="cat in categories" :key="cat" :value="cat">
                      {{ cat }}
                    </a-select-option>
                  </a-select>
                </a-col>
              </a-row>

              <a-list
                :grid="{ gutter: 16, column: 4 }"
                :data-source="filteredBookmarks"
              >
                <template #renderItem="{ item }">
                  <a-list-item>
                    <a-card hoverable>
                      <template #cover>
                        <img
                          alt="bookmark"
                          :src="'https://www.google.com/s2/favicons?domain=' + item.url + '&sz=128'"
                          style="height: 120px; object-fit: contain; padding: 20px; background: #f5f5f5;"
                        >
                      </template>
                      <template #actions>
                        <EditOutlined @click.stop="showEditModal(item)" />
                        <DeleteOutlined @click.stop="deleteBookmark(item.id)" />
                      </template>
                      <a-card-meta>
                        <template #title>
                          <a 
                            :href="item.url" 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            style="color: #1890ff; text-decoration: none;"
                          >
                            {{ item.title }}
                          </a>
                        </template>
                        <template #description>
                          <div>
                            <div style="margin-bottom: 4px; color: #666; font-size: 12px; word-break: break-all;">
                              {{ item.url }}
                            </div>
                            <a-tag color="green" size="small">
                              {{ item.category }}
                            </a-tag>
                            <a-tag v-for="tag in item.tags" :key="tag" color="blue" size="small" style="margin-left: 4px">
                              {{ tag }}
                            </a-tag>
                          </div>
                        </template>
                      </a-card-meta>
                    </a-card>
                  </a-list-item>
                </template>
              </a-list>
            </a-card>
          </div>
        </a-tab-pane>
      </a-tabs>
    </main>

    <!-- 编辑书签模态框 -->
    <a-modal
      v-model:open="editModalVisible"
      title="编辑书签"
      @ok="saveEdit"
      @cancel="closeEditModal"
    >
      <a-form layout="vertical">
        <a-row :gutter="16">
          <a-col :span="24">
            <a-form-item label="标题">
              <a-input v-model:value="editingBookmark.title" placeholder="输入书签标题" />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="URL">
              <a-input v-model:value="editingBookmark.url" placeholder="输入URL地址" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="标签">
              <a-input v-model:value="editingBookmark.tagsText" placeholder="用逗号分隔多个标签" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="分类">
              <a-select v-model:value="editingBookmark.category" placeholder="选择或输入分类">
                <a-select-option value="技术">技术</a-select-option>
                <a-select-option value="学习">学习</a-select-option>
                <a-select-option value="娱乐">娱乐</a-select-option>
                <a-select-option value="工作">工作</a-select-option>
                <a-select-option value="其他">其他</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="描述">
              <a-textarea v-model:value="editingBookmark.description" rows="3" placeholder="输入书签描述" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import Papa from 'papaparse'
import {
  UploadOutlined,
  PlusOutlined,
  SearchOutlined,
  SortAscendingOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'

const activeTab = ref('import')
const bookmarks = ref([])
const newBookmark = ref({
  title: '',
  url: '',
  tags: '',
  category: '',
  description: ''
})
const searchText = ref('')
const filterCategory = ref('')
const editModalVisible = ref(false)
const editingBookmark = ref({
  id: null,
  title: '',
  url: '',
  tags: [],
  tagsText: '',
  category: '',
  description: ''
})

// 从本地存储加载书签
const loadBookmarks = () => {
  const saved = localStorage.getItem('bookmarks')
  if (saved) {
    bookmarks.value = JSON.parse(saved)
  }
}

// 保存书签到本地存储
const saveBookmarks = () => {
  localStorage.setItem('bookmarks', JSON.stringify(bookmarks.value))
}

// 添加新书签
const addBookmark = () => {
  if (!newBookmark.value.url || !newBookmark.value.title) {
    alert('请填写标题和URL')
    return
  }

  const bookmark = {
    id: Date.now(),
    title: newBookmark.value.title,
    url: newBookmark.value.url,
    tags: newBookmark.value.tags.split(',').map(t => t.trim()).filter(Boolean),
    category: newBookmark.value.category || '其他',
    description: newBookmark.value.description,
    createdAt: new Date().toISOString()
  }

  bookmarks.value.push(bookmark)
  saveBookmarks()

  // 重置表单
  newBookmark.value = {
    title: '',
    url: '',
    tags: '',
    category: '',
    description: ''
  }

  alert('书签添加成功')
}

// 打开书签
const openBookmark = (url) => {
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}

// 显示编辑模态框
const showEditModal = (bookmark) => {
  editingBookmark.value = {
    ...bookmark,
    tagsText: bookmark.tags.join(', ')
  }
  editModalVisible.value = true
}

// 关闭编辑模态框
const closeEditModal = () => {
  editModalVisible.value = false
  editingBookmark.value = {
    id: null,
    title: '',
    url: '',
    tags: [],
    tagsText: '',
    category: '',
    description: ''
  }
}

// 保存编辑
const saveEdit = () => {
  if (!editingBookmark.value.url || !editingBookmark.value.title) {
    alert('请填写标题和URL')
    return
  }

  const index = bookmarks.value.findIndex(b => b.id === editingBookmark.value.id)
  if (index !== -1) {
    bookmarks.value[index] = {
      ...editingBookmark.value,
      tags: editingBookmark.value.tagsText.split(',').map(t => t.trim()).filter(Boolean)
    }
    saveBookmarks()
    editModalVisible.value = false
    alert('书签更新成功')
  }
}

// 删除书签
const deleteBookmark = (id) => {
  if (confirm('确定要删除这个书签吗？')) {
    bookmarks.value = bookmarks.value.filter(b => b.id !== id)
    saveBookmarks()
  }
}

// 处理浏览器书签文件上传
const handleBrowserBookmarkUpload = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    const content = e.target.result
    const parser = new DOMParser()
    const doc = parser.parseFromString(content, 'text/html')
    const links = doc.querySelectorAll('a')
    
    const imported = []
    links.forEach(link => {
      const url = link.getAttribute('href')
      const title = link.textContent
      if (url && url.startsWith('http')) {
        imported.push({
          id: Date.now() + Math.random(),
          title: title,
          url: url,
          tags: [],
          category: autoCategorize(title + ' ' + url),
          description: '',
          createdAt: new Date().toISOString()
        })
      }
    })

    bookmarks.value.push(...imported)
    saveBookmarks()
    alert(`成功导入 ${imported.length} 个书签`)
  }
  reader.readAsText(file)
  return false
}

// 处理CSV文件上传
const handleCSVUpload = (file) => {
  Papa.parse(file, {
    header: true,
    complete: (results) => {
      const imported = results.data.map((row, index) => ({
        id: Date.now() + index,
        title: row.title || '',
        url: row.url || '',
        tags: row.tags ? row.tags.split(',').map(t => t.trim()) : [],
        category: row.category || autoCategorize(row.title + ' ' + row.url),
        description: row.description || '',
        createdAt: new Date().toISOString()
      })).filter(item => item.url && item.url.startsWith('http'))

      bookmarks.value.push(...imported)
      saveBookmarks()
      alert(`成功导入 ${imported.length} 个书签`)
    }
  })
  return false
}

// 处理JSON文件上传
const handleJSONUpload = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result)
      const imported = Array.isArray(data) ? data : [data]
      
      const validBookmarks = imported.map((item, index) => ({
        id: Date.now() + index,
        title: item.title || '',
        url: item.url || '',
        tags: Array.isArray(item.tags) ? item.tags : item.tags ? item.tags.split(',').map(t => t.trim()) : [],
        category: item.category || autoCategorize(item.title + ' ' + item.url),
        description: item.description || '',
        createdAt: new Date().toISOString()
      })).filter(item => item.url && item.url.startsWith('http'))

      bookmarks.value.push(...validBookmarks)
      saveBookmarks()
      alert(`成功导入 ${validBookmarks.length} 个书签`)
    } catch (error) {
      alert('JSON文件格式错误')
    }
  }
  reader.readAsText(file)
  return false
}

// 自动分类
const autoCategorize = (text) => {
  const lowerText = text.toLowerCase()
  if (lowerText.includes('code') || lowerText.includes('programming') || lowerText.includes('tech') || lowerText.includes('developer')) {
    return '技术'
  } else if (lowerText.includes('learn') || lowerText.includes('study') || lowerText.includes('course') || lowerText.includes('education')) {
    return '学习'
  } else if (lowerText.includes('video') || lowerText.includes('music') || lowerText.includes('game') || lowerText.includes('entertainment')) {
    return '娱乐'
  } else if (lowerText.includes('work') || lowerText.includes('office') || lowerText.includes('business') || lowerText.includes('productivity')) {
    return '工作'
  }
  return '其他'
}

// 检测重复
const detectDuplicates = () => {
  const seen = new Set()
  const duplicates = []
  
  bookmarks.value.forEach(bookmark => {
    if (seen.has(bookmark.url)) {
      duplicates.push(bookmark)
    } else {
      seen.add(bookmark.url)
    }
  })
  
  if (duplicates.length > 0) {
    alert(`检测到 ${duplicates.length} 个重复书签`)
    console.log('重复书签:', duplicates)
  } else {
    alert('没有发现重复书签')
  }
}

// 智能整理
const organizeBookmarks = () => {
  bookmarks.value.forEach(bookmark => {
    bookmark.category = autoCategorize(bookmark.title + ' ' + bookmark.url)
  })
  saveBookmarks()
  alert('书签整理完成')
}

// 搜索
const onSearch = (value) => {
  searchText.value = value
}

// 计算属性
const categories = computed(() => {
  const cats = new Set()
  bookmarks.value.forEach(b => cats.add(b.category))
  return Array.from(cats)
})

const filteredBookmarks = computed(() => {
  return bookmarks.value.filter(bookmark => {
    const matchesSearch = !searchText.value || 
      bookmark.title.toLowerCase().includes(searchText.value.toLowerCase()) ||
      bookmark.url.toLowerCase().includes(searchText.value.toLowerCase()) ||
      bookmark.description.toLowerCase().includes(searchText.value.toLowerCase()) ||
      bookmark.tags.some(tag => tag.toLowerCase().includes(searchText.value.toLowerCase()))
    
    const matchesCategory = !filterCategory.value || bookmark.category === filterCategory.value
    
    return matchesSearch && matchesCategory
  })
})

// 生命周期
onMounted(() => {
  loadBookmarks()
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background-color: #f0f2f5;
}

.app-header {
  background-color: #001529;
  color: white;
  padding: 16px 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.app-header h1 {
  margin: 0;
  font-size: 24px;
}

.app-main {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.import-section,
.manage-section {
  min-height: 400px;
}
</style>