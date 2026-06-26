<script setup>
import { FilterMatchMode } from 'primevue/api'
import { ref, onMounted, reactive, onBeforeMount } from 'vue'
import { useSatuanStore } from '@/stores/satuan'
import { useToast } from 'primevue/usetoast'


import SatuanToolbar from "@/components/BaseToolbar.vue";
import SatuanDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import SatuanDataTable from "@/components/BaseDataTable.vue";

const selectedsatuans = ref(null)
const loading = ref(true)
const satuanDialog = ref(false)
const submitted = ref(false)
const deleteSatuanDialog = ref(false)
const editstatus = ref(false)
const satuanStore = useSatuanStore()
const toast = useToast()
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const defaultValues = {
  nama: '',
  conversion: 1,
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
    await satuanStore.fetchSatuan()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengambil data satuan', life: 3000 })
  } finally {
    loading.value = false
  }
})

const openNew = async () => {
  try {
    editstatus.value = false
    Object.assign(payload, { ...defaultValues })
    satuanDialog.value = true
  } catch (error) {
    console.log(error)
  }
}
const hideDialog = () => {
  satuanDialog.value = false
  submitted.value = false
}
const savesatuan = async () => {
  submitted.value = true
  try {
    if (payload.nama.trim()) {
      if (editstatus.value) {
        await satuanStore.doUpdateSatuan(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Satuan diupdate', life: 3000 })
      } else {
        await satuanStore.doCreateSatuan(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Satuan dibuat', life: 3000 })
      }
      //await satuanStore.fetchSatuan()
      hideDialog()
    }
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: satuanStore.error, life: 4000 })
  }
}

const editSatuan = (Satuan) => {
  Object.assign(payload, Satuan)
  editstatus.value = true
  satuanDialog.value = true
}

const confirmDeleteSatuan = (Satuan) => {
  payload.value = { ...Satuan }
  deleteSatuanDialog.value = true
}

const deleteSatuan = async () => {
  try {
    await satuanStore.doDeleteSatuan(payload.value.id)
    toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Satuan dihapus', life: 3000 })
    deleteSatuanDialog.value = false
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: satuanStore.error, life: 4000 })
    deleteSatuanDialog.value = false
  } finally {
    await satuanStore.fetchSatuan()
  }
}


function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editSatuan(data);
  } else if (event === "delete") {
    confirmDeleteSatuan(data);
  } 
}
  

const columns = [
  { field: "id", header: "ID"  }, 
  { field: "nama", header: "Nama", sortable: true }, 
  { field: "conversion", header: "Conversion", sortable: true }, 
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
       
        <SatuanToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 

        <SatuanDataTable
            :title="'Pengaturan Satuan'"
            :value="satuanStore.Satuans"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            @update:filters="val => filters = val"
            @action="handleAction"
          >  
         </SatuanDataTable> 
 

        <Dialog
          :visible="satuanDialog"
          header="Satuan Details"
          :modal="true"
          style="width: 500px"
          class="p-fluid"
        >
          <div class="field mt-5">
            <FloatLabel>
              <label for="nama">Satuan</label>
              <InputText type="text" v-model="payload.nama" variant="filled" />
            </FloatLabel>
          </div>
            <div class="field mt-5">
                <FloatLabel>
                <label for="conversion">Conversion</label>
                <InputText type="number" v-model="payload.conversion" variant="filled" />
                </FloatLabel>
            </div>

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" text="" @click="savesatuan" />
          </template>
        </Dialog>

        
        <SatuanDeleteConfirm 
          :visible="deleteSatuanDialog" 
          @cancel="deleteSatuanDialog = false" 
          @confirm="deleteSatuan" 
        />

      </div>
    </div>
  </div>
</template>
