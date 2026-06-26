<template>
  <div class="col-span-12 sm:col-span-6 xl:col-span-3">
    <div class="card mb-0 transition-shadow rounded-xl hover:shadow-md p-4">
      <div class="flex justify-between items-start mb-4 gap-4">
        <!-- Kiri -->
        <div class="flex-1">
          <span class="block text-sm text-gray-500 font-semibold mb-3">{{ title }}</span>
          <div class="text-surface-900 dark:text-surface-0 font-bold text-2xl ">
            {{ value }}
          </div>
        </div>

        <!-- Kanan -->
        <div :class="['inline-flex items-center justify-center rounded-full', bgColor]">
          <i :class="['pi', icon, iconColor, 'text-xl']" aria-hidden="true"></i>
        </div>
      </div>

      <!-- Highlight & Description -->
      <span v-if="highlight" class="text-primary font-medium">{{ highlight }}</span>
      <span class="text-sm text-muted-color ">{{ description }}</span>
    </div>
  </div>
</template>


<script setup>
defineProps({
  title: String,
  value: String,
  highlight: String,
  description: String,
  icon: String,
  iconColor: String,
  bgColor: {
    type: String,
    default: 'bg-gray-50'
  }
})
</script>
