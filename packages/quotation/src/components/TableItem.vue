<!--
      二次封装用 Table 表格
 -->
<template>
  <div class="data_table">
    <el-table
      v-bind="$attrs"
      :row-key="row - key"
      :data="tableData"
      border
      :row-class-name="rowClassName"
      @row-click="rowClickFun"
      @selection-change="handleSelectionChange"
      @select="handleSelect"
    >
      <template v-for="colItem of tableTitle">
        <el-table-column
          v-if="colItem && !colItem.hidden"
          v-bind="colItem"
          :key="colItem.prop"
          :type="colItem.type"
          :width="colItem.width"
          :align="colItem.align || 'left'"
          header-align="left"
          :prop="colItem.prop"
          :label-class-name="colItem.labelClassName"
          :fixed="colItem.fixed"
          :label="colItem.label"
          :formatter="(...res) => handleFormatter(colItem, ...res)(...res)"
        />
      </template>
    </el-table>
    <br />
    <!-- 简版分页控件 -->
    <!-- 简版分页控件 -->
    <div
      v-if="simplePagination && searchParams.total"
      class="pagination small-pagination"
    >
      <el-pagination
        background
        small
        :current-page="searchParams.currentPage"
        layout="prev, pager, next"
        :total="searchParams.total"
        :page-size="searchParams.pageSize"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    <div v-else-if="searchParams.total" class="pagination">
      <el-pagination
        background
        small
        :current-page="searchParams.currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="searchParams.pageSize"
        layout="total, sizes, prev, pager, next"
        :total="searchParams.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup name="elTableItem" lang="jsx">
const currentRow = ref({}) // 当前行数据
const multipleSelection = ref([])

// 点击选中的表格数据
const handleSelectionChange = (val) => {
  multipleSelection.value = val
}
defineExpose({ multipleSelection })
/**
 * 路径型prop处理
 * @param {*} propPath prop链式路径 例如 'xx.yy.zz'
 * @param {*} sourceObj 源对象
 * @param {*} baseProp prop的前缀。与propPath拼接。 例如：'tt'。 最终得到 'tt.xx.yy.zz'
 * @returns
 */
function initProp(propPath, sourceObj, baseProp) {
  if (!propPath || (propPath.indexOf('.') <= 0 && !baseProp))
    return { prop: propPath, o: sourceObj, k: propPath }
  if (baseProp) propPath = baseProp + '.' + propPath
  const propArr = propPath.split('.')
  let tempObj = sourceObj
  let tempKey = ''

  propArr.forEach((k, i) => {
    tempKey = k
    if (i !== propArr.length - 1) {
      if (!tempObj[k]) {
        Vue.set(tempObj, k, {})
      }
      tempObj = tempObj[k]
    }
  })
  return {
    prop: propPath,
    o: tempObj,
    k: tempKey
  }
}
function rowClickFun(row) {}
function rowClassName({ id }) {
  return multipleSelection.value.some((item) => item[props.rowKey] === id)
    ? 'disabled-row'
    : ''
  // return this.selection.some(item => item.id === id) ? 'disabled-row' : ''
}
function search(val, type) {
  function debounceWork(key, delay = 300) {
    const prevTime = sessionStorage.getItem(key)
    const now = new Date().getTime()

    if (!prevTime) {
      sessionStorage.setItem(key, now)
      return true
    } else {
      if (now > Number(prevTime) + delay) {
        sessionStorage.setItem(key, now)
        return true
      }
      return false
    }
  }

  if (!debounceWork('search', 500)) return
  let obj = {}
  if (type === 'current') {
    obj = {
      ...searchParams,
      currentPage: val
    }
  } else if (type === 'size') {
    obj = {
      ...searchParams,
      pageSize: val,
      currentPage: 1
    }
  } else if (type === 'filtervalue') {
    obj = {
      ...searchParams,
      ...val
    }
  }
  // const emit = defineEmits(['update:searchParams', ''])
  // this.$emit('update:searchParams', obj)
  // this.$emit('searchList', obj)
}

function handleSizeChange(val) {
  this.search(val, 'size')
}
function hintValue(value) {
  return value === '' || value === undefined || value === null ? '-' : value
}
const props = defineProps({
  // table表格表头
  tableTitle: {
    type: Array,
    required: true,
    default: () => []
  },
  // table表格数据
  tableData: {
    type: Array,
    required: true,
    default: () => []
  },
  initHeight: {
    type: Boolean,
    default: false
  },
  // 是否显示简单版分页控件
  simplePagination: {
    type: Boolean,
    default: false
  },
  // 搜索请求字段数据及表格分页数据
  searchParams: {
    type: Object,
    default: () => {
      return {
        total: 0
      }
    }
  },
  rowKey: {
    type: String,
    default: ''
  },
  selection: {
    type: Array,
    default: () => []
  }
})

function handleFormatter(colItem, row, column, cellValue, index) {
  if (typeof colItem.render === 'object') {
    return false
    const ops = { ...colItem.render }
    const prop = ops.prop || colItem.prop
    const compis = ops.is
    delete ops.is
    const { o, k } = initProp(prop, row)
    return () => {
      return (
        <CommComp
          class="form-item-comp"
          {...{ on: ops.on || {}, attrs: ops }}
          v-model={o[k]}
          compis={compis}
        ></CommComp>
      )
    }
  } else if (typeof colItem.render === 'function') {
    // 函数返回值为 配置对象。
    if (colItem.renderOps) {
      const ops = colItem.render(row, column, cellValue, index)
      const prop = ops.prop || colItem.prop
      const compis = ops.is
      delete ops.is
      const { o, k } = initProp(prop, row)
      return () => {
        return (
          <CommComp
            class="form-item-comp"
            {...{ on: ops.on || {}, attrs: ops }}
            v-model={o[k]}
            compis={compis}
          ></CommComp>
        )
      }
    } else {
      // 普通函数
      return colItem.render
    }
  } else {
    const { o, k } = initProp(colItem.prop, row)
    return (rows) => hintValue(o[k])
  }
}
</script>

<style>
.data_table {
  width: 100%;
}
.table-op span {
  font-size: 12px;
  margin-right: 6px;
  cursor: pointer;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}
</style>
