<script setup>
import { FilterMatchMode } from "primevue/api";
import { ref, onMounted, onBeforeMount, computed, shallowRef, watch } from "vue";
import { useFinanceStore } from "@/stores/finance"; 
import { useToast } from "primevue/usetoast";
import dayjs from "dayjs";

const tanggal = ref();
const loading = ref(false);
const selectedEmployee = ref(null);
const financeStore = useFinanceStore();
const toast = useToast();

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

const initFilters = () => {
  filters.value = {
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  };
};

onBeforeMount(() => initFilters());

const findList = async () => {
  if (!tanggal.value || tanggal.value.length < 2) {
    toast.add({
      severity: "warn",
      summary: "Perhatian",
      detail: "Pilih rentang tanggal terlebih dahulu",
      life: 2500,
    });
    return;
  }

  loading.value = true;
  try {
    const payload = {
      start: dayjs(tanggal.value[0]).format("YYYY-MM-DD"),
      end: dayjs(tanggal.value[1]).format("YYYY-MM-DD"),
    };
    await financeStore.fetchEmployeeSalaries(payload);
  } catch (err) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err.message || "Gagal mengambil data gaji",
      life: 3000,
    });
  } finally {
    loading.value = false;
  }
};

const printSlipGaji = async (data) => {
  console.log(data);
  
  const result = financeStore.EmployeeSalaries.filter(
    (item) => item.employee_id === data.employee_id
  );
  await financeStore.printGajiPdf(result);
};

function resetFilter() {
  tanggal.value = null;
  financeStore.EmployeeSalaries = [];
}

const printListGaji = async () => {
  if (!tanggal.value || tanggal.value.length < 2) return;

  const payload = {
    start: dayjs(tanggal.value[0]).format("YYYY-MM-DD"),
    end: dayjs(tanggal.value[1]).format("YYYY-MM-DD"),
    data: financeStore.EmployeeSalaries,
  };
  await financeStore.printListGaji(payload);
};

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(value || 0);
}

// 🧠 Gantikan computed reactive loop dengan shallowRef + watch
const totalPerGroup = shallowRef({});

watch(
  () => financeStore.EmployeeSalaries,
  (val) => {
    const result = {};
    if (Array.isArray(val)) {
      for (const item of val) {
        const key = item.employee?.trim().toLowerCase();
        result[key] = (result[key] || 0) + Number(item.total || 0);
      }
    }
    totalPerGroup.value = result;
  },
  { immediate: true, deep: false }
);
const items = computed(() => financeStore.EmployeeSalaries || []);

function filteredItemsByEmployee(empKey) {
  return items.value.filter(
    (item) => item.employee?.trim().toLowerCase() === empKey
  );
}

function findEmployeePosition(empKey) {
  const emp = items.value.find(
    (item) => item.employee?.trim().toLowerCase() === empKey
  );
  return emp?.position || null;
}

function printSlipGajiByEmployee(empKey) {
  console.log(empKey); 
  const result = filteredItemsByEmployee(empKey);
  console.log(result);
  financeStore.printGajiPdf(result);
}

function capitalizeName(name) {
  if (!name) return "";
  return name
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

</script>

<template>
  <div class="grid">
    <div class="col-12">
      <div class="card text-center">
        <Toolbar class="mb-4 backdrop-blur-none">
          <template v-slot:start>
            <div class="my-4 ml-4 flex gap-2 items-center">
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

              <Button
                label="Cari"
                icon="pi pi-search"
                severity="success"
                @click="findList"
              />
              <Button
                label="Reset"
                icon="pi pi-ban"
                severity="danger"
                @click="resetFilter"
              />
            </div>
          </template>
          <template #end>
            <div class="my-2 mr-4">
              <Button
                label="Cetak"
                icon="pi pi-print"
                severity="info"
                @click="printListGaji"
              />
            </div>
          </template>
        </Toolbar>

<div v-if="!loading">
  <div
    v-for="(total, empKey) in totalPerGroup"
    :key="empKey"
    class="border rounded-2xl mb-4 overflow-hidden shadow-sm"
  >
    <!-- Header Group -->
    <div class="flex justify-between bg-gray-100 px-4 py-3 items-center">
      <div class="font-semibold">
        👤 {{ capitalizeName(empKey) }}
        <span v-if="findEmployeePosition(empKey)" class="text-gray-500 ml-2">
          - {{ findEmployeePosition(empKey) }}
        </span>
      </div>
      <div class="text-sm font-semibold">
        Total: {{ formatCurrency(total) }}
      </div>
      <Button
        icon="pi pi-print"
        label="Cetak Slip"
        outlined
        rounded
        severity="info"
        @click="printSlipGajiByEmployee(empKey)"
      />
    </div>

    <!-- Detail List -->
    <table class="w-full text-sm border-t">
      <thead class="bg-gray-50">
        <tr>
          <th class="px-4 py-2 text-left">Tanggal</th>
          <th class="px-4 py-2 text-left">Barang</th>
          <th class="px-4 py-2 text-right">Qty</th>
          <th class="px-4 py-2 text-right">Fee</th>
          <th class="px-4 py-2 text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="item in filteredItemsByEmployee(empKey)"
          :key="item.id"
          class="border-b hover:bg-gray-50"
        >
          <td class="px-4 py-2">
            {{ dayjs(item.tanggal).format("DD MMMM YYYY") }}
          </td>
          <td class="px-4 py-2">{{ item.barang }}</td>
          <td class="px-4 py-2 text-right">{{ item.qty }}</td>
          <td class="px-4 py-2 text-right">
            {{ formatCurrency(item.fee) }}
          </td>
          <td class="px-4 py-2 text-right font-semibold">
            {{ formatCurrency(item.total) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

<ProgressSpinner
  v-else
  style="width: 50px; height: 50px"
  strokeWidth="8"
  fill="var(--surface-ground)"
  animationDuration=".5s"
  aria-label="Loading Spinner"
/>

      </div>
    </div>
  </div>
</template>
