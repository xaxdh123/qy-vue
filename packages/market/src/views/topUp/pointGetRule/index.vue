<template>
  <div>
    <el-row justify="center">
      <el-col :span="18">
        <div class="append-header">
          <!-- <router-link
          :to="{ name:  }"
          style="display: flex"
          class="hover:text-blue-500 transition-colors"
        >
        </router-link> -->

          <h1>积分获取规则</h1>
        </div>

        <el-row justify="space-between" class="mt-10">
          <div class="text-xl">充值获取积分：</div>
          <div>
            <el-button
              type="primary"
              @click="addTableData(1)"
              :disabled="onlyready"
              >新增</el-button
            >
            <el-button
              type="danger"
              @click="delList(1)"
              :disabled="selection.length == 0"
              >批量删除</el-button
            >
          </div>
        </el-row>
        <el-row>
          <el-col
            ><el-table
              ref="multipleTableRef"
              :data="tableData"
              style="width: 100%; margin-top: 20px"
              @selection-change="handleSelectionChange"
              :border="true"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column
                label="id"
                property="id"
                align="center"
                width="60"
              />
              <el-table-column
                label="起始值(元)"
                property="startNum"
                align="center"
              >
                <template #default="{ row }">
                  <div>
                    <div v-if="!row.flag">{{ row.startNum }}</div>
                    <el-input v-model="row.num1" type="number" v-else />
                  </div>
                </template>
              </el-table-column>
              <el-table-column
                label="截止值(元)"
                property="endNum"
                align="center"
              >
                <template #default="{ row }">
                  <div>
                    <div v-if="!row.flag">{{ row.endNum }}</div>
                    <el-input type="number" v-model="row.num2" v-else />
                  </div>
                </template>
              </el-table-column>
              <el-table-column
                label="单位值(元/积分)"
                property="perValue"
                align="center"
              >
                <template #default="{ row }">
                  <div>
                    <div v-if="!row.flag">{{ row.perValue }}</div>
                    <el-input type="number" v-model="row.num3" v-else />
                  </div>
                </template>
              </el-table-column>
              <el-table-column
                label="起步值"
                property="startValue"
                align="center"
              >
                <template #default="{ row }">
                  <div>
                    <div v-if="!row.flag">{{ row.startValue }}</div>
                    <el-input type="number" v-model="row.num4" v-else />
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center">
                <template #default="{ row, $index }">
                  <div v-if="!row.flag">
                    <span
                      class="text-blue-500 cursor-pointer mr-2"
                      @click="editTable(row, $index)"
                      >编辑</span
                    >
                    <span
                      class="text-blue-500 cursor-pointer mr-2"
                      @click="copyTable(1, row, $index)"
                      >复制</span
                    ><span
                      @click="del(1, row, $index)"
                      class="cursor-pointer mr-2 text-red-500"
                      >删除</span
                    >
                  </div>
                  <div v-else>
                    <span
                      @click="saveTable(row)"
                      class="cursor-pointer mr-2 text-blue-500"
                      >确定</span
                    ><span
                      @click="cancel(1, row, $index)"
                      class="cursor-pointer mr-2 text-red-500"
                      >取消</span
                    >
                  </div>
                </template>
              </el-table-column>
            </el-table></el-col
          ></el-row
        >
        <el-row justify="space-between" class="mt-14">
          <div class="text-xl">下单获取积分：</div>
          <div>
            <el-button type="primary" @click="addTableData(2)">新增</el-button>
            <el-button
              type="danger"
              @click="delList(2)"
              :disabled="selection2.length == 0"
              >批量删除</el-button
            >
          </div>
        </el-row>
        <el-row>
          <el-col
            ><el-table
              ref="multipleTableRef"
              :data="tableData2"
              style="width: 100%; margin-top: 20px"
              @selection-change="handleSelectionChange2"
              :border="true"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column
                label="id"
                property="id"
                align="center"
                width="60"
              />
              <el-table-column
                label="起始值(元)"
                property="startNum"
                align="center"
              >
                <template #default="{ row }">
                  <div>
                    <div v-if="!row.flag">{{ row.startNum }}</div>
                    <el-input v-model="row.num1" type="number" v-else />
                  </div>
                </template>
              </el-table-column>
              <el-table-column
                label="截止值(元)"
                property="endNum"
                align="center"
              >
                <template #default="{ row }">
                  <div>
                    <div v-if="!row.flag">{{ row.endNum }}</div>
                    <el-input type="number" v-model="row.num2" v-else />
                  </div>
                </template>
              </el-table-column>
              <el-table-column
                label="单位值(元/积分)"
                property="perValue"
                align="center"
              >
                <template #default="{ row }">
                  <div>
                    <div v-if="!row.flag">{{ row.perValue }}</div>
                    <el-input type="number" v-model="row.num3" v-else />
                  </div>
                </template>
              </el-table-column>
              <el-table-column
                label="起步值"
                property="startValue"
                align="center"
              >
                <template #default="{ row }">
                  <div>
                    <div v-if="!row.flag">{{ row.startValue }}</div>
                    <el-input type="number" v-model="row.num4" v-else />
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center">
                <template #default="{ row, $index }">
                  <div v-if="!row.flag">
                    <span
                      class="text-blue-500 cursor-pointer mr-2"
                      @click="editTable(row, $index)"
                      >编辑</span
                    >
                    <span
                      class="text-blue-500 cursor-pointer mr-2"
                      @click="copyTable(2, row, $index)"
                      >复制</span
                    ><span
                      @click="del(2, row, $index)"
                      class="cursor-pointer mr-2 text-red-500"
                      >删除</span
                    >
                  </div>
                  <div v-else>
                    <span
                      @click="saveTable(row)"
                      class="cursor-pointer mr-2 text-blue-500"
                      >确定</span
                    ><span
                      @click="cancel(2, row, $index)"
                      class="cursor-pointer mr-2 text-red-500"
                      >取消</span
                    >
                  </div>
                </template>
              </el-table-column>
            </el-table></el-col
          ></el-row
        >
      </el-col>
    </el-row>
  </div>
</template>
<script setup name="PointGetRule">
import { useBottomBar } from '@qiyin/hooks'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import IntegralAPI from '@/api/__generated__/Integral.ts'
const submitLoading = ref(false)
const selection = ref([])
const selection2 = ref([])
const tableData = ref([])
const tableData2 = ref([])
useBottomBar((h) => {
  return h('div', {}, [
    h(
      ElButton,
      {
        type: 'primary',
        loading: submitLoading.value,
        onClick() {
          save()
        }
      },
      { default: () => '提交' }
    )
  ])
})
const addTableData = (type) => {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  if (type === 1) {
    if (tableData.value.length) {
      let obj = {
        startNum: tableData.value[tableData.value.length - 1].startNum,
        num1: tableData.value[tableData.value.length - 1].startNum,
        endNum: tableData.value[tableData.value.length - 1].endNum,
        num2: tableData.value[tableData.value.length - 1].endNum,
        perValue: tableData.value[tableData.value.length - 1].perValue,
        num3: tableData.value[tableData.value.length - 1].perValue,
        startValue: tableData.value[tableData.value.length - 1].startValue,
        num4: tableData.value[tableData.value.length - 1].startValue,
        flag: true,
        code: id
      }

      tableData.value.push(obj)
    } else {
      let obj = {
        startNum: 0,
        endNum: 0,
        resultValue: 0,
        num1: 0,
        num2: 0,
        num3: 0,
        num4: 0,
        flag: true,
        code: id
      }
      tableData.value.push(obj)
    }
  } else {
    if (tableData2.value.length) {
      let obj = {
        startNum: tableData2.value[tableData.value.length - 1].startNum,
        num1: tableData2.value[tableData.value.length - 1].startNum,
        endNum: tableData2.value[tableData.value.length - 1].endNum,
        num2: tableData2.value[tableData.value.length - 1].endNum,
        perValue: tableData2.value[tableData.value.length - 1].perValue,
        num3: tableData2.value[tableData.value.length - 1].perValue,
        startValue: tableData2.value[tableData.value.length - 1].startValue,
        num4: tableData2.value[tableData.value.length - 1].startValue,
        flag: true,
        code: id
      }

      tableData2.value.push(obj)
    } else {
      let obj = {
        startNum: 0,
        endNum: 0,
        resultValue: 0,
        num1: 0,
        num2: 0,
        num3: 0,
        num4: 0,
        flag: true,
        code: id
      }
      tableData2.value.push(obj)
    }
  }
}
const editTable = (val, i) => {
  val.isEdit = true
  val.flag = true
  val.num1 = val.startNum
  val.num2 = val.endNum
  val.num3 = val.perValue
  val.num4 = val.startValue
}
const delList = (type) => {
  if (type === 1) {
    selection.value.map((item) => {
      tableData.value = tableData.value.filter((i) => i.code != item.code)
    })
  } else {
    selection2.value.map((item) => {
      tableData2.value = tableData2.value.filter((i) => i.code != item.code)
    })
  }
}
const cancel = (type, val, i) => {
  if (type === 1) {
    if (val.isEdit) {
      val.flag = false
    } else {
      tableData.value.splice(i, 1)
    }
  } else {
    if (val.isEdit) {
      val.flag = false
      console.log(val)
    } else {
      tableData2.value.splice(i, 1)
    }
  }
}
const del = (type, val, i) => {
  if (type === 1) {
    tableData.value = tableData.value.filter((i) => i.code != val.code)
  } else {
    tableData2.value = tableData2.value.filter((i) => i.code != val.code)
  }
}
const saveTable = (val) => {
  val.startNum = val.num1
  val.endNum = val.num2
  val.perValue = val.num3
  val.startValue = val.num4
  val.flag = false
}
const copyTable = (type, val, i) => {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  const obj = JSON.parse(JSON.stringify(val))
  obj.code = id
  obj.flag = true
  obj.isEdit = false
  obj.num1 = obj.startNum
  obj.num2 = obj.endNum
  obj.num3 = obj.perValue
  obj.num4 = obj.startValue
  if (type === 1) {
    tableData.value.splice(i + 1, 0, obj)
  } else {
    tableData2.value.splice(i + 1, 0, obj)
  }
}
const handleSelectionChange = (val) => {
  selection.value = val
}
const handleSelectionChange2 = (val) => {
  selection2.value = val
}
const getList = async () => {
  const res = await IntegralAPI.getProduceList()

  tableData.value = res.data.rechargeList

  tableData2.value = res.data.consumeList
  tableData.value.map((item) => {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
    item.code = id
    item.startNum = item.startNum / 100
    item.endNum = item.endNum / 100
    item.startValue = item.startValue
  })
  tableData2.value.map((item) => {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
    item.code = id
    item.startNum = item.startNum / 100
    item.endNum = item.endNum / 100
    item.startValue = item.startValue
  })
}
const save = async () => {
  const body = {
    rechargeList: tableData.value,
    consumeList: tableData2.value
  }
  body.rechargeList.map((item) => {
    item.integralProduceType = 'GC-TRAD-RA'
    item.startNum = item.startNum * 100
    item.endNum = item.endNum * 100
    item.startValue = item.startValue
  })
  body.consumeList.map((item) => {
    item.integralProduceType = 'GC-TRAD-CM'
    item.startNum = item.startNum * 100
    item.endNum = item.endNum * 100
    item.startValue = item.startValue
  })

  const res = await IntegralAPI.updateProduce(body)
  if (res.code === 200) {
    ElMessage.success('编辑积分获取规则成功')
    getList()
  }
}
getList()
</script>
<style scoped lang="scss">
.append-header {
  display: flex;
  align-items: center;

  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}
</style>
