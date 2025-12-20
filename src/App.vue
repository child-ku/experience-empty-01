<template>
  <div id="app"></div>
</template>

<script setup>
import { onMounted } from 'vue'
import AppController from './AppController.js'

onMounted(() => {
  AppController.initialize()
})
</script>