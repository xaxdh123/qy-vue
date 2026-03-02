export enum FLAG_TYPES {
  RED = 'RED',
  YELLOW = 'YELLOW',
  GREEN = 'GREEN',
  BLUE = 'BLUE',
  PURPLE = 'PURPLE',
  GREY = 'GREY',
  SKYBLUE = 'SKYBLUE',
  NONE = '无'
}

export enum ORDER_STATUS {
  CANCEL = '已取消',
  CLOSE = '已关闭',
  SALE_WAIT_MATCH_SKU = '货品待匹配',
  SALE_WAIT_FIN_AUDIT = '待审核',
  SALE_AUDIT = '已审核',
  SALE_OUTBOUND = '已出库',
  SALE_SUCCESS = '已完成'
}

export enum STATEMENT_STATUS {
  ALL = '已结算',
  NON = '未结算'
}
export enum DIANSAN_STATUS {
  FINISH = '已完成',
  UNFINISH = '未完成'
}
export enum DINGDAN_STATUS {
  FINISH = '已提交',
  UNFINISH = '未完成'
}