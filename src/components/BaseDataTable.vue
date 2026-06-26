<script setup>
import { ref, watch } from "vue"

const props = defineProps({
  title: { type: String, default: "Data Table" },
  value: { type: Array, default: () => [] },
  columns: { type: Array, default: () => [] }, // { field, header, sortable, slot? }
  actions: { type: Array, default: () => [] }, // { icon, severity, event }
  filters: { type: Object, required: true },
  loading: { type: Boolean, default: false }, 
  rowGroupMode: { type: String, default: null },   
  groupRowsBy: { type: String, default: null },     
})

const emit = defineEmits(["action", "update:filters"])

const dt = ref(null)
const selectedRows = ref([])
const searchValue = ref(props.filters.global?.value ?? "")

watch(searchValue, (val) => {
  const newFilters = {
    ...props.filters,
    global: { ...props.filters.global, value: val },
  }
  emit("update:filters", newFilters)
})
</script>

<template>
  <DataTable
    :value="value"
    dataKey="id"
    ref="dt"
    v-model:selection="selectedRows" 
    :paginator="true" 
    :rows="10"
    :filters="props.filters"
    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
    :rowsPerPageOptions="[5, 10, 25]"
    currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
    stripedRows
    responsiveLayout="scroll"
    scrollable
      
    :rowGroupMode="rowGroupMode"       
    :groupRowsBy="groupRowsBy"         
  > 
     <template #header>
       <div class="flex flex-wrap gap-2 align-items-center justify-content-between">
         <h4 class="m-2">{{ props.title }}</h4>
           <div v-if="loading" class="flex items-center gap-2">
              <i class="pi pi-spin pi-spinner text-blue-500 text-xl"></i>
              <span class="text-blue-500">Loading...</span>
            </div>
         <IconField iconPosition="left">
           <InputIcon>
             <i class="pi pi-search" />
           </InputIcon>
           <InputText v-model="searchValue" placeholder="Search..." />
         </IconField>
       </div>
     </template>
 

    <!-- Select Column -->
    <Column selectionMode="multiple" style="width: 3rem" :exportable="false" />

    <!-- Dynamic Columns -->
    <Column
      v-for="col in columns"
      :hidden="col.hidden || false"
      :key="col.field"
      :field="col.field"
      :filterField="col.filterField ?? col.field"
      :header="col.header"
      :sortable="col.sortable || false"
      :frozen="col.frozen ?? false"
      :class="col.class ?? ''"
      :style="col.style"
      :exportable="col.exportable ?? true"
      :alignFrozen="col.alignFrozen"
    >
      <template #body="slotProps"> 
        <Skeleton
          v-if="loading"
          width="100%"
          height="1rem"
          borderRadius="8px"
        />  
          <slot
            v-else-if="col.slot"
            :name="col.slot"
            :data="slotProps.data"
            :index="slotProps.index"
          > 
            <span>{{ slotProps.data[col.field] }}</span>
          </slot>
 
          <span v-else>{{ slotProps.data[col.field] }}</span>

      </template>
    </Column>
 
    <Column :exportable="false" style="min-width: 6rem">
      <template #body="slotProps">
        <div v-if="loading" class="flex gap-2" >
          <Skeleton shape="circle" size="2rem" />
          <Skeleton shape="circle" size="2rem" />
        </div>
        <template v-else>
          <div class="flex gap-2">
            <Button
            v-for="btn in actions"
            :key="btn.icon"
            :icon="btn.icon"
            :severity="btn.severity" 
            :outlined="typeof btn.outlined === 'function' ? btn.outlined(slotProps.data) : btn.outlined"
            :disabled="typeof btn.disabled === 'function' ? btn.disabled(slotProps.data) : btn.disabled"
            rounded
            size="small" 
            @click="emit('action', { event: btn.event, data: slotProps.data })"
          />
          </div>
        </template>
      </template>
    </Column>
  

  </DataTable>
</template> 
