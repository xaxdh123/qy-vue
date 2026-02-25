<template v-if="props.open">
  <qy-dialog
    :model-value="!!props.open"
    width="90vw"
    title="拼版方式测试"
    :layout="false"
    destroy-on-close
    append-to-body
    align-center
    draggable
    @closed="handleClosed"
  >
    <el-table border :data="props.widgetHeader.modeExpansionVOList">
      <cols />
    </el-table>
  </qy-dialog>
  <qy-dialog
    :model-value="!!danpinRow"
    width="80vw"
    title="单拼公式列表"
    :layout="false"
    align-center
    append-to-body
    draggable
    @closed="danpinRow = null"
  >
    <el-table border :data="danpinRow">
      <danpin-cols />
    </el-table>
  </qy-dialog>
  <qy-dialog
    :model-value="!!chapinRow"
    width="80vw"
    title="插拼公式列表"
    align-center
    :layout="false"
    append-to-body
    draggable
    @closed="chapinRow = null"
  >
    <el-table border :data="chapinRow">
      <chapin-expand-size-cols />
    </el-table>
  </qy-dialog>
  <qy-dialog
    :model-value="!!chapinFinalSizeRow"
    width="80vw"
    title="插拼组合列表"
    align-center
    :layout="false"
    append-to-body
    draggable
    @closed="chapinFinalSizeRow = null"
  >
    <el-table border :data="chapinFinalSizeRow">
      <chapin-expand-final-size-cols />
    </el-table>
  </qy-dialog>
</template>
<script setup lang="jsx">
import { useCol } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'

const emit = defineEmits(['close'])

const danpinRow = ref(null)
const chapinRow = ref(null)
const chapinFinalSizeRow = ref(null)

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  widgetHeader: {
    type: Object,
    default: null
  }
})

const { cols } = useCol([
  {
    label: '组合部件',
    prop: 'groupProductName'
  },
  {
    label: '拼版方式',
    prop: 'modeTypeValue'
  },
  {
    label: '展开方式',
    prop: 'modeExpansionResult'
  },
  {
    label: '展开尺寸',
    prop: 'sizeExpansionResult',
    render(h, { row }) {
      return (
        <ElButton
          type="primary"
          text
          link
          onClick={() => {
            if (row.modeType === 'MODE_SINGLE_SPLICE') {
              danpinRow.value = row.expansionFormulaNodeList
            } else {
              chapinRow.value = row.putTogetherFormulaVO.chooseRelNodeList
            }
          }}
        >
          {row.sizeExpansionResult}
        </ElButton>
      )
    }
  },
  {
    label: '结果尺寸',
    prop: 'finalSizeResult',
    render(h, { row }) {
      return (
        <ElButton
          type="primary"
          text
          link
          onClick={() => {
            if (row.modeType === 'MODE_SINGLE_SPLICE') {
              danpinRow.value = row.expansionFormulaNodeList
            } else {
              chapinFinalSizeRow.value = [row.putTogetherFormulaVO]
            }
          }}
        >
          {row.finalSizeResult}
        </ElButton>
      )
    }
  }
])

const { cols: danpinCols } = useCol([
  {
    label: '部件',
    prop: 'productName'
  },
  {
    label: '长',
    prop: 'lengthFormulaResultVO.formulaName'
  },
  {
    label: '长详情',
    prop: 'lengthFormulaResultVO.formulaResultDetail'
  },
  {
    label: '长值',
    prop: 'length'
  },
  {
    label: '宽',
    prop: 'widthFormulaResultVO.formulaName'
  },
  {
    label: '宽详情',
    prop: 'widthFormulaResultVO.formulaResultDetail'
  },
  {
    label: '宽值',
    prop: 'width'
  }
])

const { cols: chapinExpandSizeCols } = useCol([
  {
    label: '部件',
    prop: 'finishedProductName'
  },
  {
    label: '插拼边',
    prop: 'sideFormulaResultVO.formulaName'
  },
  {
    label: '插拼边详情',
    prop: 'sideFormulaResultVO.formulaResultDetail'
  },
  {
    label: '插拼边值',
    prop: 'sideFormulaResultVO.formulaResultPrice'
  },
  {
    label: '未插拼边公式',
    prop: 'nonSideFormulaResultVO.formulaName'
  },
  {
    label: '未插拼边详情',
    prop: 'nonSideFormulaResultVO.formulaResultDetail'
  },
  {
    label: '宽值',
    prop: 'nonSideFormulaResultVO.formulaResultPrice'
  }
])

const { cols: chapinExpandFinalSizeCols } = useCol([
  {
    label: '插拼组合名',
    prop: 'putTogetherName'
  },
  {
    label: '插拼边结果公式',
    prop: 'resultFormulaResultVO.formulaName'
  },
  {
    label: '插拼边结果详情',
    prop: 'resultFormulaResultVO.formulaResultDetail'
  },
  {
    label: '插拼边值',
    prop: 'resultFormulaResultVO.formulaResultPrice'
  },
  {
    label: '插拼间隙公式',
    prop: 'spaceFormulaResultVO.formulaName'
  },
  {
    label: '插拼间隙详情',
    prop: 'spaceFormulaResultVO.formulaResultDetail'
  },
  {
    label: '未插拼边公式',
    prop: 'maxFormulaResultVO.formulaName'
  },
  {
    label: '未插拼边详情',
    prop: 'maxFormulaResultVO.formulaResultDetail'
  },
  {
    label: '未插拼边值',
    prop: 'maxFormulaResultVO.formulaResultPrice'
  }
])

function handleClosed() {
  emit('close')
}
</script>
