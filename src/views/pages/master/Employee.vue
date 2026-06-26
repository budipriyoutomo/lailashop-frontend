<script setup>
import { FilterMatchMode } from 'primevue/api'
import { ref, onMounted, reactive, onBeforeMount } from 'vue'
import { useEmployeeStore } from '@/stores/employee'
import { useToast } from 'primevue/usetoast'


import EmployeeToolbar from "@/components/BaseToolbar.vue";
import EmployeeDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import EmployeeDataTable from "@/components/BaseDataTable.vue";

const selectedemployees = ref(null)
const loading = ref(true)
const employeeDialog = ref(false)
const submitted = ref(false)
const deleteEmployeeDialog = ref(false)
const editstatus = ref(false)
const employeeStore = useEmployeeStore()
const toast = useToast()
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const defaultValues = {
  name: '',
    email: '',
    phone: '',
    address: '',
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
    await employeeStore.fetchEmployee()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengambil data karyawan', life: 3000 })

  } finally {
    loading.value = false
  }
})

const openNew = async () => {
  try {
    editstatus.value = false
    Object.assign(payload, { ...defaultValues })
    employeeDialog.value = true
  } catch (error) {
    console.log(error)
  }
}
const hideDialog = () => {
  employeeDialog.value = false
  submitted.value = false
}
const saveemployee = async () => {
  submitted.value = true
  try {

      if (editstatus.value) {
        await employeeStore.doUpdateEmployee(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Karyawan diupdate', life: 3000 })
      } else {
        await employeeStore.doCreateEmployee(payload)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Karyawan dibuat', life: 3000 })
      }
      //await employeeStore.fetchEmployee()
      hideDialog()

  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: employeeStore.error, life: 4000 })
  }
}

const editEmployee = (Employee) => {
  Object.assign(payload, Employee)
  editstatus.value = true
  employeeDialog.value = true
}

const confirmDeleteEmployee = (Employee) => {
  payload.value = { ...Employee }
  deleteEmployeeDialog.value = true
}

const deleteEmployee = async () => {
  try {
    await employeeStore.doDeleteEmployee(payload.value.id)
    toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Karyawan dihapus', life: 3000 })
    deleteEmployeeDialog.value = false
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: employeeStore.error, life: 4000 })
  } finally {
    await employeeStore.fetchEmployee()
  }
}

function handleToolbarAction(action) {
  if (action === "new") openNew()  
}


function handleAction({ event, data }) {
  if (event === "edit") {
    editEmployee(data);
  } else if (event === "delete") {
    confirmDeleteEmployee(data);
  } 
}
  

const columns = [
  { field: "id", header: "ID"  }, 
  { field: "name", header: "Nama", sortable: true },
  { field: "email", header: "Email", sortable: true },
  { field: "phone", header: "Phone", sortable: true },
  { field: "address", header: "Alamat", sortable: true },
  { field: "position", header: "Posisi", sortable: true },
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
        
        <EmployeeToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 
        
        <EmployeeDataTable
            :title="'Pengaturan Karyawan'"
            :value="employeeStore.Employees"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            @update:filters="val => filters = val"
            @action="handleAction"
          >  
         </EmployeeDataTable> 
 

        <Dialog
          :visible="employeeDialog"
          header="Detail Karyawan"
          :modal="true"
          style="width: 500px"
          class="p-fluid"
        >
          <div class="field mt-5">
            <FloatLabel>
              <label for="name">Nama Karyawan</label>
              <InputText type="text" v-model="payload.name" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="email">Email</label>
              <InputText type="text" v-model="payload.email" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="phone">No Telp</label>
              <InputText type="text" v-model="payload.phone" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="address">Alamat</label>
              <InputText type="text" v-model="payload.address" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="position">Jabatan</label>
              <InputText type="text" v-model="payload.position" variant="filled" />
            </FloatLabel>
          </div>

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" text="" @click="saveemployee" />
          </template>
        </Dialog>

        <EmployeeDeleteConfirm 
          :visible="deleteEmployeeDialog" 
          @cancel="deleteEmployeeDialog = false" 
          @confirm="deleteEmployee" 
        />

      </div>
    </div>
  </div>
</template>
