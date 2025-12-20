<template>
  <a-form layout="vertical" :model="bookmark">
    <a-row :gutter="[16, 16]">
      <a-col :span="12">
        <a-form-item label="书签标题">
          <a-input
            v-model:value="bookmark.title"
            placeholder="请输入书签标题"
          />
        </a-form-item>
      </a-col>
      <a-col :span="12">
        <a-form-item label="URL 地址">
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
  </a-form>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  bookmark: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update'])

const localBookmark = ref({ ...props.bookmark })

watch(() => props.bookmark, (newBookmark) => {
  localBookmark.value = { ...newBookmark }
}, { deep: true })

watch(localBookmark, (newBookmark) => {
  emit('update', newBookmark)
}, { deep: true })
</script>