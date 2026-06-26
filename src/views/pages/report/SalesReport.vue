<template>
  <div class="grid">
    <div class="col-12">
      <div class="card p-4 shadow-sm rounded-lg">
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
          <Button label="Cetak" icon="pi pi-print" severity="info" @click="print" />
        </div>

        <div class="flex mb-3 items-center justify-end gap-2">
          <IconField>
            <InputIcon class="pi pi-search" />
            <InputText v-model="search" placeholder="Search" />
          </IconField>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full border border-gray-200 rounded-lg">
            <thead class="bg-gray-100 text-gray-700">
              <tr>
                <th class="px-4 py-2 text-left">No Sales</th>
                <th class="px-4 py-2 text-left">Tanggal</th>
                <th class="px-4 py-2 text-right">Subtotal</th>
                <th class="px-4 py-2 text-right">Disc</th>
                <th class="px-4 py-2 text-right">Tax</th>
                <th class="px-4 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="(group, customer) in groupedData" :key="customer">
                <tr class="bg-gray-50 font-semibold">
                  <td colspan="6" class="px-4 py-2 flex justify-between items-center">
                    <span>👤 {{ customer }}</span>
                    <span>Total: {{ formatCurrency(totalPerGroup[customer.toLowerCase()] || 0) }}</span>
                  </td>
                </tr>

                <tr
                  v-for="sale in paginated(group)"
                  :key="sale.id"
                  class="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <td class="px-4 py-2">{{ sale.nosales }}</td>
                  <td class="px-4 py-2">{{ dayjs(sale.tanggal).format("YYYY-MM-DD") }}</td>
                  <td class="px-4 py-2 text-right">{{ formatCurrency(sale.subtotal) }}</td>
                  <td class="px-4 py-2 text-right">{{ formatCurrency(sale.disc) }}</td>
                  <td class="px-4 py-2 text-right">{{ formatCurrency(sale.tax) }}</td>
                  <td class="px-4 py-2 text-right">{{ formatCurrency(sale.total) }}</td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

        <PaginationControls
          :current-page="currentPage"
          :total-pages="totalPages"
          :total-records="filteredSales.length"
          :rows-per-page="rowsPerPage"
          :rows-per-page-options="[5, 10, 25, 50]"
          entity-name="Sales Report"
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
import { useSalesStore } from "@/stores/sales";
import { useFinanceStore } from "@/stores/finance";
import dayjs from "dayjs";
import PaginationControls from '@/components/PaginationControl.vue';

const salesStore = useSalesStore();
const financeStore = useFinanceStore();

const tanggal = ref();
const search = ref("");
const currentPage = ref(1);
const rowsPerPage = ref(10);

// Filtered sales
const filteredSales = computed(() => {
  const all = salesStore.SalesReports;
  if (!search.value) return all;
  return all.filter(
    s =>
      s.nosales.toLowerCase().includes(search.value.toLowerCase()) ||
      (s.customer_id?.nama || "").toLowerCase().includes(search.value.toLowerCase())
  );
});

// Grouped data by customer
const groupedData = computed(() => {
  return filteredSales.value.reduce((acc, sale) => {
    const name = sale.customer_id?.nama || "Unknown";
    if (!acc[name]) acc[name] = [];
    acc[name].push(sale);
    return acc;
  }, {});
});

// Total per group
const totalPerGroup = computed(() => {
  const totals = {};
  for (const [customer, sales] of Object.entries(groupedData.value)) {
    totals[customer.toLowerCase()] = sales.reduce((sum, s) => sum + s.total, 0);
  }
  return totals;
});

// Pagination helpers
const totalPages = computed(() => Math.ceil(filteredSales.value.length / rowsPerPage.value));
const startRecord = computed(() => (currentPage.value - 1) * rowsPerPage.value);
const endRecord = computed(() => startRecord.value + rowsPerPage.value);

// IMPORTANT: This function must be kept because your table uses it per group.
function paginated(items) {
  return items.slice(startRecord.value, endRecord.value);
}

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++;
}
function prevPage() {
  if (currentPage.value > 1) currentPage.value--;
}

// Methods
function formatCurrency(val) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(val || 0);
}

function resetFilter() {
  tanggal.value = null;
  financeStore.EmployeeSalaries = null;
}

async function findList() {
  if (!tanggal.value || tanggal.value.length < 2) return;
  const payload = {
    start: dayjs(tanggal.value[0]).format("YYYY-MM-DD"),
    end: dayjs(tanggal.value[1]).format("YYYY-MM-DD"),
  };
  await salesStore.fetchSalesReport(payload);
}

async function print() {
  if (!tanggal.value || tanggal.value.length < 2) return;
  const payload = {
    start: dayjs(tanggal.value[0]).format("YYYY-MM-DD"),
    end: dayjs(tanggal.value[1]).format("YYYY-MM-DD"),
    data: salesStore.SalesReports,
  };
  await salesStore.printSalesReport(payload);
}
</script>
