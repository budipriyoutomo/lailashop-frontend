<script setup>
import { FilterMatchMode } from 'primevue/api'
import { ref, onMounted, onBeforeMount   } from 'vue'
import { useInventoryStore } from '@/stores/inventory'
import { useToast } from 'primevue/usetoast'
import { useEmployeeStore } from '@/stores/employee'
import { useBarangStore } from '@/stores/barang'


import InventoryToolbar from "@/components/BaseToolbar.vue"; 
import InventoryDataTable from "@/components/BaseDataTable.vue";

const selectedinventorys = ref(null)
const loading = ref(true)
const inventoryDialog = ref(false) 
const inventoryStore = useInventoryStore()
const barangStore = useBarangStore()
const employeeStore = useEmployeeStore()
const toast = useToast()

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

function defaultValues() {
  return {
    tanggal: '',
    tipe: '',
    qty: 0,
    harga: 0,
    total: 0,
    stok_akhir: 0,
    stok_awal: 0,
    selisih: 0,
    referensi: '',
    keterangan: '',

  }
}

const payload = ref(defaultValues())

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
    await inventoryStore.fetchInventory()
   } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengambil data inventori', life: 3000 })
  } finally {
    loading.value = false
  }
})


function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR'
  }).format(value || 0);
}


function handleToolbarAction(action) {
  if (action === "new") Adjustment()  
}

 const Adjustment = async () => {
  try {
     //
  } catch (error) {
    console.log(error)
  }
}
 
const columns = [
  { field: "id", header: "ID", hidden: true }, 
  { field: "tanggal", header: "Tanggal" , sortable : true , style: "white-space: nowrap"},
  { field: "barang_id", header: "Barang" , slot:"barang",  sortable : true , style: "white-space: nowrap", filterField :"barang_id.nama_barang"  }, 
  { field: "tipe", header: "Tipe" , sortable : true },
  { field: "qty", header: "Qty" },
  { field: "harga", header: "Harga" , slot :"harga"},
  { field: "total", header: "Total" , slot :"total"},
  { field: "stok_akhir", header: "Stock Akhir" },
  { field: "stok_awal", header: "Stock Awal" },
  { field: "selisih", header: "Selisih" },
  { field: "referensi", header: "Referensi", style: "white-space: nowrap" ,  sortable : true },
  { field: "keterangan", header: "Keterangan" , style: "white-space: nowrap",  sortable : true },
  { field: "nilai_stok", header: "Nilai Stok" , slot :"jumlah" ,  style: "white-space: nowrap"},
]
 
</script>

<template>
  <div class="grid">
    <div class="col-12">
      <div class="card text-center">
        <InventoryToolbar 
         :buttons="[
            { key: 'new', label: 'Adjustment', icon: 'pi pi-pencil', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 
        
       <InventoryDataTable 
          :title="'Pergerakan Persediaan'"
          :value="inventoryStore.Inventorys"
          :columns="columns"
          :loading="loading"
          :filters="filters"
          @update:filters="val => filters.value = val" 
          :selectedItems="selectedinventorys"
        >
            <template #barang="{data}">
              {{ data.barang_id ? data.barang_id.nama_barang : '' }}
            </template> 
            <template #harga="{data}">
              {{ formatCurrency(data.harga) }}
            </template>
            <template #total="{data}">
              {{ formatCurrency(data.total) }}
            </template>
                        <template #jumlah="{data}">
              {{ formatCurrency( data.harga * data.stok_akhir)  }}
            </template>
        </InventoryDataTable> 
 

        <Dialog
          :visible="inventoryDialog"
          header="Inventory Details"
          :modal="true"
          class="p-fluid my-auto mx-5 w-full"
        >
         <Fieldset legend="Inventory" >
            <div class="field mt-5">
                <FloatLabel>
                <label for="referensi">No Referensi</label>
                <InputText type="text" v-model="payload.referensi" variant="filled" />
                </FloatLabel>
            </div>
            <div class="field mt-5">
                <FloatLabel>
                    <Calendar v-model="payload.tanggal" showIcon iconDisplay="input" />
                    <label for="tanggal">Tanggal</label>
                </FloatLabel>
            </div>
            <div class="field mt-5">
                <FloatLabel>
                <label for="tipe">Tipe</label>
                <Dropdown v-model="payload.tipe" :options="tipeOptions" optionLabel="label" optionValue="value" placeholder="Select Tipe" />
                </FloatLabel>
            </div>
            <div class="field mt-5">
                <FloatLabel>
                <label for="kategori">Kategori</label>
                <Dropdown v-model="payload.kategori" :options="kategoriOptions" optionLabel="label" optionValue="value" placeholder="Select Tipe" :disabled="!payload.tipe" />
                </FloatLabel>
            </div>

            <Fieldset v-if="payload.kategori === 'gaji'" legend="Gaji Detail" :toggleable="true">
                <div class="card">
                    <div v-for="(item, index) in payload.details" :key="index" class="p-2 border rounded mb-2 grid gap-2">
                    <FloatLabel class="w-full m-2">
                        <Dropdown v-model="item.employee" :options="employeeStore.Employees" optionLabel="nama" optionValue="id" placeholder="Pilih Barang"  @change="onBarangChange(index)" />
                        <label for="employee">Employee</label>
                    </FloatLabel>
                    <FloatLabel class="w-full m-2">
                        <Dropdown v-model="item.barang_id" :options="barangStore.Barangs" optionLabel="nama_barang" optionValue="id" placeholder="Pilih Barang"  @change="onBarangChange(index)" />
                        <label for="barang_id">Barang</label>
                    </FloatLabel>
                    <FloatLabel class="w-full m-2">
                        <label for="itemcode">Item Code</label>
                        <InputText v-model="item.itemcode" placeholder="Item Code" />
                    </FloatLabel>
                    <FloatLabel class="w-full m-2">
                        <label for="barcode">Barcode</label>
                        <InputText v-model="item.barcode" placeholder="Barcode" />
                    </FloatLabel>
                    <Floatlabel class="w-full m-2">
                        <label for="qty">Qty</label>
                        <InputNumber v-model="item.qty" placeholder="Qty" :min="1" />
                    </Floatlabel>
                    <FloatLabel class="w-full m-2" >
                        <Dropdown v-model="item.fee" filter  inputId ="fee" :options="barangStore.getHargaListById(item.barang_id)"  placeholder="Select a Harga" class="w-full" @change="() => calculateDetail(index) " />
                        <label for="harga">Fee</label>
                    </FloatLabel>
                    <Floatlabel class="w-full m-2">
                        <label for="total">Total</label>
                        <InputNumber v-model="item.total" placeholder="Total" :min="0" />
                    </Floatlabel>
                        <Button class="m-2" icon="pi pi-trash" severity="danger" @click="removeDetail(index)" />
                    </div>
                </div>

                <Button label="Tambah Detail " icon="pi pi-plus" @click="addDetail" />
            </Fieldset>

            <div class="field mt-5">
                <FloatLabel>
                <label for="jumlah">Jumlah</label>
                <InputText type="text" v-model="payload.jumlah" variant="filled" />
                </FloatLabel>
            </div>
            <div class="field mt-5">
            <FloatLabel>
              <label for="keterangan">Keterangan</label>
              <Textarea v-model="payload.keterangan" autoResize  rows="5" cols="30"
              maxlength="255"
              placeholder="Enter up to 255 characters" />
            </FloatLabel>
            </div>
        </Fieldset> 


          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" text="" @click="saveinventory" />
          </template>
        </Dialog>
         
      </div>
    </div>
  </div>
</template>
