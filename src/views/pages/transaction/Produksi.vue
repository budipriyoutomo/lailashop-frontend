<script setup>
import { FilterMatchMode } from "primevue/api";
import { ref, onMounted, reactive, onBeforeMount, computed , watch} from "vue";
import { useProductionBarangStore } from "@/stores/productionbarang";
import { useProductionProcessStore } from "@/stores/productionprocess";
import { useModelStore } from "@/stores/model";
import { useEmployeeStore } from "@/stores/employee";
import { useToast } from "primevue/usetoast"; 

import dayjs from 'dayjs'
import { ProductionService } from "@/service/ProductionService";


import ProduksiToolbar from "@/components/BaseToolbar.vue";
import ProduksiDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import ProduksiDataTable from "@/components/BaseDataTable.vue";

 
const selectedproductionprocesss = ref(null);
const loading = ref(true);
const productionbarangDialog = ref(false);
const submitted = ref(false);
const deleteProductionBarangDialog = ref(false);
const editstatus = ref(false);
const is_model = ref(false);
const productionbarangStore = useProductionBarangStore();
const modelStore = useModelStore();
const employeeStore = useEmployeeStore();
const productionprocessStore = useProductionProcessStore();
const toast = useToast(); 
 
const productionserviceoption = ref(ProductionService.getProductionsData());

//const currentActiveId = computed(() => productionprocessStore.currentActiveId);
/*
const currentActiveId = computed(() => {
  const current = productionprocessStore.ProductionProcesssDetails.find(item => {
    const qty = Number(item.qty);
    const qtysisa = Number(item.qtysisa)
    ;
    return qtysisa === qty && item.keterangan === null;
  });

  return current?.idprod;
});
*/
const getCurrentActiveId = () => {
  const current = productionprocessStore.ProductionProcesssDetails.find(item => {
    const qty = Number(item.qty);
    const qtysisa = Number(item.qtysisa);
    return qtysisa === qty && item.keterangan === null;
  });
  return current?.idprod;
};

const currentActiveId = ref(1);

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

const defaultValues = {
  id: null,
  production_no: "",
  tanggal: "",
  total: 0,
  qty: 0,
  status: "",
  keterangan: "",
  productionservice: null,
  ...(is_model.value ? { model_id: null } : { barang_id: null }),
  productionbarang_id:""
};

const payload = reactive({ ...defaultValues });
 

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
    loading.value = true;
    const promises = [];

    promises.push(productionprocessStore.fetchProductionProcess());

    if (modelStore.Models.length === 0) {
      promises.push(modelStore.fetchModel());
    }

    if (employeeStore.Employees.length === 0) {
      promises.push(employeeStore.fetchEmployee());
    }


    await Promise.all(promises);
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Gagal mengambil data production barang" + error.message,
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
});

const openNew = async () => {
  try {
    await productionprocessStore.doGetProductionNo();

    editstatus.value = false;
    Object.assign(payload, { ...defaultValues });

    if (productionprocessStore.productionNo) {
      payload.production_no = productionprocessStore.productionNo;
      productionbarangDialog.value = true;
    }
    productionbarangDialog.value = true; 
  } catch (error) {
    console.log(error);
  }
};

const hideDialog = () => {
  productionbarangDialog.value = false;
  submitted.value = false;
};

watch(currentActiveId, (val) => {
  console.log('currentActiveId berubah:', val);
});


const saveproductiondetail = async (item) =>{  
  
    item.keterangan = 'closed'; 
    let total = Number(item.qty_done || 0) + Number(item.qty_failed || 0);

    if (total == Number(item.qtysisa)) {  
          const totalFailed = productionprocessStore.ProductionProcesssDetails
            .filter(i => i.idprod === item.idprod)
            .reduce((sum, i) => sum + Number(i.qty_failed || 0), 0);
 
      currentActiveId.value =  getCurrentActiveId(); 


      if (currentActiveId.value === undefined) {
          payload.status = 'closed';
          payload.total = item.qty - totalFailed;
          
        toast.add({ severity: 'warn', summary: 'Sudah Selesai', detail
                    : 'Tidak ada proses produksi yang aktif', life: 3000 });
        return;
      }
        const nextItem = productionprocessStore.ProductionProcesssDetails.find(
          i => i.idprod === currentActiveId.value
        );
      nextItem.qty = item.qty - totalFailed;
      nextItem.qtysisa = nextItem.qty;

      
       toast.add({ severity: 'warn', summary: 'Sudah Selesai', detail: 'Jumlah qty sudah terpenuhi', life: 3000 });  
      return;
    }
    item.keterangan ='closed';
    addNewDetail(item.idprod); 
};
const addNewDetail = (idprod) => { 
  const details = productionprocessStore.ProductionProcesssDetails;

  // cari semua detail dengan idprod yang sama
  const related = details.filter(d => d.idprod === idprod);
  if (related.length === 0) return;

  // ambil detail terakhir
  const lastDetail = related[related.length - 1];
  const lastIndex = details.lastIndexOf(lastDetail);

  // hitung total done + failed dari semua step idprod ini
  const totalDone = related.reduce((s, d) => s + Number(d.qty_done || 0), 0);
  const totalFailed = related.reduce((s, d) => s + Number(d.qty_failed || 0), 0);

  // qty total (tidak berubah) → selalu dari step pertama
  const qtyTotal = Number(related[0].qty || 0);

  // qtysisa = qtyTotal - (done + failed) dari semua step
  const remaining = qtyTotal - (totalDone + totalFailed);

  if (remaining <= 0) {
    console.log("Tidak ada sisa qty untuk ditambahkan.");
    return;
  }

  const newDetail = {
    idprod: idprod,  
    sort_number: (lastDetail.sort_number || 0) + 1, // increment step
    nama: lastDetail.nama,
    tanggal: lastDetail.tanggal,
    qty: qtyTotal,        // qty total tetap sama
    qtysisa: remaining,   // yang berkurang hanya qtysisa
    qty_done: 0,
    qty_failed: 0,
    keterangan: null,
    employee: null,
    fee: lastDetail.fee,
    productionbarang_id: lastDetail.productionbarang_id
  };

  details.splice(lastIndex + 1, 0, newDetail);
};




const saveproductionbarang = async () => {
  submitted.value = true;
  try {
    if (editstatus.value) {
      payload.details = productionprocessStore.ProductionProcesssDetails; 
      await productionprocessStore.doUpdateProductionProcess(payload);
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Production Barang diupdate",
        life: 3000,
      });
      hideDialog();
    } else {
      payload.status = "open";
      const created = await productionprocessStore.doCreateProductionProcess(payload);
      payload.id = created.id;   
      await productionprocessStore.doGetProductionProcessDetails(created.id, payload ); 
      currentActiveId.value =  getCurrentActiveId(); 
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Production Barang dibuat",
        life: 3000,
      });
        
        
      editstatus.value = true;
    }

      await productionprocessStore.fetchProductionProcess();

  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: productionprocessStore.error,
      life: 4000,
    });
  }
};

const editProductionBarang = async (ProductionBarang) => { 
  Object.assign(payload, JSON.parse(JSON.stringify(ProductionBarang)));
 
  await productionprocessStore.doGetProductionProcessDetails(
    ProductionBarang.id,
    payload
  );
 
  productionprocessStore.ProductionProcesssDetails =
    (productionprocessStore.ProductionProcesssDetails || []).map(item => ({
      ...item,
      employee: item.employee?.id        // kalau object {id, name}
        ?? item.employee_id             // kalau field employee_id
        ?? (item.employee ? Number(item.employee) : null) // kalau string "5"
    }));
 
  currentActiveId.value = getCurrentActiveId();

  editstatus.value = true;
  productionbarangDialog.value = true;
};

const confirmDeleteProductionBarang = (ProductionBarang) => {
  payload.value = { ...ProductionBarang };
  deleteProductionBarangDialog.value = true;
};

const deleteProductionBarang = async () => {
  try {
    await productionprocessStore.doDeleteProductionProcess(payload.value.id);
    toast.add({
      severity: "success",
      summary: "Berhasil",
      detail: "Production Process dihapus",
      life: 3000,
    });
    deleteProductionBarangDialog.value = false;
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: productionbarangStore.error,
      life: 4000,
    });
  } finally {
    await productionprocessStore.fetchProductionProcess();
  }
};  

const validateQty = (item) => {
  item.qtysisa = Number(item.qtysisa || 0);
  item.qty_done = Number(item.qty_done || 0);
  item.qty_failed = Number(item.qty_failed || 0);

  const totalInput = item.qty_done + item.qty_failed;
 
  if (totalInput > item.qtysisa) {
    const maxAllowed = item.qtysisa;
 
    if (item.qty_done >= maxAllowed) {
      item.qty_done = maxAllowed;
      item.qty_failed = 0;
    } else {
      item.qty_failed = maxAllowed - item.qty_done;
    }
  }


  if (item.qtysisa < 0) {
    item.qtysisa = 0;
  }
};
 
const fetchProductionBaranglist = async () => {
  try { 
     
      await productionbarangStore.fetchProductionBarangAll(payload.productionservice); 

  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Gagal mengambil data production barang" + error.message,
      life: 3000,
    });
  }  
};

watch(() => payload.barang_id, (newVal) => {
  const selected = productionbarangStore.ProductionBarangAll.find(
    opt => opt.barang.id === newVal
  );
  payload.keterangan = selected ? selected.barang.nama_barang : '';
});


function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editProductionBarang(data);
  } else if (event === "delete") {
    confirmDeleteProductionBarang(data);
  } 
}
  

const columns = [
  { field: "id", header: "ID", hidden: true }, 
  { field: "production_no", header: "Produksi No", sortable: true },
  { field: "tanggal", header: "Tanggal", sortable: true, slot:"tanggal"},
  { field: "qty", header: "Qty", sortable: true },
  { field: "total", header: "Total", sortable: true },
  { field: "status", header: "Status", sortable: true },
  { field: "keterangan", header: "Keterangan", sortable: true },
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
        <ProduksiToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        />  
         <ProduksiDataTable 
          :title="'Pengaturan Production Barang'"
          :value="productionprocessStore.ProductionProcesss"
          :columns="columns"
          :loading="loading"
          :filters="filters"
          :actions="actions" 
            @update:filters="val => filters = val"
            @action="handleAction"
        > 
        <template #tanggal="{data}">
                {{ data.tanggal ? dayjs(data.tanggal).format('YYYY-MM-DD') : '' }}
        </template>
       </ProduksiDataTable> 

        <Dialog
          :visible="productionbarangDialog"
          header="Production Barang"
          :modal="true"
          style="width: 1000px"
          class="p-fluid"
        >
        {{ editstatus }}
          <div class="field mt-5">
            <FloatLabel>
              <label for="production_no">Production No</label>
              <InputText
                type="text"
                v-model="payload.production_no"
                variant="filled"
                :readonly="payload.status !== ''"
              />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <Calendar
                v-model="payload.tanggal"
                showIcon
                iconDisplay="input"
                :readonly="payload.status !== ''"
              />
              <label for="tanggal">Tanggal</label>
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="qty">Qty</label>
              <InputText
                type="text"
                v-model="payload.qty"
                variant="filled"
                :readonly="payload.status !== ''"
              />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="status">Status</label>
              <InputText
                type="text"
                v-model="payload.status"
                variant="filled"
                :readonly="payload.status !== ''"
              />
            </FloatLabel>
          </div>

          <div class="field mt-5">
          </div>

          <div class="card w-full flex flex-nowrap items-start gap-2"> 
          <div class="field m-2 flex-grow w-full"> 
            <FloatLabel> 
              <Dropdown
                v-model="payload.productionservice"
                :options="productionserviceoption"
                optionValue="id"
                optionLabel="name"
                placeholder="Select a Model"
                class="w-full"
                :disabled="editstatus"
                @change="fetchProductionBaranglist"
              /> 
              <label for="productionbarang_id">Production Service</label>
            </FloatLabel>
            </div>
            <div class="field m-2 flex-grow w-full">
              <FloatLabel class="w-full">  
                  <Dropdown
                    v-model="payload.barang_id"
                    :options="productionbarangStore.ProductionBarangAll"
                    optionLabel="barang.nama_barang"
                    optionValue="barang.id"
                    filter
                    placeholder="Pilih Barang"
                    class="w-full"
                    style="width: 100%"
                    :disabled="payload.status !== ''"  
                  /> 
              </FloatLabel>
            </div>
          </div>

          <Fieldset
            legend="Proses Produksi"
            :toggleable="true"
            v-if="payload.status !== ''"
          >
            <DataView
              :value="productionprocessStore.ProductionProcesssDetails">
              <template #list="slotProps"> 
                <div
                  v-for="item in slotProps.items"
                  :key="item.idprod"
                  class="border border-gray-200 rounded-xl mb-4 bg-white shadow-sm transition hover:shadow-md"
                >
                  <!-- CARD -->
                  <div class="card">
                    <!-- Header: Sort number dan Nama Produksi -->
                    <div class="flex items-center justify-between mb-4">
                      <h3 class="text-lg font-bold text-gray-800">
                        #{{ item.sort_number }} –
                        {{ item.nama || "Tanpa Nama Produksi" }} 
                        {{ item.idprod }}
                        {{ item.keterangan }}
                        {{ currentActiveId }}
                         <div v-if="item.qtysisa == 0" class="text-xs text-green-600 font-semibold">
                          ✔️ Telah Diselesaikan
                        </div>

                      </h3>
                    </div>

                    <!-- Informasi Produksi -->
                    <div
                      class="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm text-gray-700 mb-4"
                    >
                      <FloatLabel class="w-full m-2"> 
                        <Dropdown
                          v-model="item.employee"
                          filter
                          :options="employeeStore.Employees"
                          optionLabel="name"
                          optionValue="id"
                          placeholder="Pilih Pegawai" 
                          :disabled="currentActiveId !== item.idprod || item.keterangan=='closed'"
                        />
                        <label for="employee">Employee</label>
                      </FloatLabel>
                      <FloatLabel class="w-full m-2">
                        <Calendar 
                         v-model="item.tanggal"
                         showIcon 
                         iconDisplay="input"
                          :disabled="currentActiveId !== item.idprod || item.keterangan=='closed'"/>
                        <label for="tanggal">Tanggal</label>
                      </FloatLabel>
                      <FloatLabel class="w-full m-2">
                        <label for="qty">Qty Total</label>
                        <InputText type="text" v-model="item.qty" variant="filled" readonly/>
                      </FloatLabel>
                      <FloatLabel class="w-full m-2">
                         <label for="qtysisa">Qty Sisa</label>
                        <InputText type="text" v-model="item.qtysisa" variant="filled" readonly/>
                      </FloatLabel>
                      <FloatLabel class="w-full m-2">
                        <label for="qty_done">Qty Sukses</label>
                        <InputText 
                        type="number" 
                        v-model="item.qty_done"  
                        variant="filled" 
                        :max="item.qtysisa" 
                        @input="validateQty(item)" 
                        :readonly="currentActiveId !== item.idprod || item.keterangan=='closed'"/>
                      </FloatLabel>
                      <FloatLabel class="w-full m-2">
                        <label for="qty_failed">Qty gagal</label>
                        <InputText
                          type="number"
                          v-model="item.qty_failed"
                          variant="filled"  
                          :max="item.qtysisa"
                          :readonly="currentActiveId !== item.idprod || item.keterangan=='closed'"
                          @input="validateQty(item)"
                        />
                      </FloatLabel>
                    </div>

                    <!-- Aksi Tombol -->
                    <div class="text-right">
                      <Button
                        v-if="payload.status !== 'closed'"
                        icon="pi pi-cog"
                        label="Proses Produksi"
                        class="p-button-sm p-button-primary"
                        @click="saveproductiondetail(item)"
                      />
                    </div>

                  </div>
                </div>
              </template>

              <template #empty>
                <div class="text-center text-gray-500 p-5">
                  Tidak ada data produksi tersedia.
                </div>
              </template>
            </DataView>
          </Fieldset>

          <div class="field mt-5">
            <FloatLabel>
              <label for="total">Total</label>
              <InputText type="text" v-model="payload.total" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="keterangan">Keterangan</label>
              <InputText type="text" v-model="payload.keterangan" variant="filled" />
            </FloatLabel>
          </div>

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button
              label="Save"
              icon="pi pi-check"
              text=""
              @click="saveproductionbarang"
            />
          </template>
        </Dialog>

        <ProduksiDeleteConfirm
          :visible="deleteProductionBarangDialog"
          header="Confirm"
          message="Are you sure you want to delete this production barang?"
          @hide="deleteProductionBarangDialog = false"
          @confirm="deleteProductionBarang"
        />

      </div>
    </div>
  </div>
</template>
