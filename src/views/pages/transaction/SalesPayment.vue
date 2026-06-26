<script setup>
import { FilterMatchMode } from "primevue/api";
import { ref, onMounted, onBeforeMount, watch } from "vue";
import { useSalesPaymentStore } from "@/stores/salespayment";
import { useCustomerStore } from "@/stores/customer";
import { useSalesStore } from "@/stores/sales";
import { useToast } from "primevue/usetoast";

import dayjs from "dayjs";


import SalesPaymentToolbar from "@/components/BaseToolbar.vue";
import SalesPaymentDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import SalesPaymentDataTable from "@/components/BaseDataTable.vue"; 

const selectedsalespayments = ref(null);
const loading = ref(true);
const salespaymentDialog = ref(false);
const submitted = ref(false);
const deleteSalesPaymentDialog = ref(false);
const editstatus = ref(false);
const salespaymentStore = useSalesPaymentStore();
const salesStore = useSalesStore();
const customerStore = useCustomerStore();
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
    customer_id: "",
    sales_id: "",
    tanggal: dayjs().format("YYYY-MM-DD"),
    outstanding: 0,
    jumlah: 0,
    typepayment: "cash",
    duedate: null,
    cost: 0,
    status: "draft", // bisa disesuaikan (draft/pending/done)
    bank: "",
    no_rekening: "",
    atas_nama: "",
    no_bukti: "",
    catatan: "",
    nosales: "",
    creditterm: 0,
  };
}

const payload = ref(defaultValues());

const paymentOptions = [
  { label: "Cash", value: "cash" },
  { label: "Transfer", value: "transfer" },
];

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
    await salespaymentStore.fetchSalesPayment();
    await salesStore.fetchSales();
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Gagal mengambil data pembayaran penjualan",
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
});
watch(
  () => payload.value.jumlah,
  (jumlah) => {
    if (jumlah > payload.value.outstanding) {
      payload.value.jumlah = payload.value.outstanding;
    }
  }
);

const customerOnChange = async (event) => {
  const selectedCustomer = event.value;
  if (selectedCustomer) {
    await salesStore.fetchSalesbyPayment(selectedCustomer);
  } else {
    payload.value.supplier_id = "";
    payload.value.nosales = null;
  }
};

const noSalesOnChange = async (event) => {
  console.log(salesStore.Saless);
  const selectedSales = salesStore.SalesPayments.find((p) => p.nosales === event.value);

  if (selectedSales) {
    payload.value.sales_id = selectedSales.id;
    payload.value.creditterm = selectedSales.creditterm;
    payload.value.duedate = selectedSales.duedate;
    payload.value.outstanding = selectedSales.outstanding;
  } else {
    payload.value.purchase_id = "";
    payload.value.creditterm = 0;
    payload.value.duedate = "";
    payload.value.outstanding = 0;
  }
};

/*
watch(
  () => payload.value.customer_id,
  async (newCustomerId) => {
    if (newCustomerId) {
      await salesStore.fetchSalesbyPayment(newCustomerId);
    }
  }
);


watch(
  () => payload.value.nosales,
  (nosales) => {
    const selected = salesStore.SalesPayments.find((p) => p.nosales === nosales);
    if (selected) {
      payload.value.sales_id = selected.id;
      payload.value.creditterm = selected.creditterm;
      payload.value.duedate = selected.duedate;
      payload.value.outstanding = selected.outstanding;
    } else {
      payload.value.sales_id = "";
      payload.value.creditterm = 0;
      payload.value.duedate = "";
      payload.value.outstanding = 0;
    }
  }
);
*/

const openNew = async () => {
  try {
    editstatus.value = false;
    Object.assign(payload, { ...defaultValues });
    await customerStore.fetchCustomer();
    salespaymentDialog.value = true;
  } catch (error) {
    console.log(error);
  }
};
const hideDialog = () => {
  salespaymentDialog.value = false;
  submitted.value = false;
};
const savesalespayment = async () => {
  try {
    if (editstatus.value) {
      await salespaymentStore.doUpdateSalesPayment(payload.value);
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Pembayaran diupdate",
        life: 3000,
      });
      payload.value = defaultValues();
    } else {
      await salespaymentStore.doCreateSalesPayment(payload.value);
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Pembayaran disimpan",
        life: 3000,
      });
      payload.value = defaultValues();
    }
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: salespaymentStore.error,
      life: 4000,
    });
  }
  hideDialog();
  setTimeout(() => {
    salespaymentStore.fetchSalesPayment();
  }, 100);
};

const editSalesPayment = (SalesPayment) => {
  Object.assign(payload.value, {
    ...SalesPayment,
    supplier_id: SalesPayment.sales?.customer_id?.id || null,
  });

  editstatus.value = true;
  salespaymentDialog.value = true;
};

const confirmDeleteSalesPayment = (SalesPayment) => {
  payload.value = { ...SalesPayment };
  deleteSalesPaymentDialog.value = true;
};

const deleteSalesPayment = async () => {
  try {
    await salespaymentStore.doDeleteSalesPayment(payload.value.id);
    toast.add({
      severity: "success",
      summary: "Berhasil",
      detail: "Pembayaran dihapus",
      life: 3000,
    });
    deleteSalesPaymentDialog.value = false;
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: salespaymentStore.error,
      life: 4000,
    });
    deleteSalesPaymentDialog.value = false;
  } finally {
    await salespaymentStore.fetchSalesPayment();
  }
};


function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editSalesPayment(data);
  } else if (event === "delete") {
    confirmDeleteSalesPayment(data);
  }  
}
 
const columns = [
  { field: "id", header: "ID", hidden: true }, 
  { field: "sales", header: "Customer" , slot:"customer" },
  { field: "nosales", header: "No Sales" , style: "white-space: nowrap" , slot:"nosales" },
  { field: "tanggal", header: "Tanggal" , style: "white-space: nowrap", slot:"tanggal" },
  { field: "outstanding", header: "Outstanding", slot:"outstanding" },
  { field: "jumlah", header: "Total" , slot:"total" },
  { field: "typepayment", header: "Type Payment" },
  { field: "duedate", header: "Due Date" },
  { field: "cost", header: "Cost" , slot:"cost" },
  { field: "status", header: "Status" },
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
 
        <SalesPaymentToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        />
           
          <SalesPaymentDataTable
            title="Pengaturan Pembayaran Penjualan"
            :value="salespaymentStore.SalesPayments"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            @action="handleAction"
            @update:filters="val => filters = val"
          >
            <!-- Custom column slots -->
            <template #customer="{ data }">
              {{ data.sales.customer_id?.nama }}
            </template>

            <template #nosales="{ data }">
              {{ data.sales.nosales }}
            </template>

            <template #tanggal="{ data }">
              {{ dayjs(data.tanggal).format("YYYY-MM-DD") }}
            </template>

            <template #outstanding="{ data }">
              {{ formatCurrency(data.outstanding) }}
            </template>
  
            <template #total="{ data }">
              {{ formatCurrency(data.jumlah) }}
            </template>
            <template #cost="{ data }">
              {{ formatCurrency(data.cost) }}
            </template>
          </SalesPaymentDataTable> 
           

        <Dialog
          :visible="salespaymentDialog"
          header="SalesPayment Details"
          :modal="true"
          class="p-fluid my-auto mx-5 w-full"
        >
          <Fieldset legend="SalesPayment" :toggleable="true">
            <div class="field mt-5">
              <FloatLabel>
                <Dropdown
                  v-model="payload.customer_id"
                  filter
                  inputId="customer_id"
                  :options="customerStore.Customers"
                  optionValue="id"
                  optionLabel="nama"
                  placeholder="Select a Customer"
                  class="w-full"
                  :disabled="editstatus"
                  @change="customerOnChange"
                />
                <label for="customer">Customer</label>
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <Calendar v-model="payload.tanggal" date-format="yy-mm-dd" />
                <label for="tanggal">Tanggal</label>
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <InputText
                  v-if="editstatus"
                  type="text"
                  v-model="payload.nosales"
                  :readonly="true"
                  variant="filled"
                />
                <Dropdown
                  v-else
                  v-model="payload.nosales"
                  filter
                  inputId="nosales"
                  :options="salesStore.SalesPayments"
                  optionValue="nosales"
                  optionLabel="nosales"
                  placeholder="Select a Sales Data"
                  class="w-full"
                  @change="noSalesOnChange"
                />
                <label for="nosales">Sales</label>
              </FloatLabel>
            </div>

            <div class="field mt-5">
              <FloatLabel>
                <label for="creditterm">Credit Term</label>
                <InputText
                  type="text"
                  v-model="payload.creditterm"
                  :readonly="true"
                  variant="filled"
                />
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <label for="duedate">Due Date</label>
                <InputText
                  type="text"
                  v-model="payload.duedate"
                  :readonly="true"
                  variant="filled"
                />
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <label for="outstanding">Outstanding</label>
                <InputNumber
                  v-model="payload.outstanding"
                  :readonly="true"
                  variant="filled"
                />
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <label for="jumlah">Jumlah</label>
                <InputNumber v-model="payload.jumlah" variant="filled" />
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <Dropdown
                  v-model="payload.typepayment"
                  inputId="typepayment"
                  :options="paymentOptions"
                  optionValue="value"
                  optionLabel="label"
                  placeholder="Select a Type Payment"
                  class="w-full"
                />
                <label for="typepayment">Type Payment</label>
              </FloatLabel>
            </div>
            <div class="field mt-5" v-if="payload.typepayment === 'transfer'">
              <FloatLabel>
                <label for="bank">Bank</label>
                <InputText type="text" v-model="payload.bank" variant="filled" />
              </FloatLabel>
            </div>
            <div class="field mt-5" v-if="payload.typepayment === 'transfer'">
              <FloatLabel>
                <label for="norekening">No Rekening</label>
                <InputText type="text" v-model="payload.no_rekening" variant="filled" />
              </FloatLabel>
            </div>
            <div class="field mt-5" v-if="payload.typepayment === 'transfer'">
              <FloatLabel>
                <label for="atasnama">Atas Nama</label>
                <InputText type="text" v-model="payload.atas_nama" variant="filled" />
              </FloatLabel>
            </div>
            <div class="field mt-5" v-if="payload.typepayment === 'transfer'">
              <FloatLabel>
                <label for="nobukti">No Bukti</label>
                <InputText type="text" v-model="payload.no_bukti" variant="filled" />
              </FloatLabel>
            </div>
            <div class="field mt-5" v-if="payload.typepayment === 'transfer'">
              <FloatLabel>
                <label for="catatan">Catatan</label>
                <InputText type="text" v-model="payload.catatan" variant="filled" />
              </FloatLabel>
            </div>

            <div class="field mt-5">
              <FloatLabel>
                <label for="cost">Cost</label>
                <InputNumber v-model="payload.cost" variant="filled" />
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <label for="status">Status</label>
                <InputText type="text" v-model="payload.status" variant="filled" />
              </FloatLabel>
            </div>
          </Fieldset>

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button label="Save" icon="pi pi-check" text="" @click="savesalespayment" />
          </template>
        </Dialog>
 
        <SalesPaymentDeleteConfirm 
          :visible="deleteSalesPaymentDialog" 
          @cancel="deleteSalesPaymentDialog = false" 
          @confirm="deleteSalesPayment" 
        />
      </div>
    </div>
  </div>
</template>
