<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from './stores/auth'
import axios from 'axios'

const auth = useAuthStore()

onMounted(async () => {
  if (auth.token && !auth.user) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${auth.token}`
    await auth.fetchUser()
  }
})
</script>

<template>
  <router-view />
</template>

<style scoped></style>
