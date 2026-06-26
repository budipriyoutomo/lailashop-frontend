
<script setup>
defineProps({ visible: Boolean })
defineEmits(['cancel', 'confirm'])
</script>

<template>
  <Dialog :visible="visible" header="Confirm" :modal="true" :style="{ width: '450px' }">
    <div class="flex align-items-center justify-content-center">
      <i class="pi pi-exclamation-triangle mr-3" style="font-size: 2rem" />
      <span>Are you sure you want to delete the selected items?</span>
    </div>
    <template #footer>
      <Button label="No" icon="pi pi-times" text @click="$emit('cancel')" />
      <Button label="Yes" icon="pi pi-check" text @click="$emit('confirm')" />
    </template>
  </Dialog>
</template>
