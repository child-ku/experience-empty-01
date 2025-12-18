<template>
  <div class="component-renderer">
    <label class="component-label">
      {{ component.label }}
      <span v-if="component.required" class="required">*</span>
    </label>

    <!-- 文本输入 -->
    <a-input
      v-if="component.type === 'text'"
      :placeholder="component.placeholder"
      :value="component.value"
      disabled
    />

    <!-- 数字输入 -->
    <a-input-number
      v-if="component.type === 'number'"
      :placeholder="component.placeholder"
      :value="component.value"
      disabled
    />

    <!-- 单选框 -->
    <a-radio-group v-if="component.type === 'radio'" disabled>
      <a-space direction="vertical" class="w-full">
        <a-radio
          v-for="(option, index) in component.options"
          :key="index"
          :value="option"
        >
          {{ option }}
        </a-radio>
      </a-space>
    </a-radio-group>

    <!-- 多选框 -->
    <a-checkbox-group v-if="component.type === 'checkbox'" disabled>
      <a-space direction="vertical" class="w-full">
        <a-checkbox
          v-for="(option, index) in component.options"
          :key="index"
          :value="option"
        >
          {{ option }}
        </a-checkbox>
      </a-space>
    </a-checkbox-group>

    <!-- 下拉选择 -->
    <a-select
      v-if="component.type === 'select'"
      :placeholder="component.placeholder || '请选择'"
      disabled
    >
      <a-select-option
        v-for="(option, index) in component.options"
        :key="index"
        :value="option"
      >
        {{ option }}
      </a-select-option>
    </a-select>

    <!-- 日期选择 -->
    <a-date-picker
      v-if="component.type === 'date'"
      style="width: 100%"
      disabled
    />

    <!-- 文件上传 -->
    <a-upload
      v-if="component.type === 'file'"
      :file-list="[]"
      disabled
    >
      <a-button>选择文件</a-button>
    </a-upload>

    <!-- 多行文本 -->
    <a-textarea
      v-if="component.type === 'textarea'"
      :rows="4"
      :placeholder="component.placeholder"
      :value="component.value"
      disabled
    />

    <!-- 段落文本 -->
    <div v-if="component.type === 'paragraph'" class="paragraph-text">
      {{ component.value || '这是一段段落文本。您可以在这里添加说明文字、描述信息或其他静态内容。' }}
    </div>

    <!-- 分割线 -->
    <a-divider v-if="component.type === 'divider'" />
  </div>
</template>

<script setup>
import { defineProps } from 'vue'

const props = defineProps({
  component: {
    type: Object,
    required: true
  }
})
</script>

<style scoped>
.component-renderer {
  margin-bottom: 8px;
}

.component-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  font-size: 14px;
}

.required {
  color: #ff4d4f;
  margin-left: 4px;
}

.paragraph-text {
  padding: 8px 0;
  line-height: 1.6;
  color: #333;
}
</style>
