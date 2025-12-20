<template>
  <div class="smart-manager">
    <a-row :gutter="[16, 16]">
      <a-col :span="8">
        <a-card hoverable>
          <div class="card-content">
            <div class="icon-wrapper">
              <AppstoreAddOutlined style="font-size: 48px; color: #1890ff;" />
            </div>
            <h3>自动分类</h3>
            <p>基于书签标题、URL 和内容自动分类</p>
            <a-button type="primary" block @click="handleAutoCategorize">
              开始分类
            </a-button>
          </div>
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card hoverable>
          <div class="card-content">
            <div class="icon-wrapper">
              <TagsOutlined style="font-size: 48px; color: #52c41a;" />
            </div>
            <h3>智能标签</h3>
            <p>自动提取关键词生成标签</p>
            <a-button type="primary" block @click="handleGenerateTags">
              生成标签
            </a-button>
          </div>
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card hoverable>
          <div class="card-content">
            <div class="icon-wrapper">
              <DeleteRowOutlined style="font-size: 48px; color: #faad14;" />
            </div>
            <h3>重复检测</h3>
            <p>识别并合并重复的书签</p>
            <a-button type="primary" block @click="handleDetectDuplicates">
              检测重复
            </a-button>
          </div>
        </a-card>
      </a-col>
    </a-row>

    <a-card title="书签统计" style="margin-top: 20px">
      <a-row :gutter="[16, 16]">
        <a-col :span="6">
          <div class="stat-item">
            <div class="stat-number">{{ totalBookmarks }}</div>
            <div class="stat-label">总书签数</div>
          </div>
        </a-col>
        <a-col :span="6">
          <div class="stat-item">
            <div class="stat-number">{{ categorizedBookmarks }}</div>
            <div class="stat-label">已分类</div>
          </div>
        </a-col>
        <a-col :span="6">
          <div class="stat-item">
            <div class="stat-number">{{ taggedBookmarks }}</div>
            <div class="stat-label">带标签</div>
          </div>
        </a-col>
        <a-col :span="6">
          <div class="stat-item">
            <div class="stat-number">{{ uniqueDomains }}</div>
            <div class="stat-label">独立域名</div>
          </div>
        </a-col>
      </a-row>
    </a-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import {
  AppstoreAddOutlined,
  TagsOutlined,
  DeleteRowOutlined
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'

const props = defineProps({
  bookmarks: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['organize', 'detect-duplicates'])

// 统计数据
const totalBookmarks = computed(() => props.bookmarks.length)
const categorizedBookmarks = computed(() => 
  props.bookmarks.filter(b => b.category).length
)
const taggedBookmarks = computed(() => 
  props.bookmarks.filter(b => b.tags && b.tags.length > 0).length
)
const uniqueDomains = computed(() => {
  const domains = new Set()
  props.bookmarks.forEach(bookmark => {
    try {
      const url = new URL(bookmark.url)
      domains.add(url.hostname)
    } catch {}
  })
  return domains.size
})

// 自动分类
const handleAutoCategorize = () => {
  emit('organize')
  message.success('自动分类完成')
}

// 生成标签
const handleGenerateTags = () => {
  emit('organize')
  message.success('智能标签生成完成')
}

// 检测重复
const handleDetectDuplicates = () => {
  emit('detect-duplicates')
}
</script>

<style scoped>
.smart-manager {
  padding: 20px;
}

.card-content {
  text-align: center;
}

.icon-wrapper {
  margin-bottom: 16px;
}

.card-content h3 {
  margin-bottom: 8px;
  font-size: 18px;
  font-weight: 600;
}

.card-content p {
  color: #666;
  margin-bottom: 16px;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background: #f0f2f5;
  border-radius: 8px;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}
</style>