<script setup>
import { FilterMatchMode } from 'primevue/api'
import { ref, onMounted, reactive, onBeforeMount } from 'vue'
import { useBarangStore } from '@/stores/barang'
import { useSatuanStore } from '@/stores/satuan'
import { useJenisStore } from '@/stores/jenis'
import { useModelStore } from '@/stores/model'
import { useToast } from 'primevue/usetoast'

import BarangToolbar from "@/components/BaseToolbar.vue";
import BarangDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import BarangDataTable from "@/components/BaseDataTable.vue";


const selectedbarangs = ref(null)
const loading = ref(true)
const barangDialog = ref(false)
const submitted = ref(false)
const deleteBarangDialog = ref(false)
const editstatus = ref(false)
const barangStore = useBarangStore()
const satuanStore = useSatuanStore()
const jenisStore = useJenisStore()
const modelStore = useModelStore()
const toast = useToast()

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const defaultValues = {
  itemcode: '',
  barcode: '',
  nama_barang: '',
  satuan_id: '',
  jenis_id: '',
  qty: 0,
  reorder_qty: 0,
  harga_beli: 0,
  harga_jual: 0,
  harga_jual2: 0,
  harga_jual3: 0,
  model_id: '',
  modelvariasi:'',
  fee:0,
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
    const promises = []

    promises.push(barangStore.fetchBarang())

    if (satuanStore.Satuans.length === 0) promises.push(satuanStore.fetchSatuan())
    if (jenisStore.Jeniss.length === 0) promises.push(jenisStore.fetchJenis())
    if (modelStore.Models.length === 0) promises.push(modelStore.fetchModel())

    await Promise.all(promises)
 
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
    barangDialog.value = true
 

  } catch (error) {
    console.log(error)
  }
}
const hideDialog = () => {
  barangDialog.value = false
  submitted.value = false
}
const savebarang = async () => {
  submitted.value = true
  try {

      if (editstatus.value) {
        await barangStore.doUpdateBarang(payload)
        toast.add({ severity: 'success', summary: 'Success', detail: 'Barang updated successfully', life: 3000 })
      } else {
        await barangStore.doCreateBarang(payload)
        toast.add({ severity: 'success', summary: 'Success', detail: 'Barang created successfully', life: 3000 })
      }
      //await barangStore.fetchBarang()
      hideDialog()

  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: barangStore.error, life: 4000 })
  }
}

const editBarang = (Barang) => {
  Object.assign(payload, {
    ...Barang,
    satuan_id: Barang.satuan_id ?? Barang.satuan?.id ?? '',
    jenis_id: Barang.jenis_id ?? Barang.jenis?.id ?? '',
    model_id: Barang.model_id ?? Barang.model?.id ?? '',
  })
   
  editstatus.value = true
  barangDialog.value = true
}

const confirmDeleteBarang = (Barang) => {
  payload.value = { ...Barang }
  deleteBarangDialog.value = true
}

const deleteBarang = async () => {
  try {
    await barangStore.doDeleteBarang(payload.value.id)
    deleteBarangDialog.value = false
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: barangStore.error, life: 4000 })
  } finally {
    await barangStore.fetchBarang()
  }
}

function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editBarang(data);
  } else if (event === "delete") {
    confirmDeleteBarang(data);
  } 
}

const columns = [
  { field: "id", header: "ID", hidden: true },
  { field: "itemcode", header: "Itemcode", sortable: true },
  { field: "barcode", header: "Barcode", sortable: true },
  { field: "nama_barang", header: "Nama Barang", sortable: true, frozen: true },
  { field: "satuan_id", header: "Satuan", sortable: true, slot: "satuan"},
  { field: "jenis_id", header: "Jenis", sortable: true, slot: "jenis"},
  { field: "model_id", header: "Model", sortable: true, slot: "model"},
  { field: "qty", header: "Qty", hidden: true },
  { field: "reorder_qty", header: "Reorder Qty", sortable: true },
  { field: "harga_beli", header: "Harga Beli", sortable: true },
  { field: "harga_jual", header: "Harga Jual", sortable: true },
  { field: "harga_jual2", header: "Harga Jual2", sortable: true },
  { field: "harga_jual3", header: "Harga Jual3", sortable: true },
  { field: "modelvariasi", header: "Model Variasi", sortable: true },
  { field: "fee", header: "Fee", sortable: true },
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
         
        <BarangToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 

        <BarangDataTable
            :title="'Pengaturan Barang'"
            :value="barangStore.Barangs"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            @update:filters="val => filters = val"
            @action="handleAction"
          > 
            <template #satuan="{ data }">
              {{ data.satuan?.nama }}
            </template>

            <template #jenis="{ data }">
              {{ data.jenis?.nama }}
            </template>

            <template #model="{ data }">
              {{ data.model?.nama }}
    </template>
          </BarangDataTable> 



        <Dialog
          :visible="barangDialog"
          header="Barang Details"
          :modal="true"
          style="width: 800px"
          class="p-fluid"
        >
          <div class="field mt-5">
            <FloatLabel>
              <label for="itemcode">Itemcode</label>
              <InputText type="text" v-model="payload.itemcode" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="barcode">Barcode</label>
              <InputText type="text" v-model="payload.barcode" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="nama_barang">Nama Barang</label>
              <InputText type="text" v-model="payload.nama_barang" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <Dropdown v-model="payload.satuan_id" inputId="satuan_id" optionValue="id" :options="satuanStore.Satuans"  optionLabel="nama" placeholder="Select a Satuan" class="w-full"/>
              <label for="satuan_id">Satuan</label>
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <Dropdown v-model="payload.jenis_id" inputId ="jenis_id" :options="jenisStore.Jeniss"  optionValue="id" optionLabel="nama" placeholder="Select a Jenis" class="w-full"/>
              <label for="jenis_id">Jenis</label>
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <Dropdown v-model="payload.model_id" inputId ="model_id" :options="modelStore.Models"  optionValue="id" optionLabel="nama" placeholder="Select a Model" class="w-full"/>
              <label for="model_id">Jenis</label>
            </FloatLabel>
          </div>
          <!--
          <div class="field mt-5">
            <FloatLabel>
              <label for="qty">Qty</label>
              <InputNumber v-model="payload.qty" inputId="qty" :min="0" :max="9999999999" />
            </FloatLabel>
          </div>
          -->
          <div class="field mt-5">
            <FloatLabel>
              <label for="reorder_qty">Reorder Qty</label>
              <InputNumber v-model="payload.reorder_qty" inputId="reorder_qty" :min="0" :max="9999999999" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="harga_beli">Harga Beli</label>
              <InputNumber v-model="payload.harga_beli" inputId="harga_beli" mode="currency" currency="IDR" locale="id-ID" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="harga_jual">Harga Jual</label>
              <InputNumber v-model="payload.harga_jual" inputId="harga_jual" mode="currency" currency="IDR" locale="id-ID" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="harga_jual2">Harga Jual 2</label>
              <InputNumber v-model="payload.harga_jual2" inputId="harga_jual2" mode="currency" currency="IDR" locale="id-ID" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="harga_jual3">Harga Jual 3</label>
              <InputNumber v-model="payload.harga_jual3" inputId="harga_jual" mode="currency" currency="IDR" locale="id-ID" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="modelvariasi">Model Variasi</label>
              <InputText type="text" v-model="payload.modelvariasi" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="fee">Fee</label>
              <InputNumber v-model="payload.fee" inputId="fee" mode="currency" currency="IDR" locale="id-ID" />
            </FloatLabel>
          </div>
          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" text="" @click="savebarang" />
          </template>
        </Dialog>
 
        <BarangDeleteConfirm 
          :visible="deleteBarangDialog" 
          @cancel="deleteBarangDialog = false" 
          @confirm="deleteBarang" 
        />

      </div>
    </div>
  </div>
</template>
