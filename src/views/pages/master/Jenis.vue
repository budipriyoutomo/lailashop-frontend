<script setup>
import { FilterMatchMode } from 'primevue/api'
import { ref, onMounted, reactive, onBeforeMount } from 'vue'
import { useJenisStore } from '@/stores/jenis'
import { useToast } from 'primevue/usetoast'


import JenisToolbar from "@/components/BaseToolbar.vue";
import JenisDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import JenisDataTable from "@/components/BaseDataTable.vue";

const selectedjeniss = ref(null)
const loading = ref(true)
const jenisDialog = ref(false)
const submitted = ref(false)
const deleteJenisDialog = ref(false)
const editstatus = ref(false)
const jenisStore = useJenisStore()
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
    await jenisStore.fetchJenis()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengambil data jenis', life: 3000 })
  } finally {
    loading.value = false
  }
})

const openNew = async () => {
  try {
    editstatus.value = false
    Object.assign(payload, { ...defaultValues })
    jenisDialog.value = true
  } catch (error) {
    console.log(error)
  }
}
const hideDialog = () => {
  jenisDialog.value = false
  submitted.value = false
}
const savejenis = async () => {
  submitted.value = true
  try {
    if (payload.nama.trim()) {
      if (editstatus.value) {
        await jenisStore.doUpdateJenis(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Jenis diupdate', life: 3000 })
      } else {
        await jenisStore.doCreateJenis(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Jenis dibuat', life: 3000 })
      }
      //await jenisStore.fetchJenis()
      hideDialog()
    }
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: jenisStore.error, life: 4000 })
  }
}

const editJenis = (Jenis) => {
  Object.assign(payload, Jenis)
  editstatus.value = true
  jenisDialog.value = true
}

const confirmDeleteJenis = (Jenis) => {
  payload.value = { ...Jenis }
  deleteJenisDialog.value = true
}

const deleteJenis = async () => {
  try {
    await jenisStore.doDeleteJenis(payload.value.id)
    deleteJenisDialog.value = false
  } catch (error) {
    console.error('Error deleting jenis:', error)
  } finally {
    await jenisStore.fetchJenis()
  }
}


function handleToolbarAction(action) {
  if (action === "new") openNew()  
}


function handleAction({ event, data }) {
  if (event === "edit") {
    editJenis(data);
  } else if (event === "delete") {
    confirmDeleteJenis(data);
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
         
        <JenisToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 

        
        <JenisDataTable
            :title="'Pengaturan Jenis'"
            :value="jenisStore.Jeniss"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            @update:filters="val => filters = val"
            @action="handleAction"
          >  
         </JenisDataTable> 
 
 

        <Dialog
          :visible="jenisDialog"
          header="Jenis Details"
          :modal="true"
          style="width: 500px"
          class="p-fluid"
        >
          <div class="field mt-5">
            <FloatLabel>
              <label for="nama">Jenis</label>
              <InputText type="text" v-model="payload.nama" variant="filled" />
            </FloatLabel>
          </div>

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" text="" @click="savejenis" />
          </template>
        </Dialog>
 
        <JenisDeleteConfirm 
          :visible="deleteJenisDialog" 
          @cancel="deleteJenisDialog = false" 
          @confirm="deleteJenis" 
        />

      </div>
    </div>
  </div>
</template>
