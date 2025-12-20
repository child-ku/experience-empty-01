<template>
  <div class="add-bookmark">
    <a-form
      layout="vertical"
      :model="bookmark"
      @finish="handleSubmit"
    >
      <a-row :gutter="[16, 16]">
        <a-col :span="12">
          <a-form-item
            label="书签标题"
            name="title"
            :rules="[{ required: true, message: '请输入书签标题' }]"
          >
            <a-input
              v-model:value="bookmark.title"
              placeholder="请输入书签标题"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item
            label="URL 地址"
            name="url"
            :rules="[
              { required: true, message: '请输入 URL 地址' },
              { type: 'url', message: '请输入有效的 URL 地址' }
            ]"
          >
            <a-input
              v-model:value="bookmark.url"
              placeholder="https://example.com"
            />
          </a-form-item>
        </a-col>
      </a-row>

      <a-row :gutter="[16, 16]">
        <a-col :span="12">
          <a-form-item label="标签">
            <a-select
              v-model:value="bookmark.tags"
              mode="tags"
              placeholder="请输入标签，回车分隔"
              style="width: 100%"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="分类">
            <a-select
              v-model:value="bookmark.category"
              placeholder="请选择分类"
              style="width: 100%"
            >
              <a-select-option value="开发">开发</a-select-option>
              <a-select-option value="前端">前端</a-select-option>
              <a-select-option value="后端">后端</a-select-option>
              <a-select-option value="设计">设计</a-select-option>
              <a-select-option value="学习">学习</a-select-option>
              <a-select-option value="资讯">资讯</a-select-option>
              <a-select-option value="娱乐">娱乐</a-select-option>
              <a-select-option value="其他">其他</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>

      <a-form-item label="描述">
        <a-textarea
          v-model:value="bookmark.description"
          placeholder="请输入书签描述"
          :rows="4"
        />
      </a-form-item>

      <a-form-item>
        <a-button type="primary" html-type="submit" size="large">
          <PlusOutlined /> 添加书签
        </a-button>
        <a-button
          type="default"
          size="large"
          style="margin-left: 10px"
          @click="handleAutoGenerate"
        >
          <AiOutline /> 智能生成标签和分类
        </a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'

const emit = defineEmits(['add'])

const bookmark = ref({
  title: '',
  url: '',
  tags: [],
  description: '',
  category: ''
})

// 提交表单
const handleSubmit = () => {
  if (!bookmark.value.title || !bookmark.value.url) {
    message.error('请填写必填项')
    return
  }
  
  emit('add', { ...bookmark.value })
  
  // 重置表单
  bookmark.value = {
    title: '',
    url: '',
    tags: [],
    description: '',
    category: ''
  }
  
  message.success('书签添加成功')
}

// 智能生成标签和分类
const handleAutoGenerate = () => {
  if (!bookmark.value.title && !bookmark.value.url) {
    message.warning('请至少填写标题或 URL')
    return
  }
  
  const autoTags = generateSmartTags(bookmark.value.title, bookmark.value.description)
  const autoCategory = autoCategorize(bookmark.value.title, bookmark.value.url)
  
  bookmark.value.tags = [...new Set([...bookmark.value.tags, ...autoTags])]
  if (!bookmark.value.category) {
    bookmark.value.category = autoCategory
  }
  
  message.success('已智能生成标签和分类')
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
    '音乐': '娱乐',
    '设计': '设计',
    'ui': '设计',
    'api': '开发',
    'tool': '工具'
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
  
  if (text.includes('github') || text.includes('code') || text.includes('programming') || text.includes('api')) {
    return '开发'
  } else if (text.includes('vue') || text.includes('react') || text.includes('javascript') || text.includes('frontend')) {
    return '前端'
  } else if (text.includes('python') || text.includes('java') || text.includes('backend') || text.includes('server')) {
    return '后端'
  } else if (text.includes('design') || text.includes('ui') || text.includes('ux')) {
    return '设计'
  } else if (text.includes('news') || text.includes('article') || text.includes('blog')) {
    return '资讯'
  } else if (text.includes('video') || text.includes('music') || text.includes('game')) {
    return '娱乐'
  } else if (text.includes('tutorial') || text.includes('course') || text.includes('learn')) {
    return '学习'
  } else {
    return '其他'
  }
}
</script>

<style scoped>
.add-bookmark {
  padding: 20px;
}
</style>