<template>
  <el-dialog
    @close="close"
    v-model="props.attrListFlag"
    @open="init"
    title="选择属性"
    close-on-press-escape
    align-center
    draggable
    z-index="2000"
  >
    <el-row
      ><div class="selected-attrs">
        <span>已选属性</span>
        <div v-if="selection.length" class="tag-wrapper">
          <draggable
            v-model="selection"
            item-key="code"
            class="cursor-move"
            @start="drag = true"
            @end="drag = false"
          >
            <template #item="{ element }" @click="elem(element)">
              <el-tag
                closable
                style="margin-right: 6px"
                @close="handleCloseTag(element)"
              >
                {{ element.attrLimitDisplayValue }}
              </el-tag>
            </template>
          </draggable>
        </div>
        <div v-else class="none">无</div>
      </div></el-row
    >

    <el-table
      :data="tableData"
      border="1px solid #333"
      style="width: 100%; margin-top: 30px"
      max-height="350px"
      @selection-change="handleSelectionChange"
      ref="tableRef"
      @row-click="selectRow"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column
        label="出参值"
        prop="attrLimitDevelopValue"
        align="center"
      />
      <el-table-column
        label="显示值"
        prop="attrLimitDisplayValue"
        align="center"
      />
    </el-table>

    <el-row justify="end" style="margin-top: 20px">
      <el-button type="primary" @click="save">确定</el-button>
      <el-button @click="close">取消</el-button>
    </el-row>
  </el-dialog>
</template>
<script setup>
import { ref, reactive, defineProps, defineEmits, nextTick } from 'vue'
import draggable from 'vuedraggable'
import { useRoute } from 'vue-router'
import TechnologyAPI from '@/api/__generated__/Technology'

const { getCraftAttr } = TechnologyAPI
const props = defineProps({
  attrListFlag: {
    type: Boolean,
    default: true
  },
  selectData: {
    type: Array,
    default: []
  }
})
const emit = defineEmits()
const route = useRoute()
const tableRef = ref()
const tableData = ref([])
const selection = ref([])
const getMaterial = async () => {
  const { data } = await getCraftAttr({ code: route.query.code })
  tableData.value = []
  if (data.proprietaryCraftAttrRels) {
    data.proprietaryCraftAttrRels.map((item) => {
      tableData.value.push(...item.basicAttributeLimitList)
    })
  }
  if (data.requiredAttrRel) {
    tableData.value.push(...data.requiredAttrRel.basicAttributeLimitList)
  }
  tableData.value.map((item, index) => {
    if (item.attrLimitDevelopValue == '$$_EMPTY') {
      tableData.value.splice(index, 1)
    }
  })
  if (selection.value.length) {
    tableData.value.map((item) => {
      if (item.attrLimitDevelopValue == '$$_EMPTY') {
        tableData.value.splice(index, 1)
      }

      selection.value.map((item2) => {
        if (item.attrLimitDevelopValue == item2.attrLimitDevelopValue) {
          nextTick(() => {
            tableRef.value.toggleRowSelection(item, true)
          })
        }
      })
    })
  }
}

const handleCloseTag = (element) => {
  selection.value = selection.value.filter(
    (i) => i.attrLimitDevelopValue != element.attrLimitDevelopValue
  )
  const selectedRows = tableRef.value.getSelectionRows()
  const row = selectedRows.find(
    (i) => i.attrLimitDevelopValue === element.attrLimitDevelopValue
  )
  if (row) tableRef.value.toggleRowSelection(row, false)
}

const close = () => {
  emit('close')
}
const selectRow = (row) => {
  if (selection.value.length) {
    let arr = selection.value.filter(
      (i) => i.attrLimitDevelopValue == row.attrLimitDevelopValue
    )
    if (arr.length) {
      tableRef.value.toggleRowSelection(row, false)
    } else {
      tableRef.value.toggleRowSelection(row, true)
    }
  } else {
    tableRef.value.toggleRowSelection(row, true)
  }
}
const init = () => {
  selection.value = props.selectData
  getMaterial()
}

const handleSelectionChange = (val) => {
  selection.value = val
}

const save = () => {
  emit('saveAttr', selection.value)
}
</script>
<style lang="scss" scoped>
.tag-wrapper {
  display: inline-block;
  margin-left: 20px;
}
.input {
  width: 200px;
  height: 32px;
  margin-right: 10px;
}
.none {
  display: inline-block;
  margin-left: 10px;
  height: 24px;
}
.classify {
  height: 50px;
}
.table {
  width: 90%;
  margin: 0 auto;
}
.cate {
  margin-left: 8px;
  margin-right: 8px;
}
.m-2 {
  width: 200px;
}
</style>
