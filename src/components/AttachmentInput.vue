<script setup>
import { ref, watch } from 'vue'
import { useToast } from 'primevue/usetoast'


const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

const props = defineProps({
  modelValue: [String, Object],
  label: String,
  name: {
    type: String,
    required: true
  },
  maxSize: {
    type: Number,
    default: 2 * 1024 * 1024 // 2MB
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const toast = useToast()
const previewUrl = ref(null)

watch(
  () => props.modelValue,
  (val) => {
    if (typeof val === 'string' && val !== '') {
      previewUrl.value = getAttachmentUrl(val)
    } else if (!val) {
      previewUrl.value = null
    }
  },
  { immediate: true }
)

function onFileSelect(event) {
  const file = event.files[0]
  if (!file) return

  if (file.size > props.maxSize) {
    toast.add({
      severity: 'error',
      summary: 'Ukuran file terlalu besar',
      detail: `Ukuran maksimal ${props.maxSize / 1024 / 1024} MB`,
      life: 3000
    })
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    previewUrl.value = e.target.result
  }
  reader.readAsDataURL(file)

  emit('update:modelValue', file)
}

function removeFile() {
  emit('update:modelValue', '')
  previewUrl.value = null
}

function getAttachmentUrl(val) {
  return `${apiBaseUrl}/storage/${val}`;
}

</script>

<template>
  <div class="mb-3">
    <label class="block mb-1 font-semibold text-sm">{{ label }}</label>
        <div class="w-full max-w-xs">
            <FileUpload
            mode="basic"
            auto
            chooseLabel="Pilih File"
            :name="name"
            :customUpload="true"
            @select="onFileSelect"
            class="w-full"
            :disabled="disabled"
            />

            <div v-if="previewUrl" class="mt-3">
            <img :src="previewUrl" class="w-full"/>
            <Button
                label="Hapus"
                icon="pi pi-times"
                class="mt-2"
                severity="danger"
                text
                @click="removeFile"
            />
        </div>
    </div>

  </div>
</template>
