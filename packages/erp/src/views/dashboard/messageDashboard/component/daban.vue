<template>
  <qy-dialog
    :model-value="props.open"
    width="1400px"
    top="59px"
    destroy-on-close
    draggable
    :layout="false"
    @opened="init"
    @cancel="handleClosed"
  >
    <div class="px-10">
      <el-form
        class="grid grid-cols-2 items-start "
        ref="formRef"
        :label-width="100"
        :model="typeList"
        label-position="right"
      >
        <el-form-item label="大版No" prop="produceTypesetNo">
          <el-input
            v-model="typeList.produceTypesetNo"
            placeholder="请输入文件名称"
            disabled
          />
        </el-form-item>
        <el-form-item label="大版名" prop="typesetFileName">
          <el-input
            v-model="typeList.typesetFileName"
            placeholder="请输入文件名称"
            disabled
          />
        </el-form-item>
        <el-form-item label="工序" prop="processNameList">
          <el-input
            v-model="typeList.processNameList"
            placeholder="请输入文件名称"
            disabled
          />
        </el-form-item>
        <el-form-item label="工序类型" prop="processType">
          <el-input
            v-model="typeList.processType"
            placeholder="请输入文件名称"
            disabled
          />
        </el-form-item>
        <el-form-item label="材质" prop="skuName">
          <el-input
            v-model="typeList.skuName"
            placeholder="请输入文件名称"
            disabled
          />
        </el-form-item>
        <el-form-item label="未完成工艺" prop="unCompleteCraft">
          <el-input
            v-model="typeList.unCompleteCraft"
            placeholder="请输入文件名称"
            disabled
          />
        </el-form-item>
        <el-form-item label="创建人" prop="createUser">
          <el-input
            v-model="typeList.createUser"
            placeholder="请输入文件名称"
            disabled
          />
        </el-form-item>
        <el-form-item label="创建时间" prop="createTime">
          <el-input disabled v-model="typeList.createTime" />
        </el-form-item>
        <el-form-item label="大版图片" prop="typesetImage">
          <el-popover title="大版图片" :width="600" class="h-[200px] cursor-pointer" placement="right" trigger="click" >
            <template #reference>
              <el-image
                disabled
                :src="typeList.typesetImage"
                class="w-full h-[200px] cursor-pointer border border-gray-300 border-solid rounded"
              />
            </template>
            <el-image
              disabled
              :src="typeList.typesetImage"
              class="w-[500px] h-[500px]"
            />
          </el-popover>
        </el-form-item>
        <el-form-item label="大版状态" prop="typesetStatus">
          <el-input
            v-model="typeList.typesetStatus"
            disabled
          />
        </el-form-item>
      </el-form>
      <qy-table
        size="small"
        height="330px"
        :data="typeList.orderRelList"
        border
      >
        <recordCols />
      </qy-table>
    </div>
  </qy-dialog>
</template>

<script setup name="User" lang="jsx">
import to from 'await-to-js'
import { DianSanAPI } from '@api/index'
import { reactive, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, dayjs, ElLink } from 'element-plus'
import { RootAPI } from '@/api/system'
import { useCol, useHeight } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog/index.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  type: {
    type: String,
    default: null
  }
})

const typeList = ref([])

const { cols: recordCols } = useCol(
  [
    {
      label: '生产大单号',
      prop: 'produceTypesetNo'
    },
    {
      label: '订单编号',
      prop: 'orderNo',
      width: '120'
    },
    {
      label: '订单文件名',
      prop: 'orderFileName',
      width: '320'
    },
    {
      label: '设计编号',
      prop: 'designNo'
    },
    {
      label: '点三属性',
      prop: 'diansanCurprop',
      width: 400,
      render(h, { row }) {
        const prop = JSON.parse(row.diansanCurprop)
        return (
          <div class="grid grid-cols-2">
            {prop.cusProps
              ? Object.entries(prop.cusProps).map(([propName, propValue]) => {
                  return (
                    <div class="flex">
                      <div class="font-bold mr-2 whitespace-nowrap">
                        {propName}:
                      </div>
                      <div class="text-red-500">
                        {Array.isArray(propValue)
                          ? propValue.join(',')
                          : propValue}
                      </div>
                    </div>
                  )
                })
              : null}
          </div>
        )
      }
    },
    {
      label: '长',
      prop: 'prodLength',
      width: '60'
    },
    {
      label: '宽',
      prop: 'prodWidth',
      width: '60'
    },
    {
      label: '数量',
      prop: 'prodCount',
      width: '60'
    },
    {
      label: '图片',
      type: 'image',
      prop: 'fileUrl',
      image: {
        trigger: 'click'
      }
      // render(h, { row }) {
      //   return (
      //     <ElLink href={row.fileUrl} target="_blank" type="primary">
      //       查看
      //     </ElLink>
      //   )
      // }
    }
  ],
  { showOverflowTooltip: true }
)

const emit = defineEmits(['add', 'close'])

function handleClosed() {
  emit('close')
}

async function init() {
  const res = await DianSanAPI.getTypesetDetails({
    produceTypesetNo: props.type
  })
  typeList.value = res.data
}
</script>
