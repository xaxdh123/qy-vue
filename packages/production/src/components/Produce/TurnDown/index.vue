<template>
    <Button></Button>
</template>
<script setup lang="jsx">
import { ElButton, ElMessage, ElMessageBox } from 'element-plus'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { ProduceAPI } from '@/api/__generated__'
import to from 'await-to-js'
// import Table from './remarkContent.vue'

const props = defineProps(['getData', 'callback'])

const printRef = ref()
const createInstance = useCreateInstance()
// const newData = ref([])

const Button = () => {
    return (
        <ElButton
            onClick={() => {
                const data = props.getData()
                preview(data)
            }}
            type="primary"
            plain
        >
            一键驳回
        </ElButton>
    )
}

async function preview(data) {
    console.log({ data })
    const map = new Map()
    for (const item of data) {
        const key = item?.systemOrderNo
        const val = item?.flowProduceNo
        if (key == null || val == null) continue
        const arr = map.get(key)
        if (arr) arr.push(val)
        else map.set(key, [val])
    }
    const newData = Array.from(map.entries()).map(([systemOrderNo, flowProduceNo]) => ({ systemOrderNo, flowProduceNo }))
    console.log({ newData })
    if (!data.length) return ElMessage.warning('请选择数据')
    ElMessageBox.prompt(
        () => {
            return (
                <div>
                    <div>确定提交 ? </div>
                    < div class="font-bold text-[18px]" > 三方订单号(<span class='text-red-500'
                    > 生产大单号 </span>)</div >
                    <div class="" >
                        {
                            newData.map((item) => (
                                <div key={item.systemOrderNo} class="mb-1 break-words whitespace-normal" >
                                    <div>{item.systemOrderNo} </div>
                                    {
                                        item.flowProduceNo.map((items) =>
                                            <div class='text-red-500 indent-2' > {items} </div>
                                        )
                                    }
                                </div>
                            ))
                        }
                    </div>
                </div>
            )
        },
        '驳回大单',
        {
            confirmButtonText: '确认',
            inputPlaceholder: '请输入备注',
            type: 'warning',
            cancelButtonText: '取消'
        }
    )
        .then(async ({ value }) => {
            const [err, res] = await to(
                ProduceAPI.batchRevertProduce({
                    produceFlowNoList: newData.flatMap(item => item.flowProduceNo || []),
                    flowRemark: value
                })
            )
            if (err) return
            if (!err) {
                ElMessage.success('提交成功')
                props.callback()
            }
        })
        .catch(async (val) => {
            props.callback()
        })
    //   const { destroy: d } = createInstance(
    //     <qyDialog
    //       showFullscreen
    //       title="部件属性备注信息"
    //       modelValue={true}
    //       width="1516px"
    //       onCancel={() => {
    //         d()
    //         props.callback()
    //       }}
    //     >
    //       {{
    //         default: () => {
    //           return (
    //             <div>
    //                 {{data}}
    //             </div>
    //           )
    //         },
    //         footer({ layoutsNode }) {
    //           return h('div', [...layoutsNode])
    //         }
    //       }}
    //     </qyDialog>
    //   )
}
</script>