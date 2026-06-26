<script setup>
import { FilterMatchMode } from 'primevue/api'
import { ref, onMounted, onBeforeMount,watch } from 'vue'
import { usePurchaseStore } from '@/stores/purchase'
import { useSupplierStore } from '@/stores/supplier'
import { useBarangStore } from '@/stores/barang'
import { useToast } from 'primevue/usetoast'
import dayjs from 'dayjs'
import Calendar from 'primevue/calendar'

import PurchaseToolbar from "@/components/BaseToolbar.vue";
import PurchaseDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import PurchaseDataTable from "@/components/BaseDataTable.vue";

const selectedpurchases = ref(null)
const loading = ref(true)
const purchaseDialog = ref(false)
const submitted = ref(false)
const deletePurchaseDialog = ref(false)
const editstatus = ref(false)
const purchaseStore = usePurchaseStore()
const supplierStore = useSupplierStore()
const barangStore = useBarangStore()
const toast = useToast()

//const purchaseno =  purchaseStore.doGetPurchaseNo()
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

function defaultDetail() {
  return {
    barang_id: '',
    qty: 1,
    itemcode: '',
    barcode: '',
    harga: 0,
    disc: 0,
    discvalue: 0,
    tax: 0,
    subtotal: 0
  }
}

function defaultValues() {
  return {
    supplier_id: '',
    nopurchase: purchaseStore.purchaseNo,
    tanggal: null,
    subtotal: 0,
    disc: 0,
    tax: 0,
    total: 0,
    typepayment: 'cash',
    creditterm: 0,
    duedate: null,
    cost: 0,
    status: 'draft', // bisa disesuaikan (draft/pending/done)
    keterangan: '',
    details: [defaultDetail()]
  }
}

const payload = ref(defaultValues())


function addDetail() {
  payload.value.details.push(defaultDetail())
}

function removeDetail(index) {
  payload.value.details.splice(index, 1)
}


const paymentOptions = [
      { label: 'Cash', value: 'cash' },
      { label: 'Credit', value: 'credit' },
];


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
    await Promise.all([
      purchaseStore.fetchPurchase()
    ])

  if (supplierStore.Suppliers.length === 0) await supplierStore.fetchSupplier()
  if (barangStore.Barangs.length === 0) await barangStore.fetchBarangbyJenis('3')
    //console.log('Purchase No:', purchaseStore.purchaseNo);
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Gagal mengambil data pembelian', life: 3000 })
  } finally {
    loading.value = false
  }
})

const openNew = async () => {
  try {
    await purchaseStore.doGetPurchaseNo()

    editstatus.value = false
    //Object.assign(payload, { ...defaultValues })
    payload.value = defaultValues()
    if(purchaseStore.purchaseNo){
        payload.value.nopurchase = purchaseStore.purchaseNo
        purchaseDialog.value = true
    }


// Panggil data jika belum tersedia
  if (supplierStore.Suppliers.length === 0) await supplierStore.fetchSupplier()
  if (barangStore.Barangs.length === 0) await barangStore.fetchBarangbyJenis('3')

  } catch (error) {
    console.log(error)
  }
}
const hideDialog = () => {
  purchaseDialog.value = false
  submitted.value = false
}
const savepurchase = async () => {

  submitted.value = true
    try {
      if (editstatus.value) {
        await purchaseStore.doUpdatePurchase(payload.value)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Pembelian diupdate', life: 3000 })
        payload.value = defaultValues()

      } else {
        await purchaseStore.doCreatePurchase(payload.value)
        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Pembelian disimpan', life: 3000 })
        payload.value = defaultValues()
      }

//        await purchaseStore.doCreatePurchase(payload.value)
//        toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Pembelian disimpan', life: 3000 })
//        payload.value = defaultValues()
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Gagal', detail: purchaseStore.error, life: 4000 })
    }

hideDialog()

    setTimeout(() => {
      purchaseStore.fetchPurchase()
    }, 100)
}

const editPurchase = (Purchase) => {

  Object.assign(payload.value, Purchase)

  if (typeof payload.value.supplier_id === 'object') {
    payload.value.supplier_id = payload.value.supplier_id.id
  }

  // details: map barang_id jadi ID
  payload.value.details = payload.value.details.map(detail => ({
    ...detail,
    barang_id: typeof detail.barang_id === 'object' ? detail.barang_id.id : detail.barang_id
  }))

  editstatus.value = true
  purchaseDialog.value = true
}

const confirmDeletePurchase = (Purchase) => {
  payload.value = { ...Purchase }
  deletePurchaseDialog.value = true
}

const deletePurchase = async () => {
  try {
    await purchaseStore.doDeletePurchase(payload.value.id)
    toast.add({ severity: 'success', summary: 'Berhasil', detail: 'Pembelian dihapus', life: 3000 })
    deletePurchaseDialog.value = false
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Gagal', detail: purchaseStore.error, life: 4000 })
    deletePurchaseDialog.value = false
  } finally {
    setTimeout(() => {
      purchaseStore.fetchPurchase()
    }, 100)
  }
}


const onBarangChange =async (index) => {
    const item = payload.value.details[index];
    const selectedBarang = barangStore.Barangs.find(b => b.id === item.barang_id);
    if (selectedBarang) {
      item.itemcode = selectedBarang.itemcode;
      item.barcode = selectedBarang.barcode;
      item.harga = selectedBarang.harga_beli;
      calculateDetail(index)
    } else {
      item.itemcode = '';
      item.barcode = '';
      item.harga = '';
    }
  }

function calculateDetail(index) {
  const item = payload.value.details[index];

  const hargaSetelahDiskon = item.harga - (item.harga * (item.disc / 100)) - item.discvalue;
  const hargaDenganPajak = hargaSetelahDiskon + (hargaSetelahDiskon * (item.tax / 100));

  item.subtotal = Math.round(item.qty * hargaDenganPajak);
  calculateSummary();
}

function calculateSummary() {
  const details = payload.value.details;

  payload.value.subtotal = details.reduce((sum, item) => sum + (item.subtotal || 0), 0);
  const subtotalAfterDisc = payload.value.subtotal - (payload.value.disc || 0);
  payload.value.total = Math.round(subtotalAfterDisc + (payload.value.tax || 0));

}

watch(
  [() => payload.value.tanggal, () => payload.value.creditterm, () => payload.value.typepayment],
  ([tanggal, creditterm, typepayment]) => {
    if (typepayment === 'credit' && tanggal && !isNaN(creditterm)) {
      payload.value.duedate = dayjs(tanggal).add(Number(creditterm), 'day').format('YYYY-MM-DD')
    } else {
      payload.value.duedate = ''
    }
  }
)



function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editPurchase(data);
  } else if (event === "delete") {
    confirmDeletePurchase(data);
  } 
}
 
 

const columns = [
  { field: "id", header: "ID", hidden: true }, 
  { field: "supplier_id", header: "Supplier" , slot: "supplier"  }, 
  { field: "nopurchase", header: "No Purchase" },
  { field: "tanggal", header: "Tanggal", slot: "tanggal"  },
  { field: "subtotal", header: "Subtotal", slot: "subtotal"  },
  { field: "total", header: "Total", slot: "total"  },
  { field: "typepayment", header: "Type Payment" },
  { field: "duedate", header: "Due Date" },
  { field: "status", header: "Status" },
  { field: "keterangan", header: "Keterangan" },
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
        <PurchaseToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 
 
        <PurchaseDataTable 
          :title="'Pengaturan Pembelian'"
          :value="purchaseStore.Purchases"
          :columns="columns"
          :loading="loading"
          :filters="filters"
          :actions="actions" 
            @update:filters="val => filters = val"
            @action="handleAction"
        >  
        <template #supplier="{data}">
              {{ data.supplier_id ? data.supplier_id.nama : '' }}
        </template> 
        <template #tanggal="{data}">
              {{ data.tanggal ? dayjs(data.tanggal).format('YYYY-MM-DD') : '' }}
        </template>
        <template #subtotal="{data}">
              {{ data.subtotal.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' }) }}
        </template>
        <template #total="{data}">
              {{ data.total.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' }) }}
        </template>
       </PurchaseDataTable> 

        <Dialog
          v-if="purchaseDialog"
          :visible="purchaseDialog"
          header="Pembelian Details"
          :modal="true"
          class="p-fluid my-auto mx-5 w-full"
        >
         <Fieldset legend="Pembelian Header" :toggleable="true">
          <div class="field mt-5">
            <FloatLabel>
                <Dropdown v-model="payload.supplier_id" filter  inputId ="supplier_id" :options="supplierStore.Suppliers"  optionValue="id" optionLabel="nama" placeholder="Select a Supplier" class="w-full"/>
                <label for="supplier">Pemasok</label>
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="nopurchase">No Pembelian</label>
              <InputText type="text" v-model="payload.nopurchase" variant="filled" :readonly="true"/>
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <Calendar v-model="payload.tanggal"  date-format="yy-dd-mm"/>
              <label for="tanggal">Tanggal</label>
            </FloatLabel>
          </div>

            <div class="field mt-5">
            <FloatLabel>
              <Dropdown v-model="payload.typepayment" inputId ="typepayment" :options="paymentOptions"  optionValue="value" optionLabel="label" placeholder="Select a Type Payment" class="w-full"/>
              <label for="typepayment">Type Payment</label>
            </FloatLabel>
            </div>
            <div class="field mt-5" v-show="payload.typepayment === 'credit'">
            <FloatLabel >
              <label for="creditterm">Credit Term</label>
              <InputText type="text" v-model="payload.creditterm" variant="filled" />
            </FloatLabel>
            </div>
            <div class="field mt-5" v-show="payload.typepayment === 'credit'">
            <FloatLabel>
              <label for="duedate">Due Date</label>
              <InputText type="text" v-model="payload.duedate" :readonly="true" variant="filled" />
            </FloatLabel>
            </div>
            <div class="field mt-5">
            <FloatLabel>
              <label for="cost">Cost</label>
              <InputText type="text" v-model="payload.cost" variant="filled" />
            </FloatLabel>
            </div>
            <div class="field mt-5">
            <FloatLabel>
              <label for="status">Status</label>
              <InputText type="text" v-model="payload.status" variant="filled" />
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
<!--
       <Fieldset legend="Purchase Detail" :toggleable="true">
            <BaseTableDetail
            :value="payload.details"
            :columns="columns"
            :loading="loading"
            @submit="handleSave"
            />

        </Fieldset>
-->

        <Fieldset legend="Purchase Detail" :toggleable="true">
            <div class="card">
                <div v-for="(item, index) in payload.details" :key="index" class="p-2 border rounded mb-2 grid gap-2">
                <FloatLabel class="w-full m-2">
                    <Dropdown id="barang_id" filter v-model="item.barang_id" :options="barangStore.Barangs" optionLabel="nama_barang" optionValue="id" placeholder="Pilih Barang" @change="onBarangChange(index)" />
                    <label for="barang_id">Barang</label>
                </FloatLabel>
                <FloatLabel class="w-full m-2">
                    <label for="itemcode">Item Code</label>
                    <InputText id="itemcode" v-model="item.itemcode" :readonly="true" placeholder="Item Code" />
                </FloatLabel>
                <FloatLabel class="w-full m-2">
                    <label for="barcode">Barcode</label>
                    <InputText v-model="item.barcode" :readonly="true" placeholder="Barcode" />
                </FloatLabel>
                <Floatlabel class="w-full m-2">
                    <label for="qty">Qty</label>
                    <InputNumber v-model="item.qty" placeholder="Qty" :min="1" @update:modelValue="calculateDetail(index)" />
                </Floatlabel>
                <FloatLabel class="w-full m-2">
                    <label for="harga">Harga Beli</label>
                    <InputNumber v-model="item.harga" placeholder="Harga Beli" :min="0" @update:modelValue="calculateDetail(index)" />
                </FloatLabel>
                <Floatlabel class="w-full m-2">
                    <label for="disc">Diskon %</label>
                    <InputNumber v-model="item.disc" placeholder="Diskon %" :min="0" @update:modelValue="calculateDetail(index)" />
                </Floatlabel>
                <Floatlabel class="w-full m-2">
                    <label for="discvalue">Diskon Rp</label>
                    <InputNumber v-model="item.discvalue" placeholder="Diskon Rp" :min="0" />
                </Floatlabel>
                <Floatlabel class="w-full m-2">
                    <label for="tax">Pajak %</label>
                    <InputNumber v-model="item.tax" placeholder="Pajak" :min="0" @update:modelValue="calculateDetail(index)" />
                </Floatlabel>
                <Floatlabel class="w-full m-2">
                    <label for="subtotal">Subtotal</label>
                    <InputNumber v-model="item.subtotal" placeholder="Subtotal" :min="0" />
                </Floatlabel>
                    <Button class="m-2" icon="pi pi-trash" severity="danger" @click="removeDetail(index)" />
                </div>
            </div>

            <Button label="Tambah Detail Barang" icon="pi pi-plus" @click="addDetail" />
        </Fieldset>
          <div class="field mt-5">
            <FloatLabel>
              <label for="subtotal">Subtotal</label>
              <InputText type="text" v-model="payload.subtotal" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="disc">Disc</label>
              <InputText type="text" v-model="payload.disc" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="tax">Tax</label>
              <InputText type="text" v-model="payload.tax" variant="filled" />
            </FloatLabel>
            </div>
            <div class="field mt-5">
            <FloatLabel>
              <label for="total">Total</label>
              <InputText type="text" v-model="payload.total" variant="filled" />
            </FloatLabel>
            </div>

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button :disabled="submitted || loading" label="Save" icon="pi pi-check" text="" @click="savepurchase" />
          </template>
        </Dialog>

        <PurchaseDeleteConfirm 
          :visible="deletePurchaseDialog" 
          @cancel="deletePurchaseDialog = false" 
          @confirm="deletePurchase" 
        />
      </div>
    </div>
  </div>
</template>
