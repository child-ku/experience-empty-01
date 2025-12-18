<template>
  <div class="canvas-area">
    <div class="canvas-header">
      <h3>画布预览</h3>
      <div class="canvas-actions">
        <button class="btn" @click="clearCanvas">清空画布</button>
      </div>
    </div>
    <div class="canvas-content" ref="canvasRef">
      <div class="form-container" 
        @drop="onDrop"
        @dragover="onDragOver"
        @dragenter="onDragEnter"
        @dragleave="onDragLeave"
      >
        <div 
          v-for="component in components" 
          :key="component.id"
          :class="['form-component', { 'selected': selectedComponent?.id === component.id }]"
          @click="selectComponent(component)"
        >
          <div class="component-actions">
            <button class="btn-delete" @click.stop="deleteComponent(component.id)" title="删除组件">
              ×
            </button>
          </div>
          <div class="component-label">
            {{ component.label }}
            <span v-if="component.required" class="required">*</span>
          </div>
          <div class="component-preview">
            <!-- 文本输入 -->
            <input 
              v-if="component.type === 'text'" 
              type="text" 
              :placeholder="component.placeholder"
              disabled
            />
            <!-- 数字输入 -->
            <input 
              v-else-if="component.type === 'number'" 
              type="number" 
              :placeholder="component.placeholder"
              disabled
            />
            <!-- 多行文本 -->
            <textarea 
              v-else-if="component.type === 'textarea'" 
              :placeholder="component.placeholder"
              disabled
            ></textarea>
            <!-- 单选框 -->
            <div v-else-if="component.type === 'radio'" class="radio-group">
              <label v-for="(option, index) in component.options" :key="index" class="radio-item">
                <input type="radio" name="radio_{{ component.id }}" disabled />
                <span>{{ option.label }}</span>
              </label>
            </div>
            <!-- 多选框 -->
            <div v-else-if="component.type === 'checkbox'" class="checkbox-group">
              <label v-for="(option, index) in component.options" :key="index" class="checkbox-item">
                <input type="checkbox" disabled />
                <span>{{ option.label }}</span>
              </label>
            </div>
            <!-- 下拉选择 -->
            <select v-else-if="component.type === 'select'" disabled>
              <option value="">{{ component.placeholder }}</option>
              <option v-for="(option, index) in component.options" :key="index" :value="option.value">
                {{ option.label }}
              </option>
            </select>
            <!-- 日期选择 -->
            <input 
              v-else-if="component.type === 'date'" 
              type="date" 
              disabled
            />
            <!-- 文件上传 -->
            <div v-else-if="component.type === 'file'" class="file-upload">
              <input type="file" disabled />
              <span>选择文件</span>
            </div>
            <!-- 评分组件 -->
            <div v-else-if="component.type === 'rating'" class="rating">
              <span 
                class="star" 
                v-for="n in 5" 
                :key="n"
                :class="{ 'active': n <= component.rating || n <= hoverRating }"
                @mouseenter="hoverRating = n"
                @mouseleave="hoverRating = 0"
                @click="setRating(component.id, n)"
              >★</span>
            </div>
          </div>
        </div>
        <div v-if="components.length === 0" class="empty-canvas">
          <p>点击左侧组件库添加表单组件</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits, watch } from 'vue'
import Sortable from 'sortablejs'

const props = defineProps({
  components: {
    type: Array,
    default: () => []
  },
  selectedComponent: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['select-component', 'update-components', 'add-component'])

const canvasRef = ref(null)
const hoverRating = ref(0)

// 选择组件
const selectComponent = (component) => {
  emit('select-component', component)
}

// 清空画布
const clearCanvas = () => {
  if (confirm('确定要清空画布吗?所有组件将被删除。')) {
    emit('update-components', [])
  }
}

// 删除组件
const deleteComponent = (componentId) => {
  if (confirm('确定要删除这个组件吗?')) {
    const newComponents = props.components.filter(comp => comp.id !== componentId)
    emit('update-components', newComponents)
    // 如果删除的是选中的组件，取消选择
    if (props.selectedComponent?.id === componentId) {
      emit('select-component', null)
    }
  }
}

// 拖拽放置
const onDrop = (event) => {
  event.preventDefault()
  const componentType = event.dataTransfer.getData('componentType')
  if (componentType) {
    emit('add-component', componentType)
  }
  // 移除拖拽状态样式
  event.currentTarget.classList.remove('dragover')
}

// 拖拽经过
const onDragOver = (event) => {
  event.preventDefault()
  event.dataTransfer.dropEffect = 'copy'
}

// 拖拽进入
const onDragEnter = (event) => {
  event.currentTarget.classList.add('dragover')
}

// 拖拽离开
const onDragLeave = (event) => {
  event.currentTarget.classList.remove('dragover')
}

// 设置评分
const setRating = (componentId, rating) => {
  const component = props.components.find(comp => comp.id === componentId)
  if (component) {
    component.rating = rating
    // 更新组件列表
    const newComponents = props.components.map(comp => 
      comp.id === componentId ? { ...comp, rating } : comp
    )
    emit('update-components', newComponents)
  }
}

// 初始化拖拽排序
const initSortable = () => {
  if (canvasRef.value) {
    const formContainer = canvasRef.value.querySelector('.form-container')
    if (formContainer) {
      new Sortable(formContainer, {
        animation: 150,
        handle: '.form-component',
        onEnd: (evt) => {
          // 更新组件顺序
          const newComponents = [...props.components]
          const [movedComponent] = newComponents.splice(evt.oldIndex, 1)
          newComponents.splice(evt.newIndex, 0, movedComponent)
          emit('update-components', newComponents)
        }
      })
    }
  }
}

// 监听组件变化
watch(() => props.components, () => {
  setTimeout(initSortable, 100)
}, { deep: true })
</script>

<style scoped>
.canvas-area {
  flex: 1;
  background-color: #F5F7FA;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.canvas-header {
  padding: 16px 20px;
  background-color: white;
  border-bottom: 1px solid #DCDFE6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.canvas-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.canvas-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.form-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 30px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.form-container.dragover {
  background-color: #f0f9ff;
  border: 2px dashed #409EFF;
  box-shadow: 0 4px 20px 0 rgba(64, 158, 255, 0.2);
}

.form-component {
  margin-bottom: 24px;
  padding: 16px;
  border: 2px solid transparent;
  border-radius: 6px;
  transition: all 0.3s;
  cursor: move;
}

.form-component:hover {
  background-color: #F8F9FA;
  border-color: #E9ECEF;
}

.form-component.selected {
  background-color: #ECF5FF;
  border-color: #409EFF;
}

.component-actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 8px;
}

.btn-delete {
  width: 24px;
  height: 24px;
  border: none;
  background-color: #F56C6C;
  color: white;
  border-radius: 50%;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.btn-delete:hover {
  background-color: #E64949;
  transform: scale(1.1);
}

.rating {
  font-size: 24px;
  cursor: pointer;
}

.star {
  color: #DCDFE6;
  transition: color 0.3s;
}

.star:hover, .star.active {
  color: #FFD700;
}

.component-label {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 8px;
}

.required {
  color: #F56C6C;
  margin-left: 4px;
}

.component-preview input,
.component-preview select,
.component-preview textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #DCDFE6;
  border-radius: 4px;
  font-size: 14px;
}

.component-preview textarea {
  min-height: 80px;
  resize: vertical;
}

.radio-group,
.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.radio-item,
.checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.file-upload {
  position: relative;
}

.file-upload input[type="file"] {
  position: absolute;
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.file-upload span {
  display: inline-block;
  padding: 8px 16px;
  background-color: #409EFF;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}

.rating {
  color: #FFD700;
  font-size: 20px;
}

.empty-canvas {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
}
</style>
