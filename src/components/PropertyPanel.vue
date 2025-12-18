<template>
  <div class="property-panel">
    <h3>属性配置</h3>
    <div v-if="selectedComponent" class="property-content">
      <a-form layout="vertical">
        <!-- 基本属性 -->
        <a-divider orientation="left">基本属性</a-divider>
        <a-form-item label="组件标题">
          <a-input
            v-model:value="localComponent.label"
            placeholder="请输入组件标题"
            @change="updateProperties"
          />
        </a-form-item>

        <a-form-item label="是否必填">
          <a-switch
            v-model:checked="localComponent.required"
            @change="updateProperties"
          />
        </a-form-item>

        <!-- 占位符（文本输入类） -->
        <a-form-item label="占位符" v-if="['text', 'number', 'textarea'].includes(selectedComponent.type)">
          <a-input
            v-model:value="localComponent.placeholder"
            placeholder="请输入占位符"
            @change="updateProperties"
          />
        </a-form-item>

        <!-- 选项配置（单选、多选、下拉选择） -->
        <a-divider orientation="left" v-if="['radio', 'checkbox', 'select'].includes(selectedComponent.type)">
          选项配置
        </a-divider>
        <div v-if="['radio', 'checkbox', 'select'].includes(selectedComponent.type)">
          <a-form-item label="选项列表">
            <div v-for="(option, index) in localComponent.options" :key="index" class="option-item">
              <a-input
                v-model:value="localComponent.options[index]"
                placeholder="选项内容"
                @change="updateProperties"
              />
              <a-button
                type="text"
                danger
                size="small"
                @click="removeOption(index)"
              >
                删除
              </a-button>
            </div>
            <a-button type="dashed" block @click="addOption">
              添加选项
            </a-button>
          </a-form-item>
        </div>

        <!-- 默认值 -->
        <a-divider orientation="left">默认值</a-divider>
        <a-form-item label="默认值">
          <a-input
            v-model:value="localComponent.value"
            placeholder="请输入默认值"
            @change="updateProperties"
          />
        </a-form-item>
      </a-form>
    </div>
    <div v-else class="empty-property">
      <a-empty description="请选择一个组件以配置其属性" />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  selectedComponent: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update-component'])

const localComponent = ref({})

watch(() => props.selectedComponent, (newComponent) => {
  if (newComponent) {
    localComponent.value = JSON.parse(JSON.stringify(newComponent))
  } else {
    localComponent.value = {}
  }
}, { immediate: true })

const updateProperties = () => {
  if (props.selectedComponent) {
    emit('update-component', props.selectedComponent.id, localComponent.value)
  }
}

const addOption = () => {
  if (!localComponent.value.options) {
    localComponent.value.options = []
  }
  localComponent.value.options.push(`新选项${localComponent.value.options.length + 1}`)
  updateProperties()
}

const removeOption = (index) => {
  if (localComponent.value.options && localComponent.value.options.length > 1) {
    localComponent.value.options.splice(index, 1)
    updateProperties()
  }
}
</script>

<style scoped>
.property-panel {
  width: 320px;
  background-color: white;
  border-left: 1px solid #e8e8e8;
  padding: 16px;
  overflow-y: auto;
}

.property-panel h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
}

.property-content {
  padding: 8px 0;
}

.empty-property {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.option-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.option-item:last-child {
  margin-bottom: 0;
}
</style>
