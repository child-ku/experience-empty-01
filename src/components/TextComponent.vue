<template>
  <div class="text-component">
    <div 
      class="text-content" 
      contenteditable="true"
      @input="handleInput"
    >
      {{ textContent }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
})

const textContent = ref(props.item.config?.text || '双击编辑文本...')

const handleInput = (event) => {
  textContent.value = event.target.innerText
  if (!props.item.config) {
    props.item.config = {}
  }
  props.item.config.text = textContent.value
}
</script>

<style scoped>
.text-component {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.text-content {
  font-size: 16px;
  color: #303133;
  line-height: 1.6;
  text-align: center;
  padding: 20px;
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.text-content:focus {
  outline: 2px solid #409eff;
  border-radius: 4px;
}
</style>
