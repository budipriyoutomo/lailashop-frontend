<script setup>
import { FilterMatchMode } from "primevue/api";
import { ref, onMounted, onBeforeMount} from "vue";
import { usePurchasePaymentStore } from "@/stores/purchasepayment";
import { useSupplierStore } from "@/stores/supplier";
import { usePurchaseStore } from "@/stores/purchase";
import { useToast } from "primevue/usetoast";
import dayjs from "dayjs";


import PurchasePaymentToolbar from "@/components/BaseToolbar.vue";
import PurchasePaymentDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import PurchasePaymentDataTable from "@/components/BaseDataTable.vue";


const selectedpurchasepayments = ref(null);
const loading = ref(true);
const purchasepaymentDialog = ref(false);
const submitted = ref(false);
const deletePurchasePaymentDialog = ref(false);
const editstatus = ref(false);
const purchasepaymentStore = usePurchasePaymentStore();
const purchaseStore = usePurchaseStore();
const supplierStore = useSupplierStore();
const toast = useToast();

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

function defaultValues() {
  return {
    supplier_id: "",
    purchase_id: "",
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
    nopurchase: "",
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
    await purchasepaymentStore.fetchPurchasePayment();
    await supplierStore.fetchSupplier();
    await purchaseStore.fetchPurchasebyPayment();
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Gagal mengambil data pembayaran pembelian",
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
});
/*
watch(
  () => payload.value.supplier_id,
  async (newSupplierId) => {
    if (newSupplierId) {
      console.log("Fetching purchase payments for supplier ID:", newSupplierId);

      await purchaseStore.fetchPurchasebyPayment(newSupplierId);
      if (editstatus.value) {
        //payload.value.nopurchase = null; // reset jika sebelumnya ada
      } else {
        payload.value.nopurchase = null; // reset jika sebelumnya ada
      }
    }
  }
);
*/
const supplierOnChange = async (event) => {
  const selectedSupplier = event.value;
  if (selectedSupplier) {
    console.log(payload.value);

    await purchaseStore.fetchPurchasebyPayment(selectedSupplier);
  } else {
    payload.value.supplier_id = "";
    payload.value.nopurchase = null;
  }
};

const noPurchaseOnChange = async (event) => {
  const selectedPurchase = purchaseStore.PurchasePayments.find(
    (p) => p.nopurchase === event.value
  );

  if (selectedPurchase) {
    payload.value.purchase_id = selectedPurchase.id;
    payload.value.creditterm = selectedPurchase.creditterm;
    payload.value.duedate = selectedPurchase.duedate;
    payload.value.outstanding = selectedPurchase.outstanding;
  } else {
    payload.value.purchase_id = "";
    payload.value.creditterm = 0;
    payload.value.duedate = "";
    payload.value.outstanding = 0;
  }
};
/*
watch(
  () => payload.value.nopurchase,
  (nopurchase) => {
    const selected = purchaseStore.PurchasePayments.find(
      (p) => p.nopurchase === nopurchase
    );
    if (selected) {
      payload.value.purchase_id = selected.id;
      payload.value.creditterm = selected.creditterm;
      payload.value.duedate = selected.duedate;
      payload.value.outstanding = selected.outstanding;
    } else {
      payload.value.purchase_id = "";
      payload.value.creditterm = 0;
      payload.value.duedate = "";
      payload.value.outstanding = 0;
    }
  }
);*/

const openNew = async () => {
  try {
    editstatus.value = false;
    Object.assign(payload, { ...defaultValues });

    purchasepaymentDialog.value = true;
  } catch (error) {
    console.log(error);
  }
};
const hideDialog = () => {
  purchasepaymentDialog.value = false;
  submitted.value = false;
};
const savepurchasepayment = async () => {
  try {
    if (editstatus.value) {
      await purchasepaymentStore.doUpdatePurchasePayment(payload.value);
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Pembayaran diupdate",
        life: 3000,
      });
      payload.value = defaultValues();
    } else {
      await purchasepaymentStore.doCreatePurchasePayment(payload.value);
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
      detail: purchasepaymentStore.error,
      life: 4000,
    });
  }
  hideDialog();
  setTimeout(() => {
    purchasepaymentStore.fetchPurchasePayment();
  }, 100);
};

const editPurchasePayment = (PurchasePayment) => {
  Object.assign(payload.value, {
    ...PurchasePayment,
    purchase_id: PurchasePayment.purchase_id?.id || null,
    supplier_id: PurchasePayment.purchase_id?.supplier_id?.id || null,
    nopurchase: PurchasePayment.purchase_id?.nopurchase || null,
    duedate: PurchasePayment.purchase_id?.duedate || null,
    creditterm: PurchasePayment.purchase_id?.creditterm || 0,
  });

  console.log("Payload:", payload.value);

  editstatus.value = true;
  purchasepaymentDialog.value = true;
};

const confirmDeletePurchasePayment = (PurchasePayment) => {
  payload.value = { ...PurchasePayment };
  deletePurchasePaymentDialog.value = true;
};

const deletePurchasePayment = async () => {
  try {
    await purchasepaymentStore.doDeletePurchasePayment(payload.value.id);
    deletePurchasePaymentDialog.value = false;
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: purchasepaymentStore.error,
      life: 4000,
    });
    deletePurchasePaymentDialog.value = false;
  } finally {
    await purchasepaymentStore.fetchPurchasePayment();
  }
};


function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editPurchasePayment(data);
  } else if (event === "delete") {
    confirmDeletePurchasePayment(data);
  } 
}
 
  

const columns = [
  { field: "id", header: "ID", hidden: true }, 
  { field: "supplier_id", header: "Supplier" , slot: "supplier"  },  
  { field: "nopurchase", header: "No Purchase"   },  
  { field: "tanggal", header: "Tanggal" , slot: "tanggal"  },  
  { field: "outstanding", header: "Outstanding" , slot: "outstanding"  },  
  { field: "jumlah", header: "Total" , slot: "total"  },  
  { field: "typepayment", header: "Type Payment" },  
  { field: "duedate", header: "Due Date" },  
  { field: "cost", header: "Cost" },  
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
        <PurchasePaymentToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        /> 

        
        <PurchasePaymentDataTable 
          :title="'Pengaturan Pembayaran Pembelian'"
          :value="purchasepaymentStore.PurchasePayments"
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
        <template #outstanding="{data}">
              {{ data.outstanding.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' }) }}
        </template>
        <template #total="{data}">
              {{ data.total.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' }) }}
        </template>
       </PurchasePaymentDataTable> 
  
        <Dialog
          :visible="purchasepaymentDialog"
          header="PurchasePayment Details"
          :modal="true"
          class="p-fluid my-auto mx-5 w-full"
        >
          <Fieldset legend="PurchasePayment" :toggleable="true">
            <div class="field mt-5">
              <FloatLabel>
                <Dropdown
                  v-model="payload.supplier_id"
                  filter
                  inputId="supplier_id"
                  :options="supplierStore.Suppliers"
                  optionValue="id"
                  optionLabel="nama"
                  placeholder="Select a Supplier"
                  class="w-full"
                  @change="supplierOnChange"
                  :disabled="editstatus"
                />
                <label for="supplier">Supplier</label>
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <InputText
                  v-if="editstatus"
                  type="text"
                  v-model="payload.nopurchase"
                  :readonly="true"
                  variant="filled"
                />
                <Dropdown
                  v-else
                  v-model="payload.nopurchase"
                  filter
                  inputId="nopurchase"
                  :options="purchaseStore.PurchasePayments"
                  optionValue="nopurchase"
                  optionLabel="nopurchase"
                  placeholder="Select a Purchase Data"
                  class="w-full"
                  @change="noPurchaseOnChange"
                />
                <label for="nopurchase">Purchase</label>
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <Calendar v-model="payload.tanggal" date-format="yy-dd-mm" />
                <label for="tanggal">Tanggal</label>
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
            <Button
              label="Save"
              icon="pi pi-check"
              text=""
              :loading="saving"
              @click="savepurchasepayment"
            />
          </template>
        </Dialog>

        <PurchasePaymentDeleteConfirm 
          :visible="deletePurchasePaymentDialog" 
          @cancel="deletePurchasePaymentDialog = false" 
          @confirm="deletePurchasePayment" 
        />
      </div>
    </div>
  </div>
</template>
