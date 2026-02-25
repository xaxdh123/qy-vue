<template>
    <div v-compute class="flex justify-end mb-2">
        <el-button 
         plain 
         @click="handleAdd"
         type="primary" 
         class="w-15 ml-2">
            新增
        </el-button>
        <el-button 
         plain 
         type="danger" 
         @click="handleDelete"
         class="w-15 ml-2">
            删除
        </el-button>
    </div>
    <qy-table
     ref="tableRef"
     v-compute.target
     v-loading="loading"
     :data="list"
     border
     :height="600"
     height="100%"
     tooltip-effect="dark"
     row-key="patId"
     @selection-change="handleSelect"
     >
        <cols />
    </qy-table>
</template>
<script setup lang="jsx">
import { ref } from 'vue'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import { ErpProduceWareOrdersAPI } from '@api/index'
import qyDialog from '@qiyin/components/qyDialog'
import { timeFormat, YYYYMMDD } from "@qiyin/utils";
import to from 'await-to-js'
import Edit from './components/edit.vue'
const list = ref([])
const editRef = ref({
    patId: '',
    wareOrders: ''
})
const loading = ref(false)
const selection = ref([])
const createInstance = useCreateInstance()
const { cols } = useCol(
    [   
        {
            type: 'selection',
            width: 40
            },
            {
                prop: 'orderName',
                label: '配货单号',
                width: 400
            },
            {
                prop: 'wareOrders',
                label: '配货商品'
            },
            {
                prop: 'createTime',
                width: 160,
                formatter: timeFormat,
                label: '创建时间'
            },
            {
                prop: 'createUserName',
                width: 100,
                label: '创建人'
            },
            ,
            {
                label: '操作',
                type: 'menu',
                width: 80,
                menus: [
                    {
                        label: '修改',
                        async function({ row }) {
                            handleEdit(row)
                        }
                    },
                    {
                        label: '删除',
                        async function({ row }) {
                            ElMessageBox({
                                title: '删除',
                                message: '确认删除选中的配货单吗？',
                                type: 'warning',
                                showCancelButton: true,
                                confirmButtonText: '确认',
                                cancelButtonText: '取消',
                                beforeClose: async (action, instance, done) => {
                                    if (action === 'confirm') {
                                        const [err, res] = await to(ErpProduceWareOrdersAPI.deleteWareOrders([row.id]))
                                        if (!err) {
                                            ElMessage.success('删除成功')
                                            done()
                                            await init()
                                        } else {
                                            ElMessage.error(res.msg)
                                        }
                                    } else {
                                        done()
                                    }
                                }
                            })
                        }
                    }
                ]
            }
        ],
    {
        showOverflowTooltip: true
    }
)
function handleSelect(val) {
    selection.value = val
}
function handleEdit(detail = null) {
    const { destroy } = createInstance(
    <qyDialog
      width="40vw"
      modelValue={true}
      show-fullscreen={true}
      title="修改配货"
      onCancel={() => destroy()}
      onConfirm={ async () => {
        await editRef.value.save()
        await init()
        destroy()
      }}
    >
        <Edit ref={editRef} detail={detail} />
    </qyDialog>
    )
}
function handleDelete() {
    ElMessageBox({
        title: '删除',
        message: '确认删除选中的配货单吗？',
        type: 'warning',
        showCancelButton: true,
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        beforeClose: async (action, instance, done) => {
            if (action === 'confirm') {
                const [err, res] = await to(ErpProduceWareOrdersAPI.deleteWareOrders(selection.value.map(item => item.id)))
                if (!err) {
                    ElMessage.success('删除成功')
                    done()
                    await init()
                } else {
                    ElMessage.error(res.msg)
                }
            } else {
                done()
            }
        }
    })
}
function handleAdd() {
    const { destroy } = createInstance(
    <qyDialog
      width="40vw"
      modelValue={true}
      show-fullscreen={true}
      title="新增配货"
      onCancel={() => destroy()}
      onConfirm={ async () => {
        await editRef.value.save()
        await init()
        destroy()
      }}
    >
        <Edit ref={editRef} />
    </qyDialog>
  )
}
async function init() {
    const [err, res] = await to(
        ErpProduceWareOrdersAPI.getWareOrderList()
    )
    if (!err) {
        list.value = res?.data
    }
}
init()
defineExpose({
    selection
})
</script>
<style scoped>
</style>
