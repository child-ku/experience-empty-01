<template>
  <div class="property-panel">
    <div class="panel-header">
      <h3>属性配置</h3>
    </div>
    <div class="panel-content">
      <div v-if="component" class="property-content">
        <!-- 基本属性 -->
        <div class="property-group">
          <div class="group-title">基本属性</div>
          <div class="property-item">
            <label class="property-label">组件标题</label>
            <input 
              type="text" 
              class="input" 
              v-model="localComponent.label"
              @input="updateProperty('label', localComponent.label)"
            />
          </div>
          <div class="property-item">
            <label class="property-label">占位符</label>
            <input 
              type="text" 
              class="input" 
              v-model="localComponent.placeholder"
              @input="updateProperty('placeholder', localComponent.placeholder)"
            />
          </div>
          <div class="property-item">
            <label class="property-label">默认值</label>
            <input 
              type="text" 
              class="input" 
              v-model="localComponent.defaultValue"
              @input="updateProperty('defaultValue', localComponent.defaultValue)"
            />
          </div>
          <div class="property-item">
            <label class="property-label">必填项</label>
            <input 
              type="checkbox" 
              v-model="localComponent.required"
              @change="updateProperty('required', localComponent.required)"
            />
          </div>
        </div>

        <!-- 选项配置（仅适用于单选、多选、下拉选择） -->
        <div v-if="hasOptions" class="property-group">
          <div class="group-title">选项配置</div>
          <div 
            v-for="(option, index) in localComponent.options" 
            :key="index"
            class="option-item"
          >
            <input 
              type="text" 
              class="input option-label" 
              v-model="option.label"
              @input="updateOptions"
              placeholder="选项标签"
            />
            <input 
              type="text" 
              class="input option-value" 
              v-model="option.value"
              @input="updateOptions"
              placeholder="选项值"
            />
            <button class="btn btn-warning" @click="removeOption(index)">删除</button>
          </div>
          <button class="btn btn-primary" @click="addOption">+ 添加选项</button>
        </div>

        <!-- 样式属性 -->
        <div class="property-group">
          <div class="group-title">样式属性</div>
          <div class="property-item">
            <label class="property-label">宽度</label>
            <input 
              type="text" 
              class="input" 
              v-model="localComponent.width"
              @input="updateProperty('width', localComponent.width)"
            />
          </div>
        </div>
      </div>
      <div v-else class="empty-property">
        <p>请选择一个组件以配置其属性</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  component: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update-property'])

const localComponent = ref(null)

// 计算属性：是否有选项
const hasOptions = computed(() => {
  return localComponent.value && ['radio', 'checkbox', 'select'].includes(localComponent.value.type)
})

// 监听组件变化
watch(() => props.component, (newComponent) => {
  if (newComponent) {
    localComponent.value = JSON.parse(JSON.stringify(newComponent))
  } else {
    localComponent.value = null
  }
}, { immediate: true, deep: true })

// 更新属性
const updateProperty = (property, value) => {
  emit('update-property', property, value)
}

// 添加选项
const addOption = () => {
  if (localComponent.value) {
    const newOption = {
      label: `新选项${localComponent.value.options.length + 1}`,
      value: `option${localComponent.value.options.length + 1}`
    }
    localComponent.value.options.push(newOption)
    updateOptions()
  }
}

// 删除选项
const removeOption = (index) => {
  if (localComponent.value && localComponent.value.options.length > 1) {
    localComponent.value.options.splice(index, 1)
    updateOptions()
  }
}

// 更新选项
const updateOptions = () => {
  emit('update-property', 'options', [...localComponent.value.options])
}
</script>

<style scoped>
.property-panel {
  width: 320px;
  background-color: white;
  border-left: 1px solid #DCDFE6;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  padding: 16px;
  border-bottom: 1px solid #DCDFE6;
  background-color: #F5F7FA;
}

.panel-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.empty-property {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
}

.property-content {
  padding: 8px;
}

.property-group {
  margin-bottom: 24px;
}

.group-title {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 12px;
  padding: 0 8px;
}

.property-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  padding: 0 8px;
}

.property-label {
  width: 100px;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.property-item .input {
  flex: 1;
}

.option-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  padding: 0 8px;
}

.option-label {
  flex: 2;
}

.option-value {
  flex: 2;
}
</style>
