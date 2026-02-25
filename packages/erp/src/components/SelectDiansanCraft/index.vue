<template>
  <append-dialog
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择工艺"
    :selection="props.single ? 'single' : 'multi'"
    :query="DianSanAPI.getDsCraftPage"
    :table-props="{
      height: '530'
    }"
    tag-name="craftName"
    main-key="craftId"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <cols />
    </template>
  </append-dialog>
</template>

<script setup name="SelectDiansanCraft" lang="ts">
import { DianSanAPI } from '@api/index'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import { useCol } from '@qiyin/hooks'
// interface

type PropsType = {
  /**
   * 是否打开
   */
  open: boolean
  /**
   * 已选中的
   */
  defaultCodes?: string[]
  single?: boolean
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => [],
  single: true
})

const { cols } = useCol(
  [
    {
      label: 'id',
      prop: 'craftId',
      width: 75
    },
    {
      label: '工艺名称',
      prop: 'craftName'
    },
    {
      label: '工艺编码',
      prop: 'craftCode'
    }, {
      label: '属性类型',
      prop: 'craftType',
      formatter(row) {
        return row.craftType === '0' ? '无属性' : '1个数字属性'
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  emit('add', state.selection)
}
</script>
