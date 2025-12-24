<template>
  <div class="component-renderer">
    <input
      v-if="component.type === 'text'"
      :type="'text'"
      :placeholder="component.placeholder || '请输入'"
      :required="component.required"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      class="form-input"
    />
    <input
      v-else-if="component.type === 'number'"
      :type="'number'"
      :placeholder="component.placeholder || '请输入数字'"
      :required="component.required"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      class="form-input"
    />
    <div v-else-if="component.type === 'radio'" class="radio-group">
      <label v-for="(option, index) in component.options" :key="index" class="radio-label">
        <input
          type="radio"
          :name="component.fieldName"
          :value="option.value"
          :checked="modelValue === option.value"
          @change="$emit('update:modelValue', option.value)"
          :required="component.required"
        />
        <span>{{ option.label }}</span>
      </label>
    </div>
    <div v-else-if="component.type === 'checkbox'" class="checkbox-group">
      <label v-for="(option, index) in component.options" :key="index" class="checkbox-label">
        <input
          type="checkbox"
          :value="option.value"
          :checked="modelValue?.includes(option.value)"
          @change="toggleCheckbox(option.value)"
          :required="component.required"
        />
        <span>{{ option.label }}</span>
      </label>
    </div>
    <select
      v-else-if="component.type === 'select'"
      :required="component.required"
      :value="modelValue"
      @change="$emit('update:modelValue', $event.target.value)"
      class="form-select"
    >
      <option value="" disabled>{{ component.placeholder || '请选择' }}</option>
      <option v-for="(option, index) in component.options" :key="index" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <input
      v-else-if="component.type === 'date'"
      :type="'date'"
      :required="component.required"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      class="form-input"
    />
    <input
      v-else-if="component.type === 'file'"
      :type="'file'"
      :required="component.required"
      @change="handleFileChange"
      class="form-file"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  component: {
    type: Object,
    required: true
  },
  isPreview: {
    type: Boolean,
    default: false
  },
  modelValue: {
    type: [String, Number, Array, Date, File],
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

const toggleCheckbox = (value) => {
  let newValue = props.modelValue ? [...props.modelValue] : []
  const index = newValue.indexOf(value)
  if (index > -1) {
    newValue.splice(index, 1)
  } else {
    newValue.push(value)
  }
  emit('update:modelValue', newValue)
}

const handleFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    emit('update:modelValue', file)
  }
}
</script>

<style scoped>
.component-renderer {
  width: 100%;
}

.form-input, .form-select {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.3s;
}

.form-input:focus, .form-select:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.radio-group, .checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.radio-label, .checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #333;
}

.radio-label input[type="radio"], .checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.form-file {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  background-color: #fafafa;
  transition: border-color 0.3s;
}

.form-file:hover {
  border-color: #409eff;
}
</style>