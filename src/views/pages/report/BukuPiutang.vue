<script setup>
import { FilterMatchMode } from "primevue/api";
import { ref, onMounted, onBeforeMount, computed, watchEffect, watch } from "vue";
import { useSalesStore } from "@/stores/sales";
import { useToast } from "primevue/usetoast";
import dayjs from "dayjs";

const tanggal = ref();
const loading = ref(true);
const selectedEmployee = ref(null);
const salesStore = useSalesStore();
const toast = useToast();
const group = ref(false);
const dt = ref();
const filteredRows = ref([]);

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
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
    //await Promise.all([employeeStore.fetchEmployee()]);
    console.log("report buku piutang mounted");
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

const findList = async () => {
  if (!tanggal.value || tanggal.value.length < 2) {
    console.warn("Tanggal belum lengkap dipilih");
    return;
  }

  const payload = {
    start: dayjs(tanggal.value[0]).format("YYYY-MM-DD"),
    end: dayjs(tanggal.value[1]).format("YYYY-MM-DD"),
  };

  await salesStore.fetchPiutangSummaryByDateRange(payload);
};

function resetFilter() {
  tanggal.value = null;
  salesStore.Receivable = null;
}

const printpiutang = async () => {
  if (!tanggal.value || tanggal.value.length < 2) {
    console.warn("Tanggal belum lengkap dipilih");
    return;
  }

  const filtered = getFilteredRows();

  const payload = {
    start: dayjs(tanggal.value[0]).format("YYYY-MM-DD"),
    end: dayjs(tanggal.value[1]).format("YYYY-MM-DD"),
    data: filtered,
    group: group.value,
  };

  await salesStore.printpiutangReport(payload);
};

const getFilteredRows = () => {
  const keyword = filters.value.global.value?.toLowerCase()?.trim();

  if (!keyword) {
    return sortedItems.value;
  }

  // Sesuaikan field mana yang boleh di-search
  return sortedItems.value.filter((item) => {
    return (
      item.customer_nama?.toLowerCase().includes(keyword) ||
      item.leader_nama?.toLowerCase().includes(keyword) ||
      item.nosales?.toLowerCase().includes(keyword)
    );
  });
};

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(value || 0);
}

const items = computed(() => salesStore.Receivable);

const totalPerGroup = computed(() => {
  const result = {};
  for (const item of items.value) {
    const kunci = group.value ? item.leader_nama : item.customer_nama;

    const key = kunci?.trim().toLowerCase();
    result[key] = (result[key] || 0) + Number(item.sisa || 0);
  }
  return result;
});

const sortedItems = computed(() => {
  const arr = salesStore.Receivable || [];
  return [...arr].sort((a, b) => {
    const keyA = (group.value ? a.leader_nama : a.customer_nama)?.toLowerCase() ?? "zzz";
    const keyB = (group.value ? b.leader_nama : b.customer_nama)?.toLowerCase() ?? "zzz";
    return keyA.localeCompare(keyB);
  });
});

function getAgingCategory(duedate) {
  const today = dayjs();
  const due = dayjs(duedate);
  const diff = today.diff(due, "day");

  if (diff < 0) return "Belum Jatuh Tempo";
  if (diff <= 14) return "1–14 Hari";
  if (diff <= 30) return "15–30 Hari";
  if (diff <= 60) return "31–60 Hari";
  if (diff <= 90) return "61–90 Hari";
  return "> 90 Hari";
}

function getAgingTagSeverity(duedate) {
  const today = dayjs();
  const due = dayjs(duedate);
  const diff = today.diff(due, "day");

  if (diff < 0) return "info"; // Belum Jatuh Tempo
  if (diff <= 14) return "success"; // Hijau muda
  if (diff <= 30) return "warning"; // Kuning
  if (diff <= 60) return "danger"; // Merah muda
  if (diff <= 90) return "danger"; // Merah sedang
  return "danger"; // Merah pekat (tambahkan style kustom jika perlu)
}
</script>

<template>
  <div class="grid">
    <div class="col-12">
      <div class="card text-center">
        <Toolbar class="mb-4 backdrop-blur-none" :class="loading ? 'opacity-50' : ''">
          <template v-slot:start>
            <div class="my-4 ml-4">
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
            </div>
            <div class="my-4 ml-4">
              <ToggleButton v-model="group" onLabel="Group" offLabel="Customer" />
            </div>
            <div class="my-2">
              <Button
                label="Cari"
                icon="pi pi-search"
                class="ml-4"
                severity="success"
                @click="findList"
              />
            </div>
            <div class="my-2">
              <Button
                label="Reset"
                icon="pi pi-ban"
                class="ml-4"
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
                @click="printpiutang"
              />
            </div>
          </template>
        </Toolbar>
        <ProgressSpinner
          v-if="loading"
          style="width: 50px; height: 50px"
          strokeWidth="8"
          fill="var(--surface-ground)"
          animationDuration=".5s"
          aria-label="Custom ProgressSpinner"
        />
        <DataTable
          v-else
          :key="group"
          :value="sortedItems"
          v-model:filteredValue="filteredRows"
          dataKey="id"
          ref="dt"
          :selection="selectedEmployee"
          :paginator="true"
          :rows="10"
          :filters="filters"
          paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
          :rowsPerPageOptions="[5, 10, 25]"
          currentPageReportTemplate="Showing {first} to {last} of {totalRecords} Piutang "
          resizableColumns
          rowGroupMode="subheader"
          :groupRowsBy="group ? 'leader_nama' : 'customer_nama'"
          :sortField="group ? 'leader_nama' : 'customer_nama'"
          :sortOrder="1"
        >
          <template #header>
            <div class="flex flex-wrap gap-2 align-items-center justify-content-between">
              <div class="m-1 text-xl font-semibold text-gray-800">Buku Piutang</div>
              <IconField iconPosition="left">
                <InputIcon>
                  <i class="pi pi-search" />
                </InputIcon>
                <InputText v-model="filters['global'].value" placeholder="Search..." />
              </IconField>
            </div>
          </template>
          <template #groupheader="slotProps">
            <tr>
              <td :colspan="999" class="!p-0 !m-0 !border-0">
                <table class="w-full table-fixed">
                  <tbody>
                    <tr class="bg-gray-100">
                      <td class="px-4 py-2 text-sm font-semibold text-gray-700">
                        👤
                        {{
                          group
                            ? "Group: " + slotProps.data.leader_nama
                            : "Customer: " + slotProps.data.customer_nama
                        }}
                      </td>
                      <td class="px-4 py-2 text-right">
                        <span class="text-sm font-semibold text-gray-700">
                          Total:
                          {{
                            formatCurrency(
                              totalPerGroup[
                                (group
                                  ? slotProps.data.leader_nama
                                  : slotProps.data.customer_nama
                                )?.toLowerCase()
                              ] || 0
                            )
                          }}</span
                        >
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </template>

          <Column hidden field="id" header="ID"></Column>

          <Column field="customer_nama" header="Customer"> </Column>
          <Column field="leader_nama" header="Group"></Column>
          <Column field="nosales" header="No. Sales">
            <template #body="slotProps">
              <span class="font-semibold">{{ slotProps.data.nosales }}</span>
            </template>
          </Column>
          <Column field="tanggal" header="Tanggal">
            <template #body="slotProps">
              {{ dayjs(slotProps.data.tanggal).format("DD MMMM YYYY") }}
            </template>
          </Column>
          <Column field="creditterm" header="creditterm"> </Column>
          <Column field="duedate" header="Due date">
            <template #body="slotProps">
              {{ dayjs(slotProps.data.duedate).format("DD MMMM YYYY") }}
            </template>
          </Column>
          <Column field="total" header="Total">
            <template #body="slotProps">
              {{ formatCurrency(slotProps.data.total) }}
            </template>
          </Column>
          <Column field="total_dibayar" header="Total Di bayar">
            <template #body="slotProps">
              {{ formatCurrency(slotProps.data.total_dibayar) }}
            </template>
          </Column>
          <Column field="sisa" header="Sisa">
            <template #body="slotProps">
              {{ formatCurrency(slotProps.data.sisa) }}
            </template>
          </Column>
          <Column field="duedate" header="Aging">
            <template #body="slotProps">
              <Tag
                v-if="slotProps.data.sisa > 0"
                :value="getAgingCategory(slotProps.data.duedate)"
                :severity="getAgingTagSeverity(slotProps.data.duedate)"
                class="font-semibold"
              />
            </template>
          </Column>
        </DataTable>
      </div>
    </div>
  </div>
</template>
