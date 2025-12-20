<template>
  <div class="bookmark-list">
    <div class="search-bar">
      <a-input-search
        v-model:value="searchText"
        placeholder="搜索书签..."
        style="width: 300px"
        @search="onSearch"
      />
      <a-select
        v-model:value="filterCategory"
        placeholder="按分类筛选"
        style="width: 200px; margin-left: 10px"
      >
        <a-select-option value="">全部</a-select-option>
        <a-select-option v-for="category in categories" :key="category" :value="category">
          {{ category }}
        </a-select-option>
      </a-select>
    </div>

    <a-list
      grid={{ gutter: 16, column: 4 }}
      :data-source="filteredBookmarks"
    >
      <template #renderItem="{ item }">
        <a-list-item>
          <a-card
            hoverable
            :title="item.title"
          >
            <template #extra>
              <div class='card-actions'>
                <a-button type='text' size='small' @click='handleEdit(item)'>
                  <EditOutlined />
                </a-button>
                <a-button type='text' size='small' danger @click='handleDelete(item.id)'>
                  <DeleteOutlined />
                </a-button>
              </div>
            </template>
            <template #cover>
              <div class="bookmark-favicon">
                <img
                  :src="`https://www.google.com/s2/favicons?domain=${getDomain(item.url)}&sz=64`"
                  :alt="item.title"
                />
              </div>
            </template>
            <p class="bookmark-url">{{ item.url }}</p>
            <p class="bookmark-description">{{ item.description || '无描述' }}</p>
            <div class="bookmark-tags">
              <a-tag v-for="tag in item.tags" :key="tag" color="blue">
                {{ tag }}
              </a-tag>
            </div>
            <div class="bookmark-meta">
              <span class="bookmark-category">{{ item.category || '未分类' }}</span>
            </div>
          </a-card>
        </a-list-item>
      </template>
    </a-list>

    <!-- 编辑对话框 -->
    <a-modal
      v-model:open="editModalVisible"
      title="编辑书签"
      @ok="handleEditOk"
      @cancel="handleEditCancel"
    >
      <EditBookmarkForm
        :bookmark="editingBookmark"
        @update="handleEditUpdate"
      />
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'

const props = defineProps({
  bookmarks: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['delete', 'edit'])

const searchText = ref('')
const filterCategory = ref('')
const editModalVisible = ref(false)
const editingBookmark = ref(null)

// 获取所有分类
const categories = computed(() => {
  const cats = new Set()
  props.bookmarks.forEach(bookmark => {
    if (bookmark.category) {
      cats.add(bookmark.category)
    }
  })
  return Array.from(cats)
})

// 过滤书签
const filteredBookmarks = computed(() => {
  return props.bookmarks.filter(bookmark => {
    const matchesSearch = !searchText.value || 
      bookmark.title.toLowerCase().includes(searchText.value.toLowerCase()) ||
      bookmark.url.toLowerCase().includes(searchText.value.toLowerCase()) ||
      bookmark.description?.toLowerCase().includes(searchText.value.toLowerCase())
    
    const matchesCategory = !filterCategory.value || bookmark.category === filterCategory.value
    
    return matchesSearch && matchesCategory
  })
})

// 获取域名
const getDomain = (url) => {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname
  } catch {
    return ''
  }
}

// 搜索
const onSearch = (value) => {
  console.log('搜索:', value)
}

// 删除书签
const handleDelete = (id) => {
  emit('delete', id)
}

// 编辑书签
const handleEdit = (bookmark) => {
  editingBookmark.value = { ...bookmark }
  editModalVisible.value = true
}

// 编辑确定
const handleEditOk = () => {
  emit('edit', editingBookmark.value.id, editingBookmark.value)
  editModalVisible.value = false
}

// 编辑取消
const handleEditCancel = () => {
  editModalVisible.value = false
  editingBookmark.value = null
}

// 更新编辑内容
const handleEditUpdate = (updated) => {
  editingBookmark.value = { ...editingBookmark.value, ...updated }
}
</script>

<style scoped>
.bookmark-list {
  padding: 20px;
}

.search-bar {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}

.bookmark-favicon {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 120px;
  background: #f0f0f0;
}

.bookmark-favicon img {
  width: 64px;
  height: 64px;
}

.bookmark-url {
  font-size: 12px;
  color: #666;
  margin: 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bookmark-description {
  font-size: 13px;
  color: #888;
  margin: 8px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.bookmark-tags {
  margin-top: 8px;
}

.bookmark-meta {
  margin-top: 8px;
}

.bookmark-category {
  font-size: 12px;
  color: #1890ff;
}

.card-actions {
  display: flex;
  gap: 8px;
}
</style>