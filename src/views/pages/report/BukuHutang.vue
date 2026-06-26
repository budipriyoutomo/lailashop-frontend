<script setup>
import { FilterMatchMode } from "primevue/api";
import { ref, onMounted, onBeforeMount, computed } from "vue";
import { usePurchaseStore } from "@/stores/purchase";
import { useToast } from "primevue/usetoast";
import dayjs from "dayjs";

const tanggal = ref();
const loading = ref(true);
const selectedEmployee = ref(null);
const purchaseStore = usePurchaseStore();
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

onMounted(async () => {
  try {
    console.log("report buku hutang mounted");
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Gagal mengambil data Hutang",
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

  await purchaseStore.fetchHutangSummaryByDateRange(payload);
};

const resetFilter = () => {
  tanggal.value = null;
};

const printhutang = async () => {
  if (!tanggal.value || tanggal.value.length < 2) {
    console.warn("Tanggal belum lengkap dipilih");
    return;
  }

  const payload = {
    start: dayjs(tanggal.value[0]).format("YYYY-MM-DD"),
    end: dayjs(tanggal.value[1]).format("YYYY-MM-DD"),
    data: purchaseStore.Payable,
  };

  await purchaseStore.printhutangReport(payload);
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(value || 0);
};

const items = computed(() => purchaseStore.Payable);

const totalPerGroup = computed(() => {
  const result = {};
  for (const item of items.value) {
    const key = item.supplier_nama?.trim().toLowerCase();
    result[key] = (result[key] || 0) + Number(item.sisa || 0);
  }
  return result;
});

const getAgingCategory = (duedate) => {
  const today = dayjs();
  const due = dayjs(duedate);
  const diff = today.diff(due, "day");

  if (diff < 0) return "Belum Jatuh Tempo";
  if (diff <= 14) return "1–14 Hari";
  if (diff <= 30) return "15–30 Hari";
  if (diff <= 60) return "31–60 Hari";
  if (diff <= 90) return "61–90 Hari";
  return "> 90 Hari";
};

const getAgingTagSeverity = (duedate) => {
  const today = dayjs();
  const due = dayjs(duedate);
  const diff = today.diff(due, "day");

  if (diff < 0) return "info";
  if (diff <= 14) return "success";
  if (diff <= 30) return "warning";
  return "danger";
};
</script>

<template>
  <div class="grid">
    <div class="col-12">
      <div class="card text-center">
        <!-- Toolbar -->
        <Toolbar class="mb-4" :class="loading ? 'opacity-50' : ''">
          <template #start>
            <div class="flex items-center gap-2 ml-4 my-2">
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
                @click="printhutang"
              />
            </div>
          </template>
        </Toolbar>

        <!-- Spinner -->
        <ProgressSpinner
          v-if="loading"
          style="width: 50px; height: 50px"
          strokeWidth="8"
          fill="var(--surface-ground)"
          animationDuration=".5s"
          aria-label="Loading"
        />

        <!-- DataTable -->
        <DataTable
          v-else
          :value="purchaseStore.Payable"
          dataKey="id"
          ref="dt"
          :selection="selectedEmployee"
          :paginator="true"
          :rows="10"
          :filters="filters"
          paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
          :rowsPerPageOptions="[5, 10, 25]"
          currentPageReportTemplate="Menampilkan {first} sampai {last} dari {totalRecords} Hutang"
          resizableColumns
          rowGroupMode="subheader"
          groupRowsBy="supplier_nama"
          sortField="supplier_nama"
          :sortOrder="1"
        >
          <template #header>
            <div class="flex flex-wrap justify-between items-center gap-2">
              <div class="text-xl font-semibold text-gray-800">
                Buku Hutang
              </div>
              <IconField iconPosition="left">
                <InputIcon>
                  <i class="pi pi-search" />
                </InputIcon>
                <InputText
                  v-model="filters['global'].value"
                  placeholder="Search..."
                />
              </IconField>
            </div>
          </template>

          <!-- Group Header -->
          <template #groupheader="slotProps">
            <tr>
              <td :colspan="999" class="!p-0 !m-0 !border-0">
                <table class="w-full table-fixed">
                  <tbody>
                    <tr class="bg-gray-100">
                      <td class="px-4 py-2 text-sm font-semibold text-gray-700">
                        👤 {{ slotProps.data.supplier_nama }}
                      </td>
                      <td class="px-4 py-2 text-right text-sm font-semibold text-gray-700">
                        Total:
                        {{
                          formatCurrency(
                            totalPerGroup[
                              slotProps.data.supplier_nama?.toLowerCase()
                            ] || 0
                          )
                        }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </template>

          <!-- Columns -->
          <Column hidden field="id" header="ID" />
          <Column field="supplier_nama" header="Supplier" />
          <Column field="nopurchase" header="No. Purchase">
            <template #body="{ data }">
              <span class="font-semibold">{{ data.nopurchase }}</span>
            </template>
          </Column>
          <Column field="tanggal" header="Tanggal">
            <template #body="{ data }">
              {{ dayjs(data.tanggal).format("DD MMMM YYYY") }}
            </template>
          </Column>
          <Column field="creditterm" header="Credit Term" />
          <Column field="duedate" header="Due Date">
            <template #body="{ data }">
              {{ dayjs(data.duedate).format("DD MMMM YYYY") }}
            </template>
          </Column>
          <Column field="total" header="Total">
            <template #body="{ data }">
              {{ formatCurrency(data.total) }}
            </template>
          </Column>
          <Column field="total_dibayar" header="Total Dibayar">
            <template #body="{ data }">
              {{ formatCurrency(data.total_dibayar) }}
            </template>
          </Column>
          <Column field="sisa" header="Sisa">
            <template #body="{ data }">
              {{ formatCurrency(data.sisa) }}
            </template>
          </Column>
          <Column field="duedate" header="Aging">
            <template #body="{ data }">
              <Tag
                v-if="data.sisa > 0"
                :value="getAgingCategory(data.duedate)"
                :severity="getAgingTagSeverity(data.duedate)"
                class="font-semibold"
              />
            </template>
          </Column>
        </DataTable>
      </div>
    </div>
  </div>
</template>
