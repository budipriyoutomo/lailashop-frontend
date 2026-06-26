<script setup>
import { computed } from "vue";
import AppMenuItem from "./AppMenuItem.vue";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();

const menu = computed(() => {
  const items = [
    { separator: true },
  ];

  if (authStore.isAdmin) {
    items.push(
      {
        label: "Home",
        items: [{ label: "Dashboard", icon: "pi pi-fw pi-home", to: "/" }],
      },
      {
        label: "Master",
        icon: "pi pi-fw pi-briefcase",
        items: [
          { label: "User ", icon: "pi pi-fw pi-user", to: "user" },
          { label: "Satuan", icon: "pi pi-fw pi-file-edit", to: "satuan" },
          { label: "Jenis", icon: "pi pi-fw pi-file-edit", to: "jenis" },
          { label: "Model", icon: "pi pi-fw pi-file-edit", to: "model" },
          { label: "Produksi", icon: "pi pi-fw pi-file-edit", to: "production" },
          {
            label: "Produksi Barang",
            icon: "pi pi-fw pi-file-edit",
            to: "productionbarang",
          },
          { label: "Karyawan", icon: "pi pi-fw pi-users", to: "employee" },
          { label: "Barang", icon: "pi pi-fw pi-gift", to: "barang" },
          { label: "Paket Barang", icon: "pi pi-fw pi-gift", to: "paketbarang" },
          { label: "Pemasok", icon: "pi pi-fw pi-briefcase", to: "supplier" },
          { label: "Pelanggan", icon: "pi pi-fw pi-user-edit", to: "customer" },
        ],
      },
      {
        label: "Transaksi",
        icon: "pi pi-fw pi-briefcase",
        items: [
          { label: "Pembelian", icon: "pi pi-fw pi-shopping-bag", to: "purchase" },
          {
            label: "Pembayaran Pembelian",
            icon: "pi pi-fw pi-money-bill",
            to: "purchase-payment",
          },
          { label: "Penjualan", icon: "pi pi-fw pi-shopping-bag", to: "sales" },
          {
            label: "Pembayaran Penjualan",
            icon: "pi pi-fw pi-money-bill",
            to: "sales-payment",
          },
          { label: "Keuangan", icon: "pi pi-fw pi-wallet", to: "finance" },
          { label: "Persediaan", icon: "pi pi-fw pi-shopping-cart", to: "inventory" },
          { label: "Produksi", icon: "pi pi-fw pi-shopping-cart", to: "produksi" },
        ],
      },
      {
        label: "Laporan",
        icon: "pi-fw pi-book",
        items: [
          { label: "Cetak Slip Gaji", icon: "pi pi-fw pi-calculator", to: "slipgaji" },
          {
            label: "Laporan Penjualan",
            icon: "pi pi-fw pi-calculator",
            to: "salesreport",
          },
          {
            label: "Laporan Pembelian",
            icon: "pi pi-fw pi-calculator",
            to: "purchasereport",
          },
          { label: "Buku Hutang", icon: "pi pi-fw pi-calculator", to: "bukuhutang" },
          { label: "Buku Piutang", icon: "pi pi-fw pi-calculator", to: "bukupiutang" },
          { label: "Profit & Loss", icon: "pi pi-fw pi-calculator", to: "profitloss" },
        ],
      }
    );
  }

  if (authStore.isUser) {
    items.push({
      label: "User ",
      icon: "pi pi-fw pi-user",
      items: [
        { label: "Keuangan", icon: "pi pi-fw pi-wallet", to: "finance" },
        { label: "Produksi", icon: "pi pi-fw pi-shopping-cart", to: "produksi" },
        { label: "Penjualan", icon: "pi pi-fw pi-shopping-bag", to: "sales" },
      ],
    });
  }

  return items;
});

console.log("menu", menu.value);
</script>

<template>
  <ul class="layout-menu">
    <template v-for="(item, i) in menu" :key="item.label">
      <app-menu-item v-if="!item.separator" :item="item" :index="i"></app-menu-item>
      <li v-if="item.separator" class="menu-separator"></li>
    </template>
  </ul>
</template>

<style lang="scss" scoped></style>
