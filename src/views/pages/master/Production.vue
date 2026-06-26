<script setup>
import { FilterMatchMode } from "primevue/api";
import { ref, onMounted, reactive, onBeforeMount } from "vue";
import { useProductionStore } from "@/stores/production";
import { useToast } from "primevue/usetoast";


import ProductionToolbar from "@/components/BaseToolbar.vue";
import ProductionDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import ProductionDataTable from "@/components/BaseDataTable.vue";

const selectedproductions = ref(null);
const loading = ref(true);
const productionDialog = ref(false);
const submitted = ref(false);
const deleteProductionDialog = ref(false);
const editstatus = ref(false);
const productionStore = useProductionStore();
const toast = useToast();
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

const defaultValues = {
  nama: "",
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
    await productionStore.fetchProduction();
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Gagal mengambil data production",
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
    productionDialog.value = true;
  } catch (error) {
    console.log(error);
  }
};
const hideDialog = () => {
  productionDialog.value = false;
  submitted.value = false;
};
const saveproduction = async () => {
  submitted.value = true;
  try {
    if (payload.nama.trim()) {
      if (editstatus.value) {
        await productionStore.doUpdateProduction(payload);
        toast.add({
          severity: "success",
          summary: "Berhasil",
          detail: "Production diupdate",
          life: 3000,
        });
      } else {
        await productionStore.doCreateProduction(payload);
        toast.add({
          severity: "success",
          summary: "Berhasil",
          detail: "Production dibuat",
          life: 3000,
        });
      }
      //await productionStore.fetchProduction()
      hideDialog();
    }
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: productionStore.error,
      life: 4000,
    });
  }
};

const editProduction = (Production) => {
  Object.assign(payload, Production);
  editstatus.value = true;
  productionDialog.value = true;
};

const confirmDeleteProduction = (Production) => {
  payload.value = { ...Production };
  deleteProductionDialog.value = true;
};

const deleteProduction = async () => {
  try {
    await productionStore.doDeleteProduction(payload.value.id);
    toast.add({
      severity: "success",
      summary: "Berhasil",
      detail: "Production dihapus",
      life: 3000,
    });
    deleteProductionDialog.value = false;
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: productionStore.error,
      life: 4000,
    });
  } finally {
    await productionStore.fetchProduction();
  }
};


function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editProduction(data);
  } else if (event === "delete") {
    confirmDeleteProduction(data);
  } 
}

const columns = [
  { field: "id", header: "ID"  }, 
  { field: "nama", header: "Nama", sortable: true }, 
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
        
        <ProductionToolbar 
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 

        <ProductionDataTable
            :title="'Pengaturan Produksi'"
            :value="productionStore.Productions"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            @update:filters="val => filters = val"
            @action="handleAction"
          >  
        </ProductionDataTable> 

        <Dialog
          :visible="productionDialog"
          header="Production Details"
          :modal="true"
          style="width: 500px"
          class="p-fluid"
        >
          <div class="field mt-5">
            <FloatLabel>
              <label for="nama">Production</label>
              <InputText type="text" v-model="payload.nama" variant="filled" />
            </FloatLabel>
          </div>

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" text="" @click="saveproduction" />
          </template>
        </Dialog>
        
        <ProductionDeleteConfirm 
          :visible="deleteProductionDialog" 
          @cancel="deleteProductionDialog = false" 
          @confirm="deleteProduction" 
        />

      </div>
    </div>
  </div>
</template>
