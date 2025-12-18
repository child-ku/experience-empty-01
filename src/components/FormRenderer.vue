<template>
  <div class="form-renderer">
    <a-form layout="vertical" @finish="handleSubmit">
      <a-form-item
        v-for="component in formComponents"
        :key="component.id"
        :label="component.label"
        :name="component.id"
        :rules="component.required ? [{ required: true, message: `请输入${component.label}` }] : []"
      >
        <!-- 文本输入 -->
        <a-input
          v-if="component.type === 'text'"
          :placeholder="component.placeholder"
          :value="component.value"
        />

        <!-- 数字输入 -->
        <a-input-number
          v-if="component.type === 'number'"
          :placeholder="component.placeholder"
          :value="component.value"
        />

        <!-- 单选框 -->
        <a-radio-group v-if="component.type === 'radio'">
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
        <a-checkbox-group v-if="component.type === 'checkbox'">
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
        />

        <!-- 文件上传 -->
        <a-upload
          v-if="component.type === 'file'"
          :file-list="fileList"
          @change="handleFileChange"
        >
          <a-button>选择文件</a-button>
        </a-upload>

        <!-- 多行文本 -->
        <a-textarea
          v-if="component.type === 'textarea'"
          :rows="4"
          :placeholder="component.placeholder"
        />

        <!-- 段落文本 -->
        <div v-if="component.type === 'paragraph'" class="paragraph-text">
          {{ component.value || '这是一段段落文本。您可以在这里添加说明文字、描述信息或其他静态内容。' }}
        </div>

        <!-- 分割线 -->
        <a-divider v-if="component.type === 'divider'" />
      </a-form-item>

      <a-form-item>
        <a-button type="primary" html-type="submit" block>
          提交表单
        </a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message } from 'ant-design-vue'

const props = defineProps({
  formComponents: {
    type: Array,
    default: () => []
  }
})

const fileList = ref([])

const handleFileChange = (info) => {
  fileList.value = info.fileList
}

const handleSubmit = (values) => {
  console.log('表单提交数据:', values)
  // 保存提交数据到本地存储
  const submissions = JSON.parse(localStorage.getItem('formSubmissions') || '[]')
  submissions.push({
    data: values,
    submittedAt: new Date().toISOString()
  })
  localStorage.setItem('formSubmissions', JSON.stringify(submissions))
  message.success('表单提交成功！')
}
</script>

<style scoped>
.form-renderer {
  padding: 24px;
  background-color: white;
  border-radius: 8px;
}

.paragraph-text {
  padding: 8px 0;
  line-height: 1.6;
  color: #333;
}
</style>
