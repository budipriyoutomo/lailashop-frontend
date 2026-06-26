<script setup>
import { FilterMatchMode } from 'primevue/api'
import { ref, onMounted, reactive, onBeforeMount } from 'vue'
import { useModelStore } from '@/stores/model'
import { useToast } from 'primevue/usetoast'

import ModelToolbar from "@/components/BaseToolbar.vue";
import ModelDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import ModelDataTable from "@/components/BaseDataTable.vue";

const selectedmodels = ref(null)
const loading = ref(true)
const modelDialog = ref(false)
const submitted = ref(false)
const deleteModelDialog = ref(false)
const editstatus = ref(false)
const modelStore = useModelStore()
const toast = useToast()
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const defaultValues = {
  nama: ''
}

const payload = reactive({ ...defaultValues })

const initFilters = () => {
  filters.value = {
    global: { value: null, matchMode: FilterMatchMode.CONTAINS }
  }
}

onBeforeMount(() => {
  initFilters()
})

onMounted(async () => {
  try {
    await modelStore.fetchModel()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengambil data model', life: 3000 })
  } finally {
    loading.value = false
  }
})

const openNew = async () => {
  try {
    editstatus.value = false
    Object.assign(payload, { ...defaultValues })
    modelDialog.value = true
  } catch (error) {
    console.log(error)
  }
}
const hideDialog = () => {
  modelDialog.value = false
  submitted.value = false
}
const savemodel = async () => {
  submitted.value = true
  try {
    if (payload.nama.trim()) {
      if (editstatus.value) {
        await modelStore.doUpdateModel(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Model diupdate', life: 3000 })
      } else {
        await modelStore.doCreateModel(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Model dibuat', life: 3000 })
      }
      //await modelStore.fetchModel()
      hideDialog()
    }
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: modelStore.error, life: 4000 })
  }
}

const editModel = (Model) => {
  Object.assign(payload, Model)
  editstatus.value = true
  modelDialog.value = true
}

const confirmDeleteModel = (Model) => {
  payload.value = { ...Model }
  deleteModelDialog.value = true
}

const deleteModel = async () => {
  try {
    await modelStore.doDeleteModel(payload.value.id)
    toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Model dihapus', life: 3000 })
    deleteModelDialog.value = false
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: modelStore.error, life: 4000 })
  } finally {
    await modelStore.fetchModel()
  }
}

function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editModel(data);
  } else if (event === "delete") {
    confirmDeleteModel(data);
  } 
}
  

const columns = [
  { field: "id", header: "ID"  }, 
  { field: "nama", header: "Nama", sortable: true }, 
 ]
 
const actions = [
  { icon: "pi pi-pencil", severity: "info", event: "edit" },
  { icon: "pi pi-trash", severity: "danger", event: "delete" }, 
]

</script>

<template>
  <div class="grid">
    <div class="col-12">
      <div class="card text-center">
        
        <ModelToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 

        <ModelDataTable
            :title="'Pengaturan Model'"
            :value="modelStore.Models"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            @update:filters="val => filters = val"
            @action="handleAction"
          >  
         </ModelDataTable> 

        <Dialog
          :visible="modelDialog"
          header="Model Details"
          :modal="true"
          style="width: 500px"
          class="p-fluid"
        >
          <div class="field mt-5">
            <FloatLabel>
              <label for="nama">Model</label>
              <InputText type="text" v-model="payload.nama" variant="filled" />
            </FloatLabel>
          </div>

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" text="" @click="savemodel" />
          </template>
        </Dialog>
 
        
        <ModelDeleteConfirm 
          :visible="deleteModelDialog" 
          @cancel="deleteModelDialog = false" 
          @confirm="deleteModel" 
        />

      </div>
    </div>
  </div>
</template>
