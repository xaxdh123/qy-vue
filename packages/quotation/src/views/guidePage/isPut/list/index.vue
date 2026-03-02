<template>
  <el-table
    :data="props.data"
    row-key="finishedProductCode"
    border
    default-expand-all
    lazy
  >
    <el-table-column type="expand">
      <template #default="scope">
        <el-table
          :data="scope.row.expansionList"
          v-if="scope.row.expansionList.length"
          row-key="expansionCode"
          default-expand-all
          border
          lazy
          style="width: 96%; margin: 0 auto"
        >
          <el-table-column type="expand">
            <template #default="innerScope">
              <el-table
                :data="innerScope.row.formulaVOList"
                v-if="innerScope.row.formulaVOList.length"
                row-key="expansionFormulaCode"
                @selection-change="
                  (val) => handleSelectionChange(val, scope.row, innerScope.row)
                "
                border
                lazy
                style="width: 96%; margin: 0 auto"
              >
                <el-table-column type="selection" width="55" />

                <el-table-column
                  label="展开公式编码"
                  prop="expansionFormulaCode"
                />
                <el-table-column
                  label="展开公式名称"
                  prop="expansionFormulaName"
                />
                <el-table-column label="插拼接口">
                  <template #default="{ row }">
                    <el-select
                      v-model="row.putTogetherSideCode"
                      @change="
                        (val) => handlePutTogetherSideCodeChange(val, row)
                      "
                      placeholder="请选择类型"
                      class="type"
                    >
                      <el-option
                        :label="row.widthFormulaName"
                        :value="row.widthFormulaCode"
                      />
                      <el-option
                        :label="row.lengthFormulaName"
                        :value="row.lengthFormulaCode"
                      />
                    </el-select>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </el-table-column>
          <el-table-column label="展开方式编码" prop="expansionCode" />
          <el-table-column label="展开方式名称" prop="expansionName" />
          <el-table-column label="说明" prop="expansionDescription" />
        </el-table>
      </template>
    </el-table-column>

    <el-table-column
      align="center"
      label="编号"
      prop="finishedProductCode"
      show-overflow-tooltip
    >
    </el-table-column>

    <el-table-column
      align="center"
      label="名称"
      prop="finishedProductName"
      show-overflow-tooltip
    >
    </el-table-column>
  </el-table>
</template>

<script setup>
import { ref, watchEffect, reactive, onMounted } from 'vue'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
})

const handlePutTogetherSideCodeChange = (val, row) => {
  console.log(val, row, 3213312132)
}

// 使用 reactive 替代 ref 获得更好的响应性
const selectedItems = reactive(new Map())

onMounted(() => {
  // console.log('props/data', props.data)
  // // 遍历数据，自动勾选有值的插拼接口
  // props.data.forEach((product) => {
  //   product.expansionList?.forEach((expansion) => {
  //     expansion.formulaVOList?.forEach((formula) => {
  //       console.log('formula', formula)
  //       if (formula.putTogetherSideCode) {
  //         selectedItems.set(
  //           `${product.finishedProductCode}-${expansion.expansionCode}`,
  //           {
  //             parentProductCode: product.finishedProductCode,
  //             expansionCode: expansion.expansionCode,
  //             expansionFormulaCode: formula.expansionFormulaCode,
  //             putTogetherSideCode: formula.putTogetherSideCode
  //           }
  //         )
  //       }
  //     })
  //   })
  // })
})

// 深度监听选中项变化
watchEffect(() => {
  // 自动同步最新数据到 Map
  Array.from(selectedItems.values()).forEach((group) => {
    // console.log('group', group)
    group.selected = group.selected.map((item) => {
      console.log(item)
      // 通过原始数据路径查找最新值
      const parent = props.data.find(
        (p) => p.finishedProductCode === item.parentProductCode
      )
      const expansion = parent?.expansionList?.find(
        (e) => e.expansionCode === item.expansionCode
      )
      const currentItem = expansion?.formulaVOList?.find(
        (f) => f.expansionFormulaCode === item.expansionFormulaCode
      )

      return currentItem ? { ...currentItem, ...item } : item
    })
  })
})

// 处理选择变化（优化版本）
const handleSelectionChange = (selected, parentRow, currentRow) => {
  const uniqueKey = `${parentRow.finishedProductCode}-${currentRow.expansionCode}`

  // 如果没有选中项，则删除该组
  if (selected.length === 0) {
    selectedItems.delete(uniqueKey)
    return
  }

  // 创建包含响应式引用的新对象
  const newSelected = selected.map((item) => {
    return reactive({
      ...item,
      parentProductCode: parentRow.finishedProductCode,
      expansionCode: currentRow.expansionCode,
      // 保持原始数据引用
      __raw: item
    })
  })

  selectedItems.set(uniqueKey, {
    parent: parentRow,
    current: currentRow,
    selected: newSelected
  })

  console.log('123123123', parentRow, selectedItems)
}

// 暴露方法（优化版本）
defineExpose({
  getSelectedItems: () => {
    return Array.from(selectedItems.values())
      .flatMap((v) => v.selected)
      .map((item) => ({
        ...item.__raw, // 返回原始数据引用
        parentProductCode: item.parentProductCode,
        expansionCode: item.expansionCode
      }))
  }
})
</script>

<style lang="scss" scoped>
.type {
  margin: 0;
  width: 100%;
}
</style>
