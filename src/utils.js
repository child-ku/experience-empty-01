// 生成唯一ID
export const generateId = () => {
  return 'component_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
}

// 保存数据到本地存储
export const saveToLocalStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('保存到本地存储失败:', error)
    return false
  }
}

// 从本地存储加载数据
export const loadFromLocalStorage = (key, defaultValue = null) => {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : defaultValue
  } catch (error) {
    console.error('从本地存储加载数据失败:', error)
    return defaultValue
  }
}

// 表单数据验证
export const validateFormData = (components, formData) => {
  const errors = []
  
  components.forEach(component => {
    if (component.required && !formData[component.id]) {
      errors.push(`请填写${component.label}`)
    }
    
    if (component.type === 'number' && formData[component.id]) {
      const value = parseFloat(formData[component.id])
      if (isNaN(value)) {
        errors.push(`${component.label}必须是数字`)
      }
    }
  })
  
  return errors
}
