import { isEmpty, YYYYMMDD, timeFormat,getSystem } from '@qiyin/utils'
import { computed, render } from 'vue'
import OrderDetail from '@/views/produce/list/orderDetail.vue'
import { Picture as IconPicture } from '@element-plus/icons-vue'
import {
  ElForm,
  ElButton,
  ElTable,
  ElMessage,
  ElMessageBox,
  ElPopover,
  ElImage,
  ElIcon,
  ElSelect
} from 'element-plus'

const setNullValue = (val) => (isEmpty(val) ? '-' : val)

// 排单
export const orderList = [
  {
    type: 'selection',
    reserveSelection: true
  },
  {
    label: '排单号',
    prop: 'normalArrangeNo',
    fixed: 'left',
    width: 180,
    render(h, { row }) {
      return (
        <div>
          <router-link
            to={{
              name: 'ArrangeOrderDetail',
              query: { normalArrangeNo: row.normalArrangeNo }
            }}
            class="text-blue-600 underline cursor-pointer"
          >
            {row.normalArrangeNo}
          </router-link>
        </div>
      )
    }
  },
  {
    label: '排单名',
    width: 160,
    fixed: 'left',
    prop: 'normalArrangeName'
  },
  {
    label: '创建时间',
    prop: 'createTime',
    formatter: timeFormat,
    width: 180
  },
  {
    label: '大版号',
    prop: 'typesettingNo',
    width: 180,
    render(h, { row }) {
      return (
        <div>
          <router-link
            to={{
              name: 'ArrangeOrderDetail',
              query: { normalArrangeNo: row.normalArrangeNo }
            }}
            class="text-blue-600 underline cursor-pointer"
          >
            {row.typesettingNo}
          </router-link>
        </div>
      )
    }
  },
  {
    label: '加工类型',
    prop: 'normalArrangeType',
    width: 90,
    align: 'center',
    render(h, { row }) {
      return (
        <div
          class="text-blue-600 underline cursor-pointer"
          onClick={() => {
            open(
              `${getSystem('foundation')}produce/processcate/ProcesscateDetail?arrangeTypeCode=${row.normalArrangeType}`
            )
          }}
        >
          {row.normalArrangeTypeName}
        </div>
      )
    }
  },
  {
    label: '纸张类型',
    prop: 'normalMachineTypeName',
    width: 90
  },
  {
    label: '预估生产数量',
    width: 110,
    align: 'center',
    prop: 'normalArrangePlanOutputCount'
  },
  {
    label: '实际生产数量',
    width: 110,
    align: 'center',
    prop: 'normalArrangeRealOutputCount'
  },
  {
    label: '预估需求数量',
    width: 110,
    align: 'center',
    prop: 'normalArrangePlanInputCount'
  },
  {
    label: '实际物料数量',
    width: 110,
    align: 'center',
    prop: 'normalArrangeRealInputCount'
  },
  {
    label: '物料填充状态',
    width: 120,
    align: 'center',
    render(h, { row }) {
      const stat = row.arrangeOrderSourceList
        .filter((x) => !x.isHalfProduct)
        .map((x) => x.curStatus)
      return (
        <span>
          {stat.length === 0
            ? '无需填充'
            : Math.max(stat) === 2
              ? '等待填充'
              : '已填充'}
        </span>
      )
    }
  },
  {
    label: '物料详情',
    width: 300,
    render(h, { row }) {
      return (
        <span>
          {row.arrangeOrderSourceList
            .map((x) => x.sourceName + ':需' + x.sourceNeedCount)
            .join(',')}
        </span>
      )
    }
  },
  {
    label: '备注',
    prop: 'normalArrangeRemark'
  }
]

export const sourceList = [
  {
    label: '材料名称',
    prop: 'sourceName',
    showOverflowTooltip: true
  },{
    label: '产出部件',
    prop: 'widgetName',
    showOverflowTooltip: true
  },
  {
    label: '上机尺寸',
    prop: 'sourceLength',
    render(h, { row }) {
      return (
        <div>
          {row.sourceLength ? row.sourceLength + 'X' + row.sourceWidth : '-'}
        </div>
      )
    }
  },
  {
    label: '需求数量',
    prop: 'sourceNeedCount'
  },
  {
    label: '买纸尺寸',
    prop: 'sourceLength',
    render(h, { row }) {
      return (
        <div>
          {row.pagerWidth ? row.pagerLength + 'x' + row.pagerWidth : '-'}
        </div>
      )
    }
  },
  {
    label: '补料数量',
    prop: 'sourceRealCount'
  },
  {
    label: '状态',
    prop: 'curStatus',

    render(h, { row }) {
      return (
        <div>
          {['采购中','缺货中', '已采购', '已生产','库存充足', ][row.curStatus - 1]}
        </div>
      )
    }
  },
  {
    label: '材料编码',
    prop: 'sourceCode',
    showOverflowTooltip: true
  },
  {
    label: '材质类型',
    prop: 'isHalfProduct',
    formatter(row, col, val) {
      return val ? '半成品' : '原材料'
    }
  },
  {
    label: '大单号',
    prop: 'belongFlowNo',
    width: 160
  },

  {
    label: '库存信息',
    prop: 'sourceRepoInfo',
    showOverflowTooltip: true
  },
  {
    label: '仓库备注',
    prop: 'sourceRemark',
    showOverflowTooltip: true
  }
]

// 任务单
export const taskOrderList = [
  {
    type: 'selection',
    reserveSelection: true
  },
  {
    label: '任务单号',
    prop: 'taskOrderNo',
    width: 180,
    copy: true,
    render(h, { row }) {
      return (
        <div>
          <router-link
            to={{
              name: 'TaskOrderDetail',
              query: { order: row.taskOrderNo }
            }}
            class="text-blue-600 underline cursor-pointer"
          >
            {row.taskOrderNo}
          </router-link>
        </div>
      )
    }
  },
  {
    label: '创建时间',
    prop: 'createTime',
    formatter: timeFormat,
    width: 180
  },
  {
    label: '所属排单',
    width: 180,
    copy: true,
    render(h, { row }) {
      return (
        <div>
          <router-link
            to={{
              name: 'ArrangeOrderDetail',
              query: { normalArrangeNo: row.normalOrderNo }
            }}
            class="text-blue-600 underline cursor-pointer"
          >
            {row.normalOrderNo}
          </router-link>
        </div>
      )
    }
  },
  {
    label: '加工类型',
    prop: 'normalArrangeType',
    width: 90,
    align: 'center',
    render(h, { row }) {
      return (
        <div
          class="text-blue-600 underline cursor-pointer"
          onClick={() => {
            open(
              `${getSystem('foundation')}produce/processcate/ProcesscateDetail?arrangeTypeCode=${row.normalArrangeType}`
            )
          }}
        >
          {row.processTypeName}
        </div>
      )
    }
  },
  {
    label: '工序',
    align: 'center',
    width: 120,
    render(h, { row }) {
      return (
        <div
          class="text-blue-600 underline cursor-pointer"
          onClick={() => {
            open(
              `${getSystem('foundation')}produce/process/processDetail?craftProcessCode=${row.processCode}`
            )
          }}
        >
          {row.processName}
        </div>
      )
    }
  },
  {
    label: '机器',
    align: 'center',
    width: 120,
    render(h, { row }) {
      return (
        <div
          class="text-blue-600 underline cursor-pointer"
          onClick={() => {
            open(
              `${getSystem('foundation')}process/machine/machineDetail?workshopMachineCode=${row.machineCode}`
            )
          }}
        >
          {row.machineName}
        </div>
      )
    }
  },
  {
    label: '车间',
    align: 'center',
    width: 120,
    render(h, { row }) {
      return (
        <div
          class="text-blue-600 underline cursor-pointer"
          onClick={() => {
            open(
              `${getSystem('foundation')}process/workshop/workshopDetail?factoryWorkshopCode=${row.workshopCode}`
            )
          }}
        >
          {row.workshopName}
        </div>
      )
    }
  },

  {
    label: '任务状态',
    align: 'center',
    width: 120,
    prop: 'orderExtra.statusName'
  },
  {
    label: '预估产出数量',
    align: 'center',
    width: 120,
    prop: 'orderExtra.taskOrderPlanOutputCount'
  },
  {
    label: '实际产出数量',
    align: 'center',
    width: 120,
    prop: 'orderExtra.taskOrderRealOutputCount'
  },
  {
    label: '预估需求数量',
    align: 'center',
    width: 120,
    prop: 'orderExtra.taskOrderPlanInputCount'
  },
  {
    label: '实际物料数量',
    align: 'center',
    width: 120,
    prop: 'orderExtra.taskOrderRealInputCount'
  },
  {
    label: '任务额外费用',
    align: 'center',
    width: 120,
    prop: 'orderExtra.taskOrderActualAmount'
  },
  {
    label: '外发单号',
    width: 180,
    copy: true,
    render(h, { row }) {
      return (
        <div>
          <router-link
            to={{
              name: 'OutgoMerchantOrderEdit',
              query: { order: row.orderExtra.taskOutgoNo }
            }}
            class="text-blue-600 underline cursor-pointer"
          >
            {row.orderExtra.taskOutgoNo}
          </router-link>
        </div>
      )
    }
  }
]

// 大单
export const produce = [
  {
    type: 'selection',
    reserveSelection: true
  },
  {
    type: 'expand',
    fixed: 'left',
    render(h, { row }) {
      return (
        <div class="px-4 bg-gray-50">
          <OrderDetail row={row} />
        </div>
      )
    }
  },
  {
    label: '生产大单号',
    prop: 'flowProduceNo',
    width: 140,
    fixed: 'left',
    render(h, { row }) {
      return (
        <div>
          <router-link
            to={{
              name: 'OrderDetail',
              query: { flowProduceNo: row.flowProduceNo }
            }}
            class="text-blue-600 underline cursor-pointer"
          >
            {row.flowProduceNo}
          </router-link>
        </div>
      )
    }
  },
  {
    label: '三方订单号',
    prop: 'systemOrderNo',
    width: 180,
    render(h, { row }) {
      return (
        <div
          class="text-blue-600 underline cursor-pointer"
          onClick={() => {
            open(
              `${getSystem('erp')}box/dSDetail?systemOrderNo=${row.systemOrderNo}`
            )
          }}
        >
          {row.systemOrderNo}
        </div>
      )
    }
  },
  {
    label: '创建时间',
    prop: 'createTime',
    formatter: timeFormat,
    width: 180
  },
  {
    label: '当前状态',
    width: 100,
    prop: 'orderExtra.statusName'
  },
  {
    label: '最新进度',
    width: 200,
    render(h, { row }) {
      return (
        <ElButton link type="primary" onClick={() => {}}>
          {row.orderExtra.flowLastestProgressInfo
            ? row.orderExtra.flowLastestProgressInfo
            : '未开始'}
        </ElButton>
      )
    }
  },
  {
    label: '最新更新时间',
    prop: 'orderExtra.flowLastestProgressTime',
    formatter: timeFormat,
    width: 180
  },
  {
    label: '排件进度',
    align: 'center',
    width: 80,
    render(h, { row }) {
      return (
        <span>
          {setNullValue(row.orderExtra?.arrangedWidgetCount)}/
          {setNullValue(row.orderExtra?.totalWidgetNum)}
        </span>
      )
    }
  },
  {
    label: '部件进度',
    align: 'center',
    width: 80,
    render(h, { row }) {
      return (
        <span>
          {setNullValue(row.orderExtra?.completeWidgetCount)}/
          {setNullValue(row.orderExtra?.totalWidgetNum)}
        </span>
      )
    }
  },
  {
    label: '任务进度',
    width: 80,
    align: 'center',
    render(h, { row }) {
      return (
        <span>
          {setNullValue(row.orderExtra?.completeProcessCount)}/
          {setNullValue(row.orderExtra?.totalProcessNum)}
        </span>
      )
    }
  },
  {
    label: '计划完成时间',
    prop: 'orderPlanCompleteTime',
    formatter: timeFormat,
    width: 180
  },
  {
    label: '标志',
    width: 200,
    prop: 'orderExtra.markName'
  },
  {
    label: '来源',
    width: 80,
    prop: 'flowProduceFrom'
  },
  {
    label: '店铺',
    prop: 'flowStoreName'
  },
  {
    label: '客户旺旺',
    prop: 'flowTbName'
  },
  {
    label: '跟单人员',
    prop: 'thirdUserNick'
  },
  {
    label: '收件人',
    prop: 'flowRecvName'
  },
  {
    label: '收件人电话',
    prop: 'flowRecvPhone'
  },
  {
    label: '地址',
    prop: 'flowRecvAddress'
  },
  {
    label: '详细地址',
    prop: 'flowRecvArea',
    width: 380
  },
  {
    label: '定稿时间',
    prop: 'orderDesignedTime',
    formatter: timeFormat,
    width: 180
  }
]

// 大版
export const typesettingList = [
  {
    type: 'selection'
  },
  {
    label: '大版版号',
    prop: 'typesetNo',
    width: 180,
    render(h, { row }) {
      return (
        <router-link
          class="text-blue-600 underline cursor-pointer"
          to={{
            name: 'TypesettingEdit',
            query: {
              typesetNo: row.typesetNo
            }
          }}
        >
          {row.typesetNo}
        </router-link>
      )
    }
  },
  {
    label: '创建时间',
    width: 160,
    formatter: timeFormat,
    prop: 'createTime'
  },
  {
    label: '纸张类型',
    width: 120,
    prop: 'machineType'
  },
  {
    label: '长',
    width: 80,
    prop: 'length'
  },
  {
    label: '宽',
    width: 80,
    prop: 'width'
  },
  {
    label: '订单数量',
    width: 100,
    prop: 'count'
  },
  {
    label: '生产数量',
    width: 100,
    prop: 'total'
  },
  {
    label: '供应商',
    prop: 'supply'
  },
  {
    label: '大版仓储信息',
    width: 200,
    prop: 'warehouseInfo'
  },
  {
    label: '部件',
    width: 60,
    prop: 'widgetCount'
  },
  {
    label: '文件列表',
    width: 300,
    render(h, { row }) {
      return row.typesettingNewFileList.map((i) =>
        h(
          ElPopover,
          { trigger: 'hover', placement: 'right', width: '400px' },
          {
            reference() {
              return h(
                ElImage,
                {
                  style: 'height: 30px width:60px margin-left:8px',
                  src: i.thumbBase64
                },
                {
                  error() {
                    return h(
                      ElIcon,
                      {
                        class: 'px-4',
                        style:
                          'display: flex; justify-content: center; align-items: center;'
                      },
                      {
                        default() {
                          return h(IconPicture)
                        }
                      }
                    )
                  }
                }
              )
            },
            default() {
              return h(ElImage, {
                style: 'width: 300px',
                src: i.thumbBase64
              })
            }
          }
        )
      )
    }
  }
]
