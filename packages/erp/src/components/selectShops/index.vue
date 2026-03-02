<template>
  <Dialog
    :open="props.open"
    :query="ShopAPI.getErpShopList"
    :tagName="'shopName'"
    :mainKey="'id'"
    :selection="props.selection"
    :title="'选择店铺'"
    searchKey="shopName"
    @close="emit('close')"
    @submit="save"
    :selected="selected"
  >
    <template v-slot:cols>
      <el-table-column label="id" align="center" property="id" />

      <el-table-column property="shopName" label="店铺名称" align="center" />
      <el-table-column property="shopCode" label="店铺编码" align="center" />
      <el-table-column property="merchName" label="归属平台" align="center" />
      <el-table-column property="createByName" label="创建人" align="center" />
    </template>
  </Dialog>
</template>
<script setup>
import { ShopAPI } from '@api/index'
import Dialog from '@qiyin/components/Dialog'
import { usePaginationSelect } from '@qiyin/hooks'
import { ref, defineProps, defineEmits } from 'vue'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  defaultCodes: {
    type: Array,
    default: []
  },
  selection: {
    type: String,
    default: 'single'
  }
})
const emit = defineEmits()
const selected = ref([])
const save = ({ selection }) => {
  emit('save', selection)
}
const init = () => {
  selected.value = JSON.parse(JSON.stringify(props.defaultCodes))
}
init()
</script>
