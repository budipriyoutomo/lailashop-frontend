<script setup>
import { FilterMatchMode } from 'primevue/api'
import { ref, onMounted, reactive, onBeforeMount } from 'vue'
import { useSupplierStore } from '@/stores/supplier'
import { useToast } from 'primevue/usetoast'


import SupplierToolbar from "@/components/BaseToolbar.vue";
import SupplierDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import SupplierDataTable from "@/components/BaseDataTable.vue"; 


const selectedsuppliers = ref(null)
const loading = ref(true)
const supplierDialog = ref(false)
const submitted = ref(false)
const deleteSupplierDialog = ref(false)
const editstatus = ref(false)
const supplierStore = useSupplierStore()
const toast = useToast()
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const defaultValues = {
  nama: '',
  kota: '',
  provinsi: '',
  email: '',
  alamat: '',
  kodepos: '',
  phone: '',
  npwp: '',
  taxsetting: 'notax'
}

const taxOptions = [
      { label: 'Include', value: 'include' },
      { label: 'Exclude', value: 'exclude' },
      { label: 'NoTax', value: 'notax' },
];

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
    await supplierStore.fetchSupplier()
  } catch (error) {
    console.error('Gagal mengambil data:', error)
  } finally {
    loading.value = false
  }
})

const openNew = async () => {
  try {
    editstatus.value = false
    Object.assign(payload, { ...defaultValues })
    supplierDialog.value = true
  } catch (error) {
    console.log(error)
  }
}
const hideDialog = () => {
  supplierDialog.value = false
  submitted.value = false
}
const savesupplier = async () => {
  submitted.value = true
  try {
      if (editstatus.value) {
        await supplierStore.doUpdateSupplier(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Pembelian diupdate', life: 3000 })
      } else {
        await supplierStore.doCreateSupplier(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Pembelian ditambahkan', life: 3000 })
      }
      //await supplierStore.fetchSupplier()
      hideDialog()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: supplierStore.error, life: 4000 })
  }
}

const editSupplier = (Supplier) => {
  Object.assign(payload, Supplier)
  editstatus.value = true
  supplierDialog.value = true
}

const confirmDeleteSupplier = (Supplier) => {
  payload.value = { ...Supplier }
  deleteSupplierDialog.value = true
}

const deleteSupplier = async () => {
  try {
    await supplierStore.doDeleteSupplier(payload.value.id)
    toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Supplier dihapus', life: 3000 })
    deleteSupplierDialog.value = false
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: supplierStore.error, life: 4000 })
  } finally {
    await supplierStore.fetchSupplier()
  }
}


function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editSupplier(data);
  } else if (event === "delete") {
    confirmDeleteSupplier(data);
  } 
}
    
const columns = [
  { field: "id", header: "ID"  }, 
  { field: "nama", header: "Nama", sortable: true },
  { field: "kota", header: "Kota", sortable: true },
  { field: "provinsi", header: "Provinsi", sortable: true },
  { field: "email", header: "Email", sortable: true },
  { field: "alamat", header: "Alamat", sortable: true },
  { field: "kodepos", header: "Kode POS", sortable: true },
  { field: "phone", header: "No Telp", sortable: true , style: "white-space: nowrap"},
  { field: "npwp", header: "NPWP", sortable: true },
  { field: "taxsetting", header: "TAX", sortable: true }, 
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
        
        <SupplierToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 
        
        <SupplierDataTable
            :title="'Pengaturan Supplier'"
            :value="supplierStore.Suppliers"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            @update:filters="val => filters = val"
            @action="handleAction"
          >  
        </SupplierDataTable> 


        <Dialog
          :visible="supplierDialog"
          header="Supplier Details"
          :modal="true"
          style="width: 500px"
          class="p-fluid"
        >
          <div class="field mt-5">
            <FloatLabel>
              <label for="nama">Nama Supplier</label>
              <InputText type="text" v-model="payload.nama" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="kota">Kota</label>
              <InputText type="text" v-model="payload.kota" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="provinsi">Provinsi</label>
              <InputText type="text" v-model="payload.provinsi" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="email">Email</label>
              <InputText type="text" v-model="payload.email" variant="filled" :placeholder="'Input Email'"/>
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="alamat">Alamat</label>
              <Textarea v-model="payload.alamat" rows="5" cols="30"
              maxlength="255"
              placeholder="Enter up to 255 characters" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="kodepos">Kode POS</label>
              <InputText type="text" v-model="payload.kodepos" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="phone">No Telp</label>
              <InputMask id="phone" v-model="payload.phone" mask="9999-9999-9999" placeholder="9999-9999-9999" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="npwp">NPWP</label>
              <InputText type="text" v-model="payload.npwp" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
               <Dropdown v-model="payload.taxsetting" inputId ="tax" :options="taxOptions"  optionValue="value" optionLabel="label" placeholder="Select a Tax Setting" class="w-full"/>
              <label for="taxsetting">Settingan Pajak</label>
            </FloatLabel>
          </div>


          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" text="" @click="savesupplier" />
          </template>
        </Dialog>

        <SupplierDeleteConfirm 
          :visible="deleteSupplierDialog" 
          @cancel="deleteSupplierDialog = false" 
          @confirm="deleteSupplier" 
        />

      </div>
    </div>
  </div>
</template>
