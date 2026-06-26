<script setup>
import { FilterMatchMode } from 'primevue/api'
import { ref, onMounted, reactive, onBeforeMount } from 'vue'
import { useCustomerStore } from '@/stores/customer'
import { useToast } from 'primevue/usetoast'


import CustomerToolbar from "@/components/BaseToolbar.vue";
import CustomerDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import CustomerDataTable from "@/components/BaseDataTable.vue";


const selectedcustomers = ref(null)
const loading = ref(true)
const customerDialog = ref(false)
const submitted = ref(false)
const deleteCustomerDialog = ref(false)
const editstatus = ref(false)
const customerStore = useCustomerStore()
const toast = useToast()
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const defaultValues = {
  leader_id: null,
  nama: '',
  kota: '',
  provinsi: '',
  email: '',
  alamat: '',
  kodepos: '',
  phone: '',
  phone2: 0,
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
    await customerStore.fetchCustomer()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengambil data pelanggan', life: 3000 })
  } finally {
    loading.value = false
  }
})

const openNew = async () => {
  try {
    editstatus.value = false
    Object.assign(payload, { ...defaultValues })
    customerDialog.value = true
  } catch (error) {
    console.log(error)
  }
}
const hideDialog = () => {
  customerDialog.value = false
  submitted.value = false
}
const savecustomer = async () => {
  submitted.value = true
  try {
      if (editstatus.value) {
        await customerStore.doUpdateCustomer(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Pelanggan diupdate', life: 3000 })
      } else {
        await customerStore.doCreateCustomer(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Pelanggan dibuat', life: 3000 })
      }
     // await customerStore.fetchCustomer()
      hideDialog()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: customerStore.error, life: 4000 })
  }
}

const editCustomer = (Customer) => {
  Object.assign(payload, Customer)
  payload.leader_id = Customer.leader_id?.id || null
  editstatus.value = true
  customerDialog.value = true
}

const confirmDeleteCustomer = (Customer) => {
  payload.value = { ...Customer }
  deleteCustomerDialog.value = true
}

const deleteCustomer = async () => {
  try {
    await customerStore.doDeleteCustomer(payload.value.id)
    toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Pelanggan dihapus', life: 3000 })
    deleteCustomerDialog.value = false
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: customerStore.error, life: 4000 })
  } finally {
    await customerStore.fetchCustomer()
  }
}

function handleToolbarAction(action) {
  if (action === "new") openNew()  
}


function handleAction({ event, data }) {
  if (event === "edit") {
    editCustomer(data);
  } else if (event === "delete") {
    confirmDeleteCustomer(data);
  } 
}
 

const columns = [
  { field: "id", header: "ID"  },
  { field: "leader_id", header: "Group", sortable: true, slot: "group" },
  { field: "nama", header: "Nama", sortable: true },
  { field: "kota", header: "Kota", sortable: true, frozen: true },
  { field: "provinsi", header: "Provinsi", sortable: true },
  { field: "email", header: "Email", sortable: true },
  { field: "alamat", header: "Alamat", sortable: true },
  { field: "kodepos", header: "Kode POS", sortable: true },
  { field: "phone", header: "Phone", sortable: true },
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

        <CustomerToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 
        

        <CustomerDataTable
            :title="'Pengaturan Customer'"
            :value="customerStore.Customers"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            @update:filters="val => filters = val"
            @action="handleAction"
          > 
            <template #group="{ data }">
              {{ data.leader_id?.nama || '' }}
            </template>
         </CustomerDataTable> 
 

        <Dialog
          :visible="customerDialog"
          header="Detail Pelanggan"
          :modal="true"
          style="width: 500px"
          class="p-fluid"
        >
        <div class="field mt-5">
            <FloatLabel>
                <Dropdown v-model="payload.leader_id" filter  inputId ="leader_id" :options="customerStore.Customers"  optionValue="id" optionLabel="nama" placeholder="Select a Leader" class="w-full"/>
                <label for="leader_id">Group</label>
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="nama">Nama Pelanggan</label>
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
              <label for="phone">Phone</label>
              <InputMask id="phone" v-model="payload.phone" mask="999999999999" placeholder="999999999999" />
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
                <Dropdown v-model="payload.taxsetting" inputId ="taxsetting" :options="taxOptions"  optionValue="value" optionLabel="label" placeholder="Select a Tax Setting" class="w-full"/>
              <label for="taxsetting">TAX Setting</label>
            </FloatLabel>
          </div>


          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" text="" @click="savecustomer" />
          </template>
        </Dialog>

        <CustomerDeleteConfirm 
          :visible="deleteCustomerDialog" 
          @cancel="deleteCustomerDialog = false" 
          @confirm="deleteCustomer" 
        />

      </div>
    </div>
  </div>
</template>
