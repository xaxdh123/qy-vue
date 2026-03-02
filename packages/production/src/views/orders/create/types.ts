import type {
  ProduceTaskOrderDto,
  ProduceTaskOrderExtra
} from '@api/data-contracts'

export type FinalWidgets = Record<string, any> & {
  num: number
}

export type Task = ProduceTaskOrderDto & {
  index: number
  craftName: string
  craftCode: string
  crafts?: any[]
  workshops?: any[]
  machines?: any[]
  processInfo: any
  merchantOrderInfo: any
  machineInfo: any
  workshopInfo: any
  craftInfo: any
  taskType: 'default' | 'flow' | 'process'
  orderExtra: ProduceTaskOrderExtra & {
    taskOrderPlanWaste: number
  }
}
