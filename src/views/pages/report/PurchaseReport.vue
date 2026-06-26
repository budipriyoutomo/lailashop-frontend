<template>
  <div class="grid">
    <div class="col-12">
      <div class="card p-4 shadow-sm rounded-lg">
        <!-- FILTER SECTION -->
        <div class="flex flex-wrap justify-between items-center mb-4 gap-4">
          <div class="flex gap-4 items-center flex-wrap">
            <FloatLabel>
              <Calendar
                v-model="tanggal"
                inputId="tanggal"
                selectionMode="range"
                :manualInput="false"
                showButtonBar
              />
              <label for="tanggal">Tanggal</label>
            </FloatLabel>
            <Button label="Cari" icon="pi pi-search" severity="success" @click="findList" />
            <Button label="Reset" icon="pi pi-ban" severity="danger" @click="resetFilter" />
          </div>
          <Button label="Cetak" icon="pi pi-print" severity="info" @click="printList" />
        </div>

        <!-- SEARCH BAR -->
        <div class="flex mb-3 items-center justify-end gap-2">
          <IconField>
            <InputIcon class="pi pi-search" />
            <InputText v-model="search" placeholder="Search" />
          </IconField>
        </div>

        <!-- TABLE -->
        <div class="overflow-x-auto">
          <table class="w-full border border-gray-200 rounded-lg">
            <thead class="bg-gray-100 text-gray-700">
              <tr>
                <th class="px-4 py-2 text-left">No Purchase</th>
                <th class="px-4 py-2 text-left">Tanggal</th>
                <th class="px-4 py-2 text-right">Subtotal</th>
                <th class="px-4 py-2 text-right">Disc</th>
                <th class="px-4 py-2 text-right">Tax</th>
                <th class="px-4 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="(group, supplier) in groupedData" :key="supplier">
                <tr class="bg-gray-50 font-semibold">
                  <td colspan="6" class="px-4 py-2 flex justify-between items-center">
                    <span>🏢 {{ supplier }}</span>
                    <span>Total: {{ formatCurrency(totalPerGroup[supplier.toLowerCase()] || 0) }}</span>
                  </td>
                </tr>

                <tr
                  v-for="purchase in paginated(group)"
                  :key="purchase.id"
                  class="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <td class="px-4 py-2">{{ purchase.nopurchase }}</td>
                  <td class="px-4 py-2">{{ dayjs(purchase.tanggal).format("YYYY-MM-DD") }}</td>
                  <td class="px-4 py-2 text-right">{{ formatCurrency(purchase.subtotal) }}</td>
                  <td class="px-4 py-2 text-right">{{ formatCurrency(purchase.disc) }}</td>
                  <td class="px-4 py-2 text-right">{{ formatCurrency(purchase.tax) }}</td>
                  <td class="px-4 py-2 text-right">{{ formatCurrency(purchase.total) }}</td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

        <!-- PAGINATION -->
        <PaginationControls
          :current-page="currentPage"
          :total-pages="totalPages"
          :total-records="filteredPurchases.length"
          :rows-per-page="rowsPerPage"
          :rows-per-page-options="[5, 10, 25, 50]"
          entity-name="Purchase Report"
          @prev-page="prevPage"
          @next-page="nextPage"
          @update:rows-per-page="rowsPerPage = $event"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { usePurchaseStore } from "@/stores/purchase";
import dayjs from "dayjs";
import PaginationControls from "@/components/PaginationControl.vue";

const purchaseStore = usePurchaseStore();

const tanggal = ref();
const search = ref("");
const currentPage = ref(1);
const rowsPerPage = ref(10);

// --- FILTERED DATA ---
const filteredPurchases = computed(() => {
  const all = purchaseStore.PurchaseReports || [];
  if (!search.value) return all;
  return all.filter(
    (p) =>
      p.nopurchase?.toLowerCase().includes(search.value.toLowerCase()) ||
      (p.supplier_id?.nama || "").toLowerCase().includes(search.value.toLowerCase())
  );
});

// --- GROUPED DATA BY SUPPLIER ---
const groupedData = computed(() => {
  return filteredPurchases.value.reduce((acc, purchase) => {
    const name = purchase.supplier_id?.nama || "Unknown Supplier";
    if (!acc[name]) acc[name] = [];
    acc[name].push(purchase);
    return acc;
  }, {});
});

// --- TOTAL PER SUPPLIER ---
const totalPerGroup = computed(() => {
  const totals = {};
  for (const [supplier, list] of Object.entries(groupedData.value)) {
    totals[supplier.toLowerCase()] = list.reduce((sum, p) => sum + Number(p.total || 0), 0);
  }
  return totals;
});

// --- PAGINATION ---
const totalPages = computed(() => Math.ceil(filteredPurchases.value.length / rowsPerPage.value));
const startRecord = computed(() => (currentPage.value - 1) * rowsPerPage.value);
const endRecord = computed(() => startRecord.value + rowsPerPage.value);

function paginated(items) {
  return items.slice(startRecord.value, endRecord.value);
}

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++;
}
function prevPage() {
  if (currentPage.value > 1) currentPage.value--;
}

// --- HELPERS ---
function formatCurrency(val) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(val || 0);
}

function resetFilter() {
  tanggal.value = null;
  purchaseStore.PurchaseReports = [];
}

async function findList() {
  if (!tanggal.value || tanggal.value.length < 2) return;
  const payload = {
    start: dayjs(tanggal.value[0]).format("YYYY-MM-DD"),
    end: dayjs(tanggal.value[1]).format("YYYY-MM-DD"),
  };
  await purchaseStore.fetchPurchaseReport(payload);
}

async function printList() {
  if (!tanggal.value || tanggal.value.length < 2) return;
  const payload = {
    start: dayjs(tanggal.value[0]).format("YYYY-MM-DD"),
    end: dayjs(tanggal.value[1]).format("YYYY-MM-DD"),
    data: purchaseStore.PurchaseReports,
  };
  await purchaseStore.printPurchaseReport(payload);
}
</script>
