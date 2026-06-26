<script setup>
import { FilterMatchMode } from "primevue/api";
import { ref, onMounted, reactive, onBeforeMount } from "vue";
import { useProductionBarangStore } from "@/stores/productionbarang";
import { useProductionStore } from "@/stores/production";
import { useModelStore } from "@/stores/model";
import { useToast } from "primevue/usetoast";
import { ProductionService } from "@/service/ProductionService";


import ProductionBarangToolbar from "@/components/BaseToolbar.vue";
import ProductionBarangDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import ProductionBarangDataTable from "@/components/BaseDataTable.vue";

const selectedproductionbarangs = ref(null);
const loading = ref(true);
const productionbarangDialog = ref(false);
const pregenDialog = ref(false);
const submitted = ref(false);
const deleteProductionBarangDialog = ref(false);
const editstatus = ref(false);
const productionbarangStore = useProductionBarangStore();
const productionStore = useProductionStore();
const modelStore = useModelStore();
const toast = useToast();


const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const productionserviceoption = ref(ProductionService.getProductionsData());

const defaultValues = {
  productionservice: "",
  production_id: "",
  model_id: "",
  fee: 0,
  sort_number: 0,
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

     if (productionbarangStore.ProductionBarangs.length === 0) {
      promises.push(productionbarangStore.fetchProductionBarang());
    }
    if (modelStore.Models.length === 0) {
      promises.push(modelStore.fetchModel());
    }

    if (productionStore.Productions.length === 0) {
      promises.push(productionStore.fetchProduction());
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
    editstatus.value = false;
    Object.assign(payload, { ...defaultValues });
    productionbarangDialog.value = true;
  } catch (error) {
    console.log(error);
  }
};

const regenerate = async () => {
  try {
    pregenDialog.value = true;
  } catch (error) {
    console.log(error);
  }
};


const hideDialog = () => {
  productionbarangDialog.value = false;
  pregenDialog.value = false;
  submitted.value = false;
};

const pregenproductionbarang = async () => {
  submitted.value = true;
  try {
      await productionbarangStore.doPregenProductionBarang(payload);  
      
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Production Barang di-generate ulang",
        life: 3000,
      });
    
    await productionbarangStore.fetchProductionBarang();
    hideDialog();
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: productionbarangStore.error,
      life: 4000,
    });
  }
};

const saveproductionbarang = async () => {
  submitted.value = true;
  try {
    if (editstatus.value) {
      await productionbarangStore.doUpdateProductionBarang(payload);
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Production Barang diupdate",
        life: 3000,
      });
    } else {
      await productionbarangStore.doCreateProductionBarang(payload);  
      
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Production Barang dibuat",
        life: 3000,
      });
    }
    await productionbarangStore.fetchProductionBarang();
    hideDialog();
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: productionbarangStore.error,
      life: 4000,
    });
  }
};

const editProductionBarang = (ProductionBarang) => {
  
  payload.production_id = ProductionBarang.production_id?.id;
  payload.model_id = ProductionBarang.model_id?.id;
  payload.productionservice = String(ProductionBarang.productionservice);
  payload.fee = ProductionBarang.fee;
  payload.sort_number = ProductionBarang.sort_number;
  editstatus.value = true;
  productionbarangDialog.value = true;
};

const confirmDeleteProductionBarang = (ProductionBarang) => {
  payload.value = { ...ProductionBarang };
  payload.value.production_id = ProductionBarang.production_id?.id;
  payload.value.model_id= ProductionBarang.model_id?.id;
  console.log(payload.value);
  
  deleteProductionBarangDialog.value = true;
};

const deleteProductionBarang = async () => {
  try {
    console.log("Deleting Production Barang", payload.value);
    await productionbarangStore.doDeleteProductionBarang(payload.value);
    toast.add({
      severity: "success",
      summary: "Berhasil",
      detail: "Production Barang dihapus",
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
    await productionbarangStore.fetchProductionBarang();
  }
};


function handleToolbarAction(action) {
  if (action === "new") openNew()
  if (action === "regenerate") regenerate()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editProductionBarang(data);
  } else if (event === "delete") {
    confirmDeleteProductionBarang(data);
  }  
}
  const columns = [
  {
    field: "productionservice",
    header: "Service Produksi",
    sortable: true,
    slot: "productionservice",
  },
  {
    field: "production_id",
    header: "Produksi",
    sortable: true,
    slot: "production_id",
  },
  {
    field: "model_id",
    header: "Model",
    sortable: true,
    slot: "model_id",
  },
  { field: "sort_number", header: "Sort Number", sortable: true },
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
        
        <ProductionBarangToolbar 
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
            { key: 'regenerate', label: 'Regenerate', icon: 'pi pi-cog', severity: 'warning', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 

        <ProductionBarangDataTable
            :title="'Pengaturan Production Barang'"
            :value="productionbarangStore.ProductionBarangs"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            @update:filters="val => filters.value = val"
            @action="handleAction"
        >  

              <!-- slot productionservice -->
          <template #productionservice="{ data }">
            {{
              productionserviceoption.find(
                (opt) => String(opt.id) === String(data.productionservice)
              )?.name || "-"
            }}
          </template>

          <!-- slot production_id -->
          <template #production_id="{ data }">
            {{ data.production_id?.nama || "-" }}
          </template>

          <!-- slot model_id -->
          <template #model_id="{ data }">
            {{ data.model_id?.nama || "-" }}
          </template>


         </ProductionBarangDataTable>  

        <Dialog
          :visible="productionbarangDialog"
          header="Production Barang Details"
          :modal="true"
          style="width: 500px"
          class="p-fluid"
        >
          <div class="field mt-5">
            <FloatLabel> 
              <Dropdown
                v-model="payload.productionservice"
                :options="productionserviceoption"
                optionValue="id"
                optionLabel="name"
                placeholder="Select a Model"
                class="w-full"
                :disabled="editstatus"
              /> 
              <label for="productionbarang_id">Production Service</label>
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <Dropdown
                v-model="payload.production_id"
                inputId="production_id"
                :options="productionStore.Productions"
                optionValue="id"
                optionLabel="nama"
                placeholder="Select a Model"
                class="w-full"
                :disabled="editstatus"
              />
              <label for="production_id">Production</label>
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <Dropdown
                v-model="payload.model_id"
                inputId="model_id"
                :options="modelStore.Models"
                optionValue="id"
                optionLabel="nama"
                placeholder="Select a Model"
                class="w-full"
                :disabled="editstatus"
              />
              <label for="model_id">Model</label>
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="sort_number">Sort Number</label>
              <InputText type="text" v-model="payload.sort_number" variant="filled" />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="fee">Fee</label>
              <InputText type="text" v-model="payload.fee" variant="filled" />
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

        <Dialog
          :visible="pregenDialog"
          header="Generate Ulang Production Barang"
          :modal="true"
          style="width: 500px"
          class="p-fluid"
        >
          <div class="field mt-5">
            <FloatLabel> 
              <Dropdown
                v-model="payload.productionservice"
                :options="productionserviceoption"
                optionValue="id"
                optionLabel="name"
                placeholder="Select a Model"
                class="w-full"
                :disabled="editstatus"
              /> 
              <label for="productionbarang_id">Production Service</label>
            </FloatLabel>
          </div> 
          <div class="field mt-5">
            <FloatLabel>
              <Dropdown
                v-model="payload.model_id"
                inputId="model_id"
                :options="modelStore.Models"
                optionValue="id"
                optionLabel="nama"
                placeholder="Select a Model"
                class="w-full"
                :disabled="editstatus"
              />
              <label for="model_id">Model</label>
            </FloatLabel>
          </div> 

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button
              label="Re-Generate"
              icon="pi pi-cog"
              text=""
              @click="pregenproductionbarang"
            />
          </template>
        </Dialog>
        
        
        <ProductionBarangDeleteConfirm 
          :visible="deleteProductionBarangDialog" 
          @cancel="deleteProductionBarangDialog = false" 
          @confirm="deleteProductionBarang" 
        />
      </div>
    </div>
  </div>
</template>
