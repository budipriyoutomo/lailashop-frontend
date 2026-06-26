<script setup>
import Card from "primevue/card";
import { computed, ref } from "vue";
import { useFinanceStore } from "@/stores/finance";
import dayjs from "dayjs";

const tanggal = ref();
const financeStore = useFinanceStore();

const tipeOptions = [
  {
    label: "Pemasukan",
    value: "pemasukan",
    kategori: [
      { label: "Penjualan", value: "penjualan" },
      { label: "HPP", value: "hpp" },
      { label: "Lainnya", value: "lainnya" },
    ],
  },
  {
    label: "Pengeluaran",
    value: "pengeluaran",
    kategori: [
      { label: "Distribusi", value: "distribusi" },
      { label: "Operasional", value: "operasional" },
      { label: "Gaji", value: "gaji" },
      { label: "Listrik", value: "listrik" },
      { label: "Lainnya", value: "lainnya" },
    ],
  },
];

// Dummy data summary
const dataSummary = [
  { tipe: "pemasukan", kategori: "penjualan", nilai: 20000000 },
  { tipe: "pemasukan", kategori: "lainnya", nilai: 1500000 },
  { tipe: "pengeluaran", kategori: "operasional", nilai: 4000000 },
  { tipe: "pengeluaran", kategori: "gaji", nilai: 7000000 },
  { tipe: "pengeluaran", kategori: "listrik", nilai: 1000000 },
];

function getKategori(tipe) {
  return tipeOptions.find((t) => t.value === tipe)?.kategori || [];
}

function getNilai(tipe, kategori) {
  return (
    financeStore.FinanceData.find(
      (item) => item.tipe === tipe && item.kategori === kategori
    )?.nilai || 0
  );
}

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(value || 0);
}

const totalPemasukan = computed(() => {
  return (financeStore.FinanceData || [])
    .filter((item) => item.tipe === "pemasukan")
    .reduce((sum, curr) => {
      const nilai = parseFloat(curr.nilai);
      return sum + (isNaN(nilai) ? 0 : nilai);
    }, 0);
});

const totalPengeluaran = computed(() =>
  financeStore.FinanceData.filter((item) => item.tipe === "pengeluaran").reduce(
    (sum, curr) => sum + curr.nilai,
    0
  )
);

const profit = computed(() => totalPemasukan.value - totalPengeluaran.value);

const findList = async () => {
  dataSummary.values = [];

  if (!tanggal.value || tanggal.value.length < 2) {
    console.warn("Tanggal belum lengkap dipilih");
    return;
  }

  const start = dayjs(tanggal.value).startOf("month").format("YYYY-MM-DD");
  const end = dayjs(tanggal.value).endOf("month").format("YYYY-MM-DD");

  const payload = { start, end };

  await financeStore.fetchFinanceData(payload);
};

const printpnl = async () => {
  if (!tanggal.value) {
    console.warn("Tanggal belum lengkap dipilih");
    return;
  }

  const payload = {
    periode: dayjs(tanggal.value).format("MMMM YYYY"),
    data: generateCompleteFinanceData(),
  };

  await financeStore.printFinanceData(payload);
};

function generateCompleteFinanceData() {
  const dataAsal = financeStore.FinanceData || [];

  return tipeOptions.flatMap((tipe) => {
    return tipe.kategori.map((kat) => {
      const existing = dataAsal.find(
        (d) => d.tipe === tipe.value && d.kategori === kat.value
      );
      return {
        tipe: tipe.value,
        kategori: kat.value,
        nilai: existing ? parseFloat(existing.nilai) : 0,
      };
    });
  });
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
                  view="month"
                  manualInput="false"
                  dateFormat="mm/yy"
                />
                <label for="tanggal">Tanggal</label>
              </FloatLabel>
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
                @click="printpnl"
              />
            </div>
          </template>
        </Toolbar>
        <Card class="border border-gray-400 shadow-md rounded-lg">
          <template #title>
            <div
              class="text-center text-2xl font-bold text-gray-800 py-4 border-b border-gray-300"
            >
              Laporan Laba Rugi
            </div>
          </template>

          <template #content>
            <div class="text-sm md:text-base text-gray-800 space-y-6 p-4">
              <!-- Section: Pemasukan -->
              <section class="border border-gray-400 rounded-md shadow-sm">
                <div class="bg-blue-50 px-4 py-3 border-b border-gray-300 rounded-t-md">
                  <h4 class="text-base text-left font-semibold text-gray-700">
                    Pemasukan
                  </h4>
                </div>
                <table class="w-full table-auto text-sm">
                  <tbody>
                    <tr
                      v-for="kat in getKategori('pemasukan')"
                      :key="kat.value"
                      class="border-b last:border-b-0 hover:bg-gray-50"
                    >
                      <td class="w-2/3 text-left pl-4 py-2 text-gray-700">
                        {{ kat.label }}
                      </td>
                      <td
                        class="w-1/3 text-right pr-4 py-2 font-medium"
                        :class="{ 'text-red-500': getNilai('pemasukan', kat.value) < 0 }"
                      >
                        {{ formatCurrency(getNilai("pemasukan", kat.value)) }}
                      </td>
                    </tr>
                    <tr class="bg-blue-100 border-t font-bold text-blue-800">
                      <td class="pl-4 py-2 text-left">Total Pemasukan</td>
                      <td class="text-right pr-4 py-2">
                        {{ formatCurrency(totalPemasukan) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </section>

              <!-- Section: Pengeluaran -->
              <section class="border border-gray-400 rounded-md shadow-sm my-4">
                <div class="bg-red-50 px-4 py-3 border-b border-gray-300 rounded-t-md">
                  <h4 class="text-base text-left font-semibold text-gray-700">
                    Pengeluaran
                  </h4>
                </div>
                <table class="w-full table-auto text-sm">
                  <tbody>
                    <tr
                      v-for="kat in getKategori('pengeluaran')"
                      :key="kat.value"
                      class="border-b last:border-b-0 hover:bg-gray-50"
                    >
                      <td class="w-2/3 text-left pl-4 py-2 text-gray-700">
                        {{ kat.label }}
                      </td>
                      <td
                        class="w-1/3 text-right pr-4 py-2 font-medium"
                        :class="{
                          'text-red-500': getNilai('pengeluaran', kat.value) < 0,
                        }"
                      >
                        {{ formatCurrency(getNilai("pengeluaran", kat.value)) }}
                      </td>
                    </tr>
                    <tr class="bg-red-100 border-t font-bold text-red-800">
                      <td class="pl-4 py-2 text-left">Total Pengeluaran</td>
                      <td class="text-right pr-4 py-2">
                        {{ formatCurrency(totalPengeluaran) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </section>

              <!-- Section: Laba Rugi -->
              <section class="border border-gray-400 rounded-md shadow-sm">
                <div class="bg-gray-100 px-4 py-3 rounded-md">
                  <div class="flex justify-between items-center font-bold text-base">
                    <span class="text-gray-700">Laba / Rugi</span>
                    <div class="flex-1 text-right">
                      <span :class="profit < 0 ? 'text-red-600' : 'text-green-600'">
                        {{ formatCurrency(profit) }}
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </template>
        </Card>
      </div>
    </div>
  </div>
</template>
