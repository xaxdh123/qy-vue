<template>
  <div>
    <div class="attribute-type-container">
      <el-row justify="space-between">
        <el-col :span="24">
          <proprietary-craft-attr
            :detail="props.detail"
            :config="props.config"
            @change="val => proprietaryCraftAttrRels =val"
          />
        </el-col>
      </el-row>
      <el-row justify="center">
        <el-col :span="24">
          <select-material
            :detail="props.detail"
            :config="props.config"
            @change="val => materialCraftAttrRels =val"
          />
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <logItem v-if="isReadOnly" :code="CODE_ENUM.CRAFT_CODE +'-'+ detail.effectCraftCode" />
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script setup>
import proprietaryCraftAttr from './proprietaryCraftAttrRels.vue'
import selectMaterial from './selectMaterialAttribute'
import logItem from '@/components/Log'
import { CODE_ENUM } from '@qiyin/enum'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  config: {
    type: Array,
    default: () => []
  }
})
const route = useRoute()
const isReadOnly = computed(() => route.name === ROUTE_NAME_ENUM.CRAFT_DETAIL_ROUTE)
const proprietaryCraftAttrRels = ref([])
const materialCraftAttrRels = ref([])
watch(() => materialCraftAttrRels.value, () => {
  console.log(materialCraftAttrRels.value)
})
defineExpose({
  getForm () {
    return {
      proprietaryCraftAttrRels: proprietaryCraftAttrRels.value,
      materialCraftAttrRels: materialCraftAttrRels.value
    }
  }
})

</script>
<style lang="scss" scoped>
.multi-default {
 border: 1px solid #cccccc;
 padding: 4px 12px;
 border-radius: 4px;
 width: 100%;
 min-height: 32px;
 > * {
  margin-right: 6px;
 }
}
.append-header {
  display: flex;
  align-items: center;
  h2 {
    margin-left: 6px;
  }
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;

}
.table-btn {
  width: 100%;
  text-align: right;
  margin-bottom: 6px;
}
</style>
