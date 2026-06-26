<script setup>
import { FilterMatchMode } from "primevue/api";
import { ref, onMounted, onBeforeMount, watch, onBeforeUnmount } from "vue";
import { useSalesStore } from "@/stores/sales";
import { useBarangStore } from "@/stores/barang";
import { useCustomerStore } from "@/stores/customer";
import { usePaketBarangStore } from "@/stores/paketbarang";
import { useToast } from "primevue/usetoast";
import dayjs from "dayjs";

import SalesToolbar from "@/components/BaseToolbar.vue";
import SalesDeleteConfirm from "@/components/BaseDeleteConfirm.vue";
import SalesDataTable from "@/components/BaseDataTable.vue"; 



const selectedsaless = ref(null);
const loading = ref(true);
const salesDialog = ref(false);
const submitted = ref(false);
const deleteSalesDialog = ref(false);
const editstatus = ref(false);
const salesStore = useSalesStore();
const customerStore = useCustomerStore();
const barangStore = useBarangStore();
const paketBarangStore = usePaketBarangStore();
const toast = useToast();

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

const isMobile = ref(window.innerWidth < 768)
function handleResize() {
  isMobile.value = window.innerWidth < 768
}

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(value || 0);
}

function defaultDetail() {
  return {
    is_paket: false,
    paket_id: "",
    hargapaket: 0,
    qtypaket: 0,

    barang_id: "",
    qty: 0,
    itemcode: "",
    barcode: "",
    harga: 0,
    disc: 0,
    discvalue: 0,
    tax: 0,
    subtotal: 0,
    barangs: [],
  };
}

function defaultValues() {
  return {
    customer_id: "",
    nosales: salesStore.salesNo,
    tanggal: dayjs().format("YYYY-MM-DD"),
    subtotal: 0,
    disc: 0,
    tax: 0,
    total: 0,
    typepayment: "cash",
    creditterm: 0,
    duedate: null,
    cost: 0,
    status: "draft", // bisa disesuaikan (draft/pending/done)
    keterangan: "",
    details: [defaultDetail()],
  };
}

const payload = ref(defaultValues());

function addDetail() {
  payload.value.details.push(defaultDetail());
}

function removeDetail(index) {
  payload.value.details.splice(index, 1);
  calculateSummary();
}

const paymentOptions = [
  { label: "Cash", value: "cash" },
  { label: "Credit", value: "credit" },
];

const initFilters = () => {
  filters.value = {
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  };
};

onBeforeMount(() => {
  initFilters();
});

onBeforeUnmount(()=> {
   window.removeEventListener("resize", handleResize)
})
onMounted(async () => {
  try {
    const promises = [];

    promises.push(salesStore.fetchSales());

    if (customerStore.Customers.length === 0)
      promises.push(customerStore.fetchCustomer());
    if (barangStore.Barangs.length === 0)
      promises.push(barangStore.fetchBarangbyJenis("1"));
    if (paketBarangStore.Paket.length === 0) promises.push(paketBarangStore.fetchPaket());

    await Promise.all(promises);
    window.addEventListener("resize", handleResize)
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Gagal mengambil data penjualan",
      life: 3000,
    });
    console.error("Error fetching data:", error);
  } finally {
    loading.value = false;
  }
});

const openNew = async () => {
  try {
    await salesStore.doGetSalesNo();
    editstatus.value = false;
    //Object.assign(payload, { ...defaultValues })
    payload.value = defaultValues();
    payload.value.nosales = salesStore.salesNo;
    salesDialog.value = true;

    // Panggil data jika belum tersedia
    if (customerStore.Customers.length === 0) await customerStore.fetchCustomer();
    if (barangStore.Barangs.length === 0) await barangStore.fetchBarangbyJenis("1");
    if (paketBarangStore.Paket.length === 0) await paketBarangStore.fetchPaket();
  } catch (error) {
    console.log(error);
  }
};
const hideDialog = () => {
  salesDialog.value = false;
  submitted.value = false;
};
const savesales = async () => {
  submitted.value = true;
  try {
    if (editstatus.value) {
      await salesStore.doUpdateSales(payload.value);
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Penjualan diupdate",
        life: 3000,
      });
      payload.value = defaultValues();
    } else {
      await salesStore.doCreateSales(payload.value);
      toast.add({
        severity: "success",
        summary: "Berhasil",
        detail: "Penjualan disimpan",
        life: 3000,
      });
      payload.value = defaultValues();
    }
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: salesStore.error,
      life: 4000,
    });
  }
  hideDialog();

  setTimeout(() => {
    salesStore.fetchSales();
  }, 100);
};
const printSales = async (Sales) => {
  await salesStore.doPrintSales(Sales.id);
};
const editSales = (Sales) => {
  Object.assign(payload.value, Sales);
  if (typeof payload.value.customer_id === "object") {
    payload.value.customer_id = payload.value.customer_id.id;
  }

  // details: map barang_id jadi ID

  payload.value.details = payload.value.details.map((detail) => ({
    ...detail,
    barang_id:
      typeof detail.barang_id === "object" ? detail.barang_id?.id : detail.barang_id,
    paket_id: typeof detail.paket_id === "object" ? detail.paket_id?.id : detail.paket_id,
  }));

  editstatus.value = true;
  salesDialog.value = true;
};

const confirmDeleteSales = (Sales) => {
  payload.value = { ...Sales };
  deleteSalesDialog.value = true;
};

const deleteSales = async () => {
  try {
    await salesStore.doDeleteSales(payload.value.id);
    toast.add({
      severity: "success",
      summary: "Berhasil",
      detail: "Penjualan dihapus",
      life: 3000,
    });
    deleteSalesDialog.value = false;
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Gagal",
      detail: salesStore.error,
      life: 4000,
    });
  } finally {
    setTimeout(() => {
      salesStore.fetchSales();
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

const onPaketChange = async (index) => {
  const item = payload.value.details[index];
  const selectedPaket = paketBarangStore.Paket.find((p) => p.id === item.paket_id);
  if (selectedPaket) {
    item.hargapaket = selectedPaket.harga_jual;
    item.barangs = selectedPaket.details || [];
    console.log(item.barangs);
    item.qty = 1;
    calculateDetail(index);
  } else {
    item.hargapaket = 0;
    item.barangs = [];
  }
};

function calculateDetail(index) {
  const item = payload.value.details[index];
  if (!item.is_paket) {
    const hargaSetelahDiskon =
      item.harga - item.harga * (item.disc / 100) - item.discvalue;
    const hargaDenganPajak = hargaSetelahDiskon + hargaSetelahDiskon * (item.tax / 100);
    item.subtotal = Math.round(item.qty * hargaDenganPajak);
  } else {
    const hargaSetelahDiskon =
      item.hargapaket - item.hargapaket * (item.disc / 100) - item.discvalue;
    const hargaDenganPajak = hargaSetelahDiskon + hargaSetelahDiskon * (item.tax / 100);
    item.subtotal = Math.round(item.qtypaket * hargaDenganPajak);
  }
  calculateSummary();
}

function calculateSummary() {
  const details = payload.value.details;

  payload.value.subtotal = details.reduce((sum, item) => sum + (item.subtotal || 0), 0);
  const subtotalAfterDisc = payload.value.subtotal - (payload.value.disc || 0);
  payload.value.total = Math.round(subtotalAfterDisc + (payload.value.tax || 0) + Number(payload.value.cost || 0));
}

const isPaketChange = async (index) => {
  const item = payload.value.details[index];
  item.value = {};
};

watch(
  [
    () => payload.value.tanggal,
    () => payload.value.creditterm,
    () => payload.value.typepayment,
  ],
  ([tanggal, creditterm, typepayment]) => {
    if (typepayment === "credit" && tanggal && !isNaN(creditterm)) {
      payload.value.duedate = dayjs(tanggal)
        .add(Number(creditterm), "day")
        .format("YYYY-MM-DD");
    } else {
      payload.value.duedate = "";
    }
  }
);


function handleToolbarAction(action) {
  if (action === "new") openNew()  
}

function handleAction({ event, data }) {
  if (event === "edit") {
    editSales(data);
  } else if (event === "delete") {
    confirmDeleteSales(data);
  } else if (event === "print") {
    printSales(data);
  }
}

const columns = [
  { field: "id", header: "ID", hidden: true },
  { field: "customer_id", header: "Customer", sortable: true, slot: "customer"},
  { field: "nosales", header: "No Sales", sortable: true , style: "white-space: nowrap"},
  { field: "tanggal", header: "Tanggal", sortable: true, slot: "tanggal" , style: "white-space: nowrap"},
  { field: "subtotal", header: "Subtotal", sortable: true, slot: "subtotal" },
  { field: "disc", header: "Disc", sortable: true, slot: "disc"},
  { field: "tax", header: "Tax", sortable: true, slot: "tax" },
  { field: "total", header: "Total", sortable: true, slot: "total"},
  { field: "typepayment", header: "Type Payment", sortable: true },
  { field: "duedate", header: "Due Date", sortable: true },
  { field: "cost", header: "Cost", sortable: true },
  { field: "status", header: "Status", sortable: true },
  { field: "keterangan", header: "Keterangan", sortable: true },
]

const actions = [
  { icon: "pi pi-pencil", severity: "secondary", event: "edit" },
  { icon: "pi pi-trash", severity: "danger", event: "delete" },
  { icon: "pi pi-print", severity: "info", event: "print" },
]

</script>

<template>
  <div class="grid">
    <div class="col-12">
      <div class="card text-center"> 
 
        <SalesToolbar
         :buttons="[
            { key: 'new', label: 'New', icon: 'pi pi-plus', severity: 'success', position: 'start' },
           ]"
        @action="handleToolbarAction" 
        />
                 
          <SalesDataTable  
            title="Pengaturan Penjualan"
            :value="salesStore.Saless"
            :columns="columns"
            :actions="actions"
            :filters="filters"
            :loading="loading"
            @action="handleAction"
            @update:filters="val => filters = val"
          >
            <!-- Custom column slots -->
            <template #customer="{ data }">
              {{ data.customer_id?.nama }}
            </template>

            <template #tanggal="{ data }">
              {{ dayjs(data.tanggal).format("YYYY-MM-DD") }}
            </template>

            <template #subtotal="{ data }">
              {{ formatCurrency(data.subtotal) }}
            </template>

            <template #disc="{ data }">
              {{ formatCurrency(data.disc) }}
            </template>

            <template #tax="{ data }">
              {{ formatCurrency(data.tax) }}
            </template>

            <template #total="{ data }">
              {{ formatCurrency(data.total) }}
            </template>
        </SalesDataTable>  

        <Dialog
          :visible="salesDialog"
          header="Sales Details"
          :modal="true"
          class="p-fluid my-auto mx-5 w-full"
        >
          <Fieldset legend="Sales Header" :toggleable="true">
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
                />
                <label for="customer">Customer</label>
              </FloatLabel>
            </div>
            <div class="field mt-5">
              <FloatLabel>
                <label for="nosales">No Sales</label>
                <InputText type="text" v-model="payload.nosales" variant="filled" />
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
            <div class="field mt-5" v-show="payload.typepayment === 'credit'">
              <FloatLabel>
                <label for="creditterm">Credit Term</label>
                <InputText type="text" v-model="payload.creditterm" variant="filled" />
              </FloatLabel>
            </div>
            <div class="field mt-5" v-show="payload.typepayment === 'credit'">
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

          <Fieldset legend="Sales Detail" :toggleable="true">
            <div class="card">
              <div v-for="(item, index) in payload.details" :key="index">
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
                  <ToggleButton
                    v-model="item.is_paket"
                    onLabel="Paket"
                    offLabel="Pcs"
                    class="m-2"
                    @change="isPaketChange(index)"
                  />
                </div>

                <div
                  v-if="item.is_paket"
                  class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 mb-4"
                >
                  <FloatLabel class="w-full m-2">
                    <Dropdown
                      v-model="item.paket_id"
                      filter
                      :options="paketBarangStore.Paket"
                      optionLabel="nama_paket"
                      optionValue="id"
                      placeholder="Pilih Paket"
                      @change="onPaketChange(index)"
                    />
                    <label for="paket">Paket</label>
                  </FloatLabel>
                  <FloatLabel class="w-full m-2">
                    <label for="qtypaket">Qty</label>
                    <InputNumber
                      v-model="item.qtypaket"
                      placeholder="Qty Paket"
                      @update:modelValue="() => calculateDetail(index)"
                    />
                  </FloatLabel>
                  <FloatLabel class="w-full m-2" v-if="item.is_paket">
                    <Dropdown
                      v-model="item.hargapaket"
                      filter
                      :inputId="`hargapaket-${index}`"
                      :options="paketBarangStore.getPaketById(item.paket_id)"
                      optionLabel="label"
                      optionValue="value"
                      placeholder="Select a Harga Paket"
                      @change="() => calculateDetail(index)"
                    />
                    <label for="hargapaket">Harga</label>
                  </FloatLabel>
                  <FloatLabel class="w-full m-2">
                    <label for="subtotal">Subtotal</label>
                    <InputNumber v-model="item.subtotal" placeholder="Subtotal" />
                  </FloatLabel>
                  <Button
                    class="m-2"
                    icon="pi pi-trash"
                    severity="danger"
                    @click="removeDetail(index)"
                  />
                </div>

                <div
                  v-else
                  class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 mb-4"
                >
                  <FloatLabel class="w-full m-2">
                    <Dropdown
                      v-model="item.barang_id"
                      filter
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
                    <InputText v-model="item.itemcode" placeholder="Item Code" />
                  </FloatLabel>
                  <FloatLabel class="w-full m-2">
                    <label for="barcode">Barcode</label>
                    <InputText v-model="item.barcode" placeholder="Barcode" />
                  </FloatLabel>
                  <FloatLabel class="w-full m-2">
                    <label for="qty">Qty</label>
                    <InputNumber v-model="item.qty" placeholder="Qty" :min="1" />
                  </FloatLabel>
                  <FloatLabel class="w-full m-2">
                    <Dropdown
                      v-model="item.harga"
                      filter
                      inputId="harga"
                      :options="barangStore.getHargaListById(item.barang_id)"
                      optionLabel="label"
                      optionValue="value"
                      placeholder="Select a Harga"
                      @change="() => calculateDetail(index)"
                    />
                    <label for="harga">Harga</label>
                  </FloatLabel>

                  <FloatLabel class="w-full m-2">
                    <label for="subtotal">Subtotal</label>
                    <InputNumber
                      v-model="item.subtotal"
                      placeholder="Subtotal"
                      :min="0"
                    />
                  </FloatLabel>
                  <Button
                    class="m-2"
                    icon="pi pi-trash"
                    severity="danger"
                    @click="removeDetail(index)"
                  />
                </div>
              </div>
            </div>

            <Button
              label="Tambah Detail Barang"
              style="min-width: 3rem; min-height: 2.5rem"
              icon="pi pi-plus"
              @click="addDetail"
            />
          </Fieldset>

          <div class="field mt-5">
            <FloatLabel>
              <label for="subtotal">Subtotal</label>
              <InputNumber
                v-model="payload.subtotal"
                inputId="currency-id"
                mode="currency"
                currency="IDR"
                locale="id-ID"
                variant="filled"
              />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="disc">Disc</label>
              <InputNumber
                v-model="payload.disc"
                inputId="currency-id"
                mode="currency"
                currency="IDR"
                locale="id-ID"
                variant="filled"
              />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="tax">Tax</label>
              <InputNumber
                v-model="payload.tax"
                inputId="currency-id"
                mode="currency"
                currency="IDR"
                locale="id-ID"
                variant="filled"
              />
            </FloatLabel>
          </div>
          <div class="field mt-5">
            <FloatLabel>
              <label for="total">Total</label>
              <InputNumber
                v-model="payload.total"
                inputId="currency-id"
                mode="currency"
                currency="IDR"
                locale="id-ID"
                variant="filled"
              />
            </FloatLabel>
          </div>

          <template #footer>
            <Button label="Cancel" icon="pi pi-times" text="" @click="hideDialog" />
            <Button
              :disabled="submitted || loading"
              label="Save"
              icon="pi pi-check"
              text=""
              @click="savesales"
            />
          </template>
        </Dialog>

        <SalesDeleteConfirm 
          :visible="deleteSalesDialog" 
          @cancel="deleteSalesDialog = false" 
          @confirm="deleteSales" 
        />
 
      </div>
    </div>
  </div>

  <Dialog v-model:visible="salesStore.showPDF" modal header="Preview PDF">
    <iframe :src="salesStore.pdfURL"></iframe>
  </Dialog>
</template>
