<script setup>
import { computed } from "vue"

const props = defineProps({ 
  buttons: {
    type: Array,
    default: () => [
      { key: "new", label: "New", icon: "pi pi-plus", severity: "success", position: "start" },
      { key: "delete", label: "Delete", icon: "pi pi-trash", severity: "danger", position: "start" },
      { key: "import", label: "Import", icon: "pi pi-download", severity: "info", position: "end" },
      { key: "export", label: "Export", icon: "pi pi-upload", severity: "help", position: "end" }
    ]
  },
  canDelete: Boolean
})

const emit = defineEmits(["action"])
 
const startButtons = computed(() => props.buttons.filter(b => b.position === "start"))
const endButtons = computed(() => props.buttons.filter(b => b.position === "end"))
</script>

<template>
  <Toolbar class="mb-4">
    <template #start>
      <div class="my-2">
        <template v-for="btn in startButtons" :key="btn.key">
          <Button
            v-if="btn.key !== 'import'"
            :label="btn.label"
            :icon="btn.icon"
            :severity="btn.severity"
            class="mr-2"
            :disabled="btn.key === 'delete' ? !canDelete : false"
            @click="emit('action', btn.key)"
          />
          <FileUpload
            v-else
            mode="basic"
            accept="image/*"
            :maxFileSize="1000000"
            :label="btn.label"
            :chooseLabel="btn.label"
            class="mr-2 inline-block"
            @upload="event => emit('action', { key: btn.key, event })"
          />
        </template>
      </div>
    </template>

    <template #end>
      <template v-for="btn in endButtons" :key="btn.key">
        <Button
          v-if="btn.key !== 'import'"
          :label="btn.label"
          :icon="btn.icon"
          :severity="btn.severity"
          class="mr-2"
          @click="emit('action', btn.key)"
        />
        <FileUpload
          v-else
          mode="basic"
          accept="image/*"
          :maxFileSize="1000000"
          :label="btn.label"
          :chooseLabel="btn.label"
          class="mr-2 inline-block"
          @upload="event => emit('action', { key: btn.key, event })"
        />
      </template>
    </template>
  </Toolbar>
</template>
