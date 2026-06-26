<script setup>
import SummaryCard from "@/components/dashboard/SummaryCard.vue";
import DataTableWidget from "@/components/dashboard/DataTableWidget.vue";
import { onMounted } from "vue";
import { useDashboardStore } from "@/stores/dashboard";

const dashboardStore = useDashboardStore();

onMounted(async () => {
  document.title = "Dashboard";
  await dashboardStore.fetchDashboardData();
});

console.log(dashboardStore.Dashboards);

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(value || 0);
}
</script>

<template>
  <div class="grid grid-cols-12 gap-4">
    <SummaryCard
      class="col-span-12 sm:col-span-6 lg:col-span-3"
      title="Penjualan Bulan Ini"
      :value="formatCurrency(dashboardStore.Dashboards?.sales?.total || 0)"
      :highlight="(dashboardStore.Dashboards?.sales?.count || 0) + ' Transaksi '"
      description="Penjualan Bulan Ini"
      icon="pi-dollar"
      iconColor="text-blue-500"
    />
    <SummaryCard
      class="col-span-12 sm:col-span-6 lg:col-span-3"
      title="Pembelian Bulan Ini"
      :value="formatCurrency(dashboardStore.Dashboards?.purchases?.total || 0)"
      :highlight="(dashboardStore.Dashboards?.purchases?.count || 0) + ' Transaksi '"
      description="Pembelian Bulan Ini"
      icon="pi-shopping-cart"
      iconColor="text-orange-500"
    />
    <SummaryCard
      class="col-span-12 sm:col-span-6 lg:col-span-3"
      title="Hutang Bulan Ini"
      :value="
        formatCurrency(
          dashboardStore.Dashboards?.finance?.hutang_summary?.total_sisa || 0
        )
      "
      icon="pi-money-bill"
      iconColor="text-cyan-500"
    />
    <SummaryCard
      class="col-span-12 sm:col-span-6 lg:col-span-3"
      title="Piutang Bulan Ini"
      :value="
        formatCurrency(
          dashboardStore.Dashboards?.finance?.piutang_summary?.total_sisa || 0
        )
      "
      icon="pi-money-bill"
      iconColor="text-green-500"
    />
    <DataTableWidget
      title="Inventory"
      :value="dashboardStore.Dashboards?.inventory"
      :columns="[
        { field: 'barang_nama', header: 'Barang' },
        { field: 'stok_awal', header: 'Stock Awal' },
        { field: 'total_masuk', header: 'Masuk' },
        { field: 'total_keluar', header: 'Keluar' },
        { field: 'total_penyesuaian', header: 'Penyesuaian' },
        { field: 'stok_akhir', header: 'Stock Akhir' },
      ]"
    />
    <DataTableWidget
      title="Purchase"
      :value="dashboardStore.Dashboards?.finance?.hutang_detail"
      :columns="[
        { field: 'nopurchase', header: 'No. Purchase' },
        { field: 'total', header: 'Total', isCurrency: true },
        { field: 'total_dibayar', header: 'Dibayar', isCurrency: true },
        { field: 'sisa', header: 'Sisa', isCurrency: true },
      ]"
    />
    <DataTableWidget
      title="Sales"
      :value="dashboardStore.Dashboards?.finance?.piutang_detail"
      :columns="[
        { field: 'nosales', header: 'No. Sales' },
        { field: 'total', header: 'Total', isCurrency: true },
        { field: 'total_dibayar', header: 'Dibayar', isCurrency: true },
        { field: 'sisa', header: 'Sisa', isCurrency: true },
      ]"
    />
    <DataTableWidget
      title="Hutang Jatuh Tempo"
      :value="dashboardStore.Dashboards?.duedate?.hutangdue_detail"
      field="supplier_nama"
      header="Supplier"
      :columns="[
        { field: 'supplier_nama', header: 'Supplier' },
        { field: 'total', header: 'Total', isCurrency: true },
        { field: 'total_dibayar', header: 'Dibayar', isCurrency: true },
        { field: 'sisa', header: 'Sisa', isCurrency: true },
      ]"
    />
    <DataTableWidget
      title="Piutang Jatuh Tempo"
      :value="dashboardStore.Dashboards?.duedate?.piutangdue_detail"
      :columns="[
        { field: 'customer_nama', header: 'Customer' },
        { field: 'total', header: 'Total', isCurrency: true },
        { field: 'total_dibayar', header: 'Dibayar', isCurrency: true },
        { field: 'sisa', header: 'Sisa', isCurrency: true },
      ]"
    />
  </div>
</template>
