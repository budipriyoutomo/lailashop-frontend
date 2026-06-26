<script setup>
import { FilterMatchMode } from "primevue/api";
import { ref, onMounted, onBeforeMount } from "vue";
import { usePaketBarangStore } from "@/stores/paketbarang";
import { useBarangStore } from "@/stores/barang";
import { useToast } from "primevue/usetoast";


import PaketBarangToolbar from "@/components/BaseToolbar.vue";
import PaketBarangDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import PaketBarangDataTable from "@/components/BaseDataTable.vue";


const selectedpaketbarangs = ref(null);
const loading = ref(true);
const paketbarangDialog = ref(false);
const submitted = ref(false);
const deletePaketBarangDialog = ref(false);
const editstatus = ref(false);
const paketbarangStore = usePaketBarangStore();
const barangStore = useBarangStore();
const toast = useToast();
const groupRowsBy = ref(["id", "nama_paket", "satuan", "harga_jual", "harga_jual2"]);

//const paketbarangno =  paketbarangStore.doGetPaketBarangNo()
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

function defaultDetail() {
  return {
    barang_id: "",
    qty: 1,
  };
}

function defaultValues() {
  return {
    nama_paket: "",
    satuan:"",
    harga_jual: 0,
    harga_jual2: 0,
    is_active: true,
    details: [defaultDetail()],
  };
}

const payload = ref(defaultValues());

function addDetail() {
  payload.value.details.push(defaultDetail());
}

function removeDetail(index) {
  payload.value.details.splice(index, 1);
}

const initFilters = () => {
  filters.value = {
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  };
};

onBeforeMount(() => {
  initFilters();
});

onMounted(async () => {
  try {
    await Promise.all([
      paketbarangStore.fetchPaketBarang(),
      //paketbarangStore.setGroupRowsBy(groupRowsBy)
    ]);
    //console.log('PaketBarang No:', paketbarangStore.paketbarangNo);
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Gagal mengambil data Paket",
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
});

const openNew = async () => {
  try {
    //await paketbarangStore.doGetPaketBarangNo()

    editstatus.value = false;
    //Object.assign(payload, { ...defaultValues })
    payload.value = defaultValues();
    paketbarangDialog.value = true;

    // Panggil data jika belum tersedia
    if (barangStore.Barangs.length === 0) await barangStore.fetchBarangbyJenis("1");
  } catch (error) {
    console.log(error);
  }
};
const hideDialog = () => {
  paketbarangDialog.value = false;
  submitted.value = false;
};
const savepaketbarang = async () => {
  submitted.value = true;
  try {
    if (editstatus.value) {
      await paketbarangStore.doUpdatePaketBarang(payload.value);
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Paket Barang diupdate",
        life: 3000,
      });
      payload.value = defaultValues();
    } else {
      await paketbarangStore.doCreatePaketBarang(payload.value);
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Paket Barang disimpan",
        life: 3000,
      });
      payload.value = defaultValues();
    }
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: paketbarangStore.error,
      life: 4000,
    });
  }

  hideDialog();
  setTimeout(() => {
    paketbarangStore.fetchPaketBarang();
  }, 100);
};

const editPaketBarang = async (PaketBarang) => {
  Object.assign(payload.value, {
    id: PaketBarang.id,
    nama_paket: PaketBarang.nama_paket,
    satuan : PaketBarang.satuan,
    harga_jual: PaketBarang.harga_jual,
    harga_jual2: PaketBarang.harga_jual2,
    is_active: PaketBarang.is_active,
    details: [],
  });

  const selectedPaket = await paketbarangStore.fetchPaketById(PaketBarang.id);
  console.log("Detail PaketBarang", selectedPaket);

  if (selectedPaket && Array.isArray(selectedPaket[0].details)) {
    payload.value.details = selectedPaket[0].details.map((d) => ({
      package_id: PaketBarang.id,
      barang_id: d.barang_id,
      nama_barang: d.nama_barang,
      itemcode: d.itemcode,
      barcode: d.barcode,
      qty: d.qty,
    }));
  }

  if (barangStore.Barangs.length === 0) await barangStore.fetchBarangbyJenis("1");

  editstatus.value = true;
  paketbarangDialog.value = true;
};

const confirmDeletePaketBarang = (PaketBarang) => {
  payload.value = { ...PaketBarang };
  deletePaketBarangDialog.value = true;
};

const deletePaketBarang = async () => {
  try {
    await paketbarangStore.doDeletePaketBarang(payload.value.id);
    toast.add({
      severity: "success",
      summary: "Berhasil",
      detail: "Pembelian dihapus",
      life: 3000,
    });
    deletePaketBarangDialog.value = false;
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: paketbarangStore.error,
      life: 4000,
    });
    deletePaketBarangDialog.value = false;
  } finally {
    setTimeout(() => {
      paketbarangStore.fetchPaketBarang();
    }, 100);
  }
};

const onBarangChange = async (index) => {
  const item = payload.value.details[index];
  const selectedBarang = barangStore.Barangs.find((b) => b.id === item.barang_id);
  if (selectedBarang) {
    item.itemcode = selectedBarang.itemcode;
    item.barcode = selectedBarang.barcode;
  } else {
    item.itemcode = "";
    item.barcode = "";
  }
};


function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editPaketBarang(data);
  } else if (event === "delete") {
    confirmDeletePaketBarang(data);
  } 
}
   

const columns = [
  { field: "nama_paket", header: "Nama Paket", sortable: true },
  { field: "satuan", header: "Satuan Paket", sortable: true },
  {
    field: "harga_jual",
    header: "Harga Jual",
    sortable: true,
    slot: "harga_jual",
  },
  {
    field: "harga_jual2",
    header: "Harga Jual 2",
    sortable: true,
    slot: "harga_jual2",
  },
  {
    field: "details_barang",
    header: "Nama Barang",
    sortable: false,
    slot: "details_barang",
  },
  {
    field: "details_qty",
    header: "Qty",
    sortable: false,
    slot: "details_qty",
  },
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
       
        <PaketBarangToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 

        
        <PaketBarangDataTable
            :title="'Pengaturan Paket Barang'"
            :value="paketbarangStore.PaketBarangs"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            rowGroupMode="rowspan"
            :groupRowsBy=groupRowsBy
            @update:filters="val => filters = val"
            @action="handleAction"
          >   
          <template #harga_jual="{ data }">
            {{
              data.harga_jual.toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
              })
            }}
          </template>
 
          <template #harga_jual2="{ data }">
            {{
              data.harga_jual2.toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
              })
            }}
          </template>
 
          <template #details_barang="{ data }">
            <span v-for="(detail, index) in data.details" :key="index">
              {{ detail.barang_id.nama_barang }}
              <span v-if="index < data.details.length - 1">, </span>
            </span>
          </template>
 
          <template #details_qty="{ data }">
            <span v-for="(detail, index) in data.details" :key="index">
              {{ detail.qty }}
              <span v-if="index < data.details.length - 1">, </span>
            </span>
          </template>
         </PaketBarangDataTable> 


        <Dialog
          v-if="paketbarangDialog"
          :visible="paketbarangDialog"
          header="Pembelian Details"
          :modal="true"
          class="p-fluid my-auto mx-5 w-full"
        >
          <Fieldset legend="Paket Header" :toggleable="true">
            <div class="field mt-5">
              <FloatLabel>
                <label for="nama_paket">Nama Paket</label>
                <InputText type="text" v-model="payload.nama_paket" variant="filled" />
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <label for="satuan">Satuan Paket</label>
                <InputText type="text" v-model="payload.satuan" variant="filled" />
              </FloatLabel>
            </div>

            <div class="field mt-5">
              <FloatLabel>
                <label for="harga_jual">Harga Jual</label>
                <InputText type="text" v-model="payload.harga_jual" variant="filled" />
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <label for="harga_jual2">Harga Jual 2</label>
                <InputText type="text" v-model="payload.harga_jual2" variant="filled" />
              </FloatLabel>
            </div>
          </Fieldset>
          <Fieldset legend="Paket Barang Detail" :toggleable="true">
            <div class="card">
              <div
                v-for="(item, index) in payload.details"
                :key="index"
                class="p-2 border rounded mb-2 grid gap-2"
              >
                <FloatLabel class="w-full m-2">
                  <Dropdown
                    id="barang_id"
                    filter
                    v-model="item.barang_id"
                    :options="barangStore.Barangs"
                    optionLabel="nama_barang"
                    optionValue="id"
                    placeholder="Pilih Barang"
                    @change="onBarangChange(index)"
                  />
                  <label for="barang_id">Barang</label>
                </FloatLabel>
                <FloatLabel class="w-full m-2">
                  <label for="itemcode">Item Code</label>
                  <InputText
                    id="itemcode"
                    v-model="item.itemcode"
                    :readonly="true"
                    placeholder="Item Code"
                  />
                </FloatLabel>
                <FloatLabel class="w-full m-2">
                  <label for="barcode">Barcode</label>
                  <InputText
                    v-model="item.barcode"
                    :readonly="true"
                    placeholder="Barcode"
                  />
                </FloatLabel>
                <Floatlabel class="w-full m-2">
                  <label for="qty">Qty</label>
                  <InputNumber
                    v-model="item.qty"
                    placeholder="Qty"
                    :min="1"
                    @update:modelValue="calculateDetail(index)"
                  />
                </Floatlabel>
                <Button
                  class="m-2"
                  icon="pi pi-trash"
                  severity="danger"
                  @click="removeDetail(index)"
                />
              </div>
            </div>

            <Button label="Tambah Detail Barang" icon="pi pi-plus" @click="addDetail" />
          </Fieldset>

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button
              :disabled="submitted || loading"
              label="Save"
              icon="pi pi-check"
              text=""
              @click="savepaketbarang"
            />
          </template>
        </Dialog>

        <PaketBarangDeleteConfirm 
          :visible="deletePaketBarangDialog" 
          @cancel="deletePaketBarangDialog = false" 
          @confirm="deletePaketBarang" 
        />
      </div>
    </div>
  </div>
</template>
