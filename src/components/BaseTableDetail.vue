<template>
    <div class="card space-y-3">
        <Button label="Add Row" icon="pi pi-plus" @click="addRow" />

        <DataTable
            :value="localValue"
            tableStyle="min-width: 60rem"
            editMode="cell"
            class="editable-table"
        >
            <template v-for="col in columns" :key="col.field">
                <Column
                    :field="col.field"
                    :header="col.header"
                    :editable="col.editable"
                >
                    <template #editor="slotProps">
                        <component
                            :is="getEditorType(col.editor)"
                            v-model="slotProps.data[col.field]"
                            class="w-full"
                            v-bind="col.editorOptions"
                        />
                    </template>
                </Column>
            </template>

            <Column
                header="Actions"
                headerStyle="width: 5rem"
                bodyStyle="text-align: center"
                :body="(_, { rowIndex }) => h(Button, { icon: 'pi pi-trash', severity: 'danger', text: true, onClick: () => removeRow(rowIndex) })"
            />
        </DataTable>

        <div class="flex justify-end">
            <Button label="Save" icon="pi pi-save" class="mt-3" @click="submitForm" />
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, h, toRaw, watch } from 'vue';
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import InputMask from 'primevue/inputmask';
import Dropdown from 'primevue/dropdown';
import Calendar from 'primevue/calendar';
import Button from 'primevue/button';

import '@/assets/styles.scss'

const props = defineProps({
    value: Array,
    columns: Array
});

const emit = defineEmits(['submit']);

const localValue = ref([...props.value]);

watch(() => props.value, (val) => {
    localValue.value = [...val];
});

function getEditorType(type) {
    switch (type) {
        case 'number':
            return InputNumber;
        case 'mask':
            return InputMask;
        case 'dropdown':
            return Dropdown;
        case 'calendar':
            return Calendar;
        case 'text':
        default:
            return InputText;
    }
}

function addRow() {
    const newRow = {};
    props.columns.forEach(col => newRow[col.field] = col.default || '');
    localValue.value.push(newRow);
}

function removeRow(index) {
    localValue.value.splice(index, 1);
}

function submitForm() {
    emit('submit', toRaw(localValue.value));
}
</script>
