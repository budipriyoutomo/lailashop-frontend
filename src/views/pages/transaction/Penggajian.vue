<script setup>
import { FilterMatchMode } from "primevue/api";
import { ref, onMounted, onBeforeMount, computed, watch } from "vue";
import { useFinanceStore } from "@/stores/finance";
import { useToast } from "primevue/usetoast";
import { useEmployeeStore } from "@/stores/employee";
import { useBarangStore } from "@/stores/barang";
import InputNumber from "primevue/inputnumber";

import FinanceToolbar from "@/components/BaseToolbar.vue";
import FinanceDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import FinanceDataTable from "@/components/BaseDataTable.vue";

const selectedfinances = ref(null);
const loading = ref(true);
const financeDialog = ref(false);
const submitted = ref(false);
const deleteFinanceDialog = ref(false);
const editstatus = ref(false);
const financeStore = useFinanceStore();
const barangStore = useBarangStore();
const employeeStore = useEmployeeStore();
const toast = useToast();

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(value || 0);
}

function defaultValues() {
  return {
    referensi: "",
    tanggal: "",
    tipe: "pemasukan",
    kategori: "",
    keterangan: "",
    jumlah: 0,
    details: [],
  };
}

const payload = ref(defaultValues());
const barangfinance = ref([]);

watch(
  () => payload.value.kategori,
  async (newVal) => {
    if (newVal === "gaji" && (payload.value.details ?? []).length === 0) {
      payload.value.details.push({
        employee: "",
        barang_id: "",
        qty: 0,
        fee: 0,
        total: 0,
      });
    }
  }
);

function calculateDetail(index) {
  const item = payload.value.details[index];
  if (item.qty && item.fee) {
    item.total = item.qty * item.fee;
  } else {
    item.total = 0;
  }
}

watch(
  () => payload.value.details,
  () => {
    const details = payload.value.details ?? [];
    payload.value.jumlah = details.reduce((sum, item) => sum + (item.total || 0), 0);
  },
  { deep: true, immediate: true }
);

function addDetail() {
  payload.value.details.push({
    employee: payload.value.employee,
    barang_id: "",
    itemcode: "",
    barcode: "",
    qty: 0,
    fee: 0,
    total: 0,
  });
}

const onEmployeeChange = () => {
  payload.value.details.forEach((item) => {
    item.employee = payload.value.employee;
  });
};

function removeDetail(index) {
  payload.value.details.splice(index, 1);
}

const tipeOptions = [
  {
    label: "Pemasukan",
    value: "pemasukan",
    kategori: [
      { label: "Penjualan", value: "penjualan" },
      { label: "Lainnya", value: "lainnya" },
    ],
  },
  {
    label: "Pengeluaran",
    value: "pengeluaran",
    //"Distribusi", "Operasional", "Gaji", "Listrik"
    kategori: [
      { label: "Distribusi", value: "distribusi" },
      { label: "Operasional", value: "operasional" },
      { label: "Gaji", value: "gaji" },
      { label: "Listrik", value: "listrik" },
      { label: "Lainnya", value: "lainnya" },
    ],
  },
];

const kategoriOptions = computed(() => {
  const selectedTipe = tipeOptions.find((opt) => opt.value === payload.value.tipe);
  return selectedTipe ? selectedTipe.kategori : [];
});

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

    promises.push(financeStore.fetchFinance());

    if (barangStore.Barangs.length === 0) {
      promises.push(barangStore.fetchBarang());
    }

    if (employeeStore.Employees.length === 0) {
      promises.push(employeeStore.fetchEmployee());
    }

    await Promise.all(promises);

    barangfinance.value = barangStore.getBarangJenis([2]);
  } catch (error) {
    console.error("Fetch Error:", error);
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Gagal mengambil data keuangan",
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
});

const openNew = async () => {
  try {
    await financeStore.doGetFinanceNo();

    editstatus.value = false;
    Object.assign(payload, { ...defaultValues });

    if (financeStore.financeNo) {
      payload.value.referensi = financeStore.financeNo;
      financeDialog.value = true;
    }

    financeDialog.value = true;
  } catch (error) {
    console.log(error);
  }
};
const hideDialog = () => {
  financeDialog.value = false;
  submitted.value = false;
};
const savefinance = async () => {
  try {
    const finalpayload = { ...payload.value };

    if (payload.value.kategori === "gaji") {
      finalpayload.details = payload.value.details;
    }

    if (editstatus.value) {
      await financeStore.doUpdateFinance(finalpayload);
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Finance Berhasil di Update ",
        life: 3000,
      });
      payload.value = defaultValues();
    } else {
      await financeStore.doCreateFinance(finalpayload);
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Finance disimpan",
        life: 3000,
      });
      payload.value = defaultValues();
    }
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: financeStore.error,
      life: 4000,
    });
  }

  hideDialog();
  setTimeout(() => {
    financeStore.fetchFinance();
  }, 100);
};

const editFinance = (Finance) => {
  payload.value = {
    referensi: "",
    tanggal: "",
    tipe: "",
    kategori: "",
    keterangan: "",
    jumlah: 0,
    nofinance: "",
    employee: null,
    details: [],
  };

  const firstEmployee = Finance.details?.[0]?.employee_id ?? null;
  payload.value.employee = firstEmployee;

  Object.assign(payload.value, {
    ...Finance,
    details:
      Finance.details?.map((item) => ({
        employee: item.employee_id ?? firstEmployee,
        barang_id: item.barang_id,
        itemcode: item.itemcode ?? "",
        barcode: item.barcode ?? "",
        qty: item.qty,
        fee: item.fee,
        total: item.total,
      })) ?? [],
  });

  editstatus.value = true;
  financeDialog.value = true;
};

const confirmDeleteFinance = (Finance) => {
  deleteFinanceDialog.value = true;
  console.log("Confirm delete Finance:", Finance);

  payload.value = JSON.parse(JSON.stringify(Finance));
};

const deleteFinance = async () => {
  try {
    await financeStore.doDeleteFinance(payload.value.id);
    toast.add({
      severity: "success",
      summary: "Berhasil",
      detail: "Finance dihapus",
      life: 3000,
    });
    deleteFinanceDialog.value = false;
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: financeStore.error,
      life: 4000,
    });
  } finally {
    await financeStore.fetchFinance();
  }
};

const onBarangChange = async (index) => {
  const item = payload.value.details[index];
  const selectedBarang = barangStore.Barangs.find((b) => b.id === item.barang_id);
  if (selectedBarang) {
    item.itemcode = selectedBarang.itemcode;
    item.barcode = selectedBarang.barcode;
    item.fee = selectedBarang.fee;
  } else {
    item.itemcode = "";
    item.barcode = "";
    item.fee = "";
  }
};

function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editFinance(data);
  } else if (event === "delete") {
    confirmDeleteFinance(data);
  } 
}
 
const columns = [
  { field: "id", header: "ID", hidden: true },
  { field: "referensi", header: "No Referensi", sortable: true },
  { field: "tanggal", header: "Tanggal", sortable: true },
  { field: "tipe", header: "Tipe", sortable: true },
  { field: "kategori", header: "Kategori", sortable: true },
  { field: "jumlah", header: "Jumlah", sortable: true, slot:"jumlah"},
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
        <FinanceToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 
        <FinanceDataTable 
          :title="'Pengaturan Finance'"
          :value="financeStore.Finances"
          :columns="columns"
          :loading="loading"
          :filters="filters"
          :actions="actions" 
            @update:filters="val => filters = val"
            @action="handleAction"
        >
            <template #jumlah="{data}">
              {{ formatCurrency(data.jumlah) }}
            </template>
       </FinanceDataTable> 

        <Dialog
          :visible="financeDialog"
          header="Finance Details"
          :modal="true"
          class="p-fluid my-auto mx-5 w-full"
        >
          <Fieldset legend="Finance">
            <div class="field mt-5">
              <FloatLabel>
                <label for="referensi">No Referensi</label>
                <InputText
                  type="text"
                  v-model="payload.referensi"
                  readonly
                  variant="filled"
                />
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
                <Dropdown
                  v-model="payload.tipe"
                  :options="tipeOptions"
                  optionLabel="label"
                  optionValue="value"
                  placeholder="Select Tipe"
                />
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <label for="kategori">Kategori</label>
                <Dropdown
                  v-model="payload.kategori"
                  :options="kategoriOptions"
                  optionLabel="label"
                  optionValue="value"
                  placeholder="Select Tipe"
                  :disabled="!payload.tipe"
                />
              </FloatLabel>
            </div>

            <Fieldset
              v-if="payload.kategori === 'gaji'"
              legend="Gaji Detail"
              :toggleable="true"
            >
              <div class="card">
                <div class="card">
                  <FloatLabel class="w-full">
                    <Dropdown
                      v-model="payload.employee"
                      filter
                      :options="employeeStore.Employees"
                      optionLabel="name"
                      optionValue="id"
                      placeholder="Pilih Pegawai"
                      @change="onEmployeeChange"
                    />
                    <label for="employee">Pegawai</label>
                  </FloatLabel>
                </div>

                <div
                  v-for="(item, index) in payload.details"
                  :key="index"
                  class="p-2 border rounded mb-2 grid gap-2"
                >
                  
                  <FloatLabel class="w-full m-2">
                    <Dropdown
                      v-model="item.barang_id"
                      filter
                      :options="barangfinance"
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
                  <FloatLabel class="w-full m-2">
                    <label for="harga">Fee</label>
                    <InputNumber v-model="item.fee" placeholder="Fee" />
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
                  <Floatlabel class="w-full m-2">
                    <label for="total">Total</label>
                    <InputNumber v-model="item.total" placeholder="Total" :min="0" />
                  </Floatlabel>
                  <Button
                    class="m-2"
                    icon="pi pi-trash"
                    severity="danger"
                    @click="removeDetail(index)"
                  />
                </div>
              </div>

              <Button label="Tambah Detail " icon="pi pi-plus" @click="addDetail" />
            </Fieldset>

            <div class="field mt-5">
              <FloatLabel>
                <label for="jumlah">Jumlah</label>
                <InputNumber
                  v-model="payload.jumlah"
                  :readonly="payload.kategori === 'gaji'"
                  variant="filled"
                />
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <label for="keterangan">Keterangan</label>
                <Textarea
                  v-model="payload.keterangan"
                  autoResize
                  rows="5"
                  cols="30"
                  maxlength="255"
                  placeholder="Enter up to 255 characters"
                />
              </FloatLabel>
            </div>
          </Fieldset>

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" text="" @click="savefinance" />
          </template>
        </Dialog>
 
        <FinanceDeleteConfirm 
          :visible="deleteFinanceDialog" 
          @cancel="deleteFinanceDialog = false" 
          @confirm="deleteFinance" 
        />
      </div>
    </div>
  </div>
</template>
